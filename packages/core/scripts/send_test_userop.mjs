#!/usr/bin/env node
// Wires the whole stack end to end against BSC testnet:
//   @qeel/core (keygen/sign) -> PQAccountFactory (deploy) -> apps/api's
//   bundler proxy -> Alto -> EntryPoint v0.7 -> PQAccount.execute().
// Dev/verification only — not part of the app runtime. Run from repo root:
//   node --env-file=infra/testnet.env packages/core/scripts/send_test_userop.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
import {
  createPublicClient,
  createWalletClient,
  encodeFunctionData,
  http,
  parseEther,
  toHex,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { bscTestnet } from 'viem/chains';
import { generateRecoveryPhrase, deriveMLDSASeed, wipe } from '../src/keys.js';
import { keygenFromSeed } from '../src/signing.js';
import { buildAndSignUserOp, ENTRY_POINT_V07 } from '../src/userop.js';

const BUNDLER_URL = process.env.BUNDLER_URL ?? 'http://localhost:8787/bundler/bsc-testnet';
const RPC_URL = process.env.BSC_TESTNET_RPC ?? 'https://bsc-testnet-rpc.publicnode.com';
const FACTORY_ADDRESS = process.env.FACTORY_ADDRESS ?? '0xcecffbae17929572d07f3dfcf0063df483566ce1';
const deployerKey = process.env.DEPLOYER_PRIVATE_KEY;
if (!deployerKey) throw new Error('set DEPLOYER_PRIVATE_KEY (source infra/testnet.env)');

const FACTORY_ABI = [
  { type: 'function', name: 'getAddress', stateMutability: 'view', inputs: [{ type: 'bytes' }, { type: 'uint256' }], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'createAccount', stateMutability: 'nonpayable', inputs: [{ type: 'bytes' }, { type: 'uint256' }], outputs: [{ type: 'address' }] },
];
const ENTRY_POINT_ABI = [
  { type: 'function', name: 'getNonce', stateMutability: 'view', inputs: [{ type: 'address' }, { type: 'uint192' }], outputs: [{ type: 'uint256' }] },
];
const ACCOUNT_ABI = [
  { type: 'function', name: 'execute', stateMutability: 'nonpayable', inputs: [{ type: 'address' }, { type: 'uint256' }, { type: 'bytes' }], outputs: [] },
];

async function rpc(method, params) {
  const res = await fetch(BUNDLER_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const body = await res.json();
  if (body.error) throw new Error(`${method}: ${JSON.stringify(body.error)}`);
  return body.result;
}

async function main() {
  const deployer = privateKeyToAccount(deployerKey);
  const publicClient = createPublicClient({ chain: bscTestnet, transport: http(RPC_URL) });
  const walletClient = createWalletClient({ account: deployer, chain: bscTestnet, transport: http(RPC_URL) });

  // Reuse the same test wallet across reruns (deploying is ~6.7M gas) —
  // delete this file to start over with a fresh one.
  const CACHE = '/tmp/qeel-test-wallet.txt';
  console.log('1/6 loading or generating a test wallet (@qeel/core)...');
  const mnemonic = existsSync(CACHE) ? readFileSync(CACHE, 'utf8').trim() : generateRecoveryPhrase();
  if (!existsSync(CACHE)) writeFileSync(CACHE, mnemonic);
  const seedForPubkey = deriveMLDSASeed(mnemonic);
  const { publicKey, secretKey } = keygenFromSeed(seedForPubkey);
  wipe(secretKey);
  wipe(seedForPubkey);
  console.log('   raw pubkey:', toHex(publicKey).slice(0, 18) + '...');

  console.log('2/6 expanding pubkey to on-chain format (NIST xof, matches ZKNOX verifier)...');
  // Must run from lib/ETHDILITHIUM/pythonref (contracts/setup.sh's copy target)
  // using its own venv — it has a vendored dilithium_py fork with the
  // keccak_prng module the PyPI package doesn't ship.
  const pythonrefDir = path.join(REPO_ROOT, 'contracts/lib/ETHDILITHIUM/pythonref');
  const expandedHex = execFileSync(
    `${pythonrefDir}/myenv/bin/python3`,
    ['expand_raw_pubkey.py', 'NIST', toHex(publicKey).slice(2)],
    { cwd: pythonrefDir, encoding: 'utf8', maxBuffer: 1024 * 1024 * 16 },
  ).trim();
  const expandedPubkey = `0x${expandedHex}`;

  const salt = 0n;
  const predicted = await publicClient.readContract({
    address: FACTORY_ADDRESS,
    abi: FACTORY_ABI,
    functionName: 'getAddress',
    args: [expandedPubkey, salt],
  });
  console.log('3/6 predicted account address:', predicted);

  const existingCode = await publicClient.getCode({ address: predicted });
  if (!existingCode || existingCode === '0x') {
    console.log('   deploying via factory.createAccount()...');
    const deployHash = await walletClient.writeContract({
      address: FACTORY_ADDRESS,
      abi: FACTORY_ABI,
      functionName: 'createAccount',
      args: [expandedPubkey, salt],
      // verifier.setKey() stores the full expanded pubkey (NTT matrix + tr +
      // t1) on deploy — far more SSTORE cost than a typical constructor.
      // 3M gas silently ran out here before (receipt wasn't checked for
      // status, so the failure went unnoticed until "AA20 account not
      // deployed" downstream).
      gas: 10_000_000n,
      gasPrice: 3_000_000_000n,
    });
    const deployReceipt = await publicClient.waitForTransactionReceipt({ hash: deployHash });
    if (deployReceipt.status !== 'success') {
      throw new Error(`deploy tx reverted: ${deployHash} (gasUsed ${deployReceipt.gasUsed})`);
    }
    console.log('   deployed:', deployHash, '(gasUsed', deployReceipt.gasUsed, ')');
  } else {
    console.log('   already deployed.');
  }

  const balance = await publicClient.getBalance({ address: predicted });
  console.log('4/6 account balance:', balance, 'wei');
  // Prefund needed = (callGasLimit+verificationGasLimit+preVerificationGas)
  // * maxFeePerGas ≈ (0.5M+6M+0.2M) * 3 gwei ≈ 0.0201 BNB — fund above that.
  // Kept tight: deployer's testnet balance is limited.
  if (balance < parseEther('0.025')) {
    console.log('   funding account with 0.025 tBNB from deployer...');
    const fundHash = await walletClient.sendTransaction({
      to: predicted,
      value: parseEther('0.025'),
      gasPrice: 3_000_000_000n,
    });
    const fundReceipt = await publicClient.waitForTransactionReceipt({ hash: fundHash });
    if (fundReceipt.status !== 'success') throw new Error(`funding tx reverted: ${fundHash}`);
    console.log('   funded:', fundHash);
  }

  console.log('5/7 building + signing a draft UserOp for gas estimation...');
  const nonce = await publicClient.readContract({
    address: ENTRY_POINT_V07,
    abi: ENTRY_POINT_ABI,
    functionName: 'getNonce',
    args: [predicted, 0n],
  });
  const callData = encodeFunctionData({
    abi: ACCOUNT_ABI,
    functionName: 'execute',
    args: [predicted, 0n, '0x'],
  });

  const draftGas = {
    callGasLimit: 500_000n,
    // Simulation still checks prefund against these DECLARED limits even
    // though it's free — so this upper bound is capped by what the test
    // account can currently afford (0.025 tBNB), not by how much verify()
    // might actually need. Raise once the account has more funds.
    verificationGasLimit: 7_500_000n,
    preVerificationGas: 200_000n,
    maxFeePerGas: 3_000_000_000n,
    maxPriorityFeePerGas: 3_000_000_000n,
  };
  const draft = buildAndSignUserOp({ sender: predicted, nonce, callData, ...draftGas }, deriveMLDSASeed(mnemonic), 97);

  console.log('6/7 estimating real gas via eth_estimateUserOperationGas (no cost — simulation only)...');
  const estimate = await rpc('eth_estimateUserOperationGas', [
    {
      sender: draft.userOperation.sender,
      nonce: toHex(draft.userOperation.nonce),
      callData: draft.userOperation.callData,
      callGasLimit: toHex(draftGas.callGasLimit),
      verificationGasLimit: toHex(draftGas.verificationGasLimit),
      preVerificationGas: toHex(draftGas.preVerificationGas),
      maxFeePerGas: toHex(draftGas.maxFeePerGas),
      maxPriorityFeePerGas: toHex(draftGas.maxPriorityFeePerGas),
      signature: draft.userOperation.signature,
    },
    ENTRY_POINT_V07,
  ]);
  console.log('   estimate:', estimate);

  // +30% safety margin over the estimate (ML-DSA verify's gas can vary
  // slightly with the key/signature's actual values).
  const margin = (hex) => (BigInt(hex) * 13n) / 10n;
  const finalGas = {
    callGasLimit: margin(estimate.callGasLimit),
    verificationGasLimit: margin(estimate.verificationGasLimit),
    preVerificationGas: margin(estimate.preVerificationGas),
    maxFeePerGas: 3_000_000_000n,
    maxPriorityFeePerGas: 3_000_000_000n,
  };
  const neededPrefund =
    (finalGas.callGasLimit + finalGas.verificationGasLimit + finalGas.preVerificationGas) * finalGas.maxFeePerGas;
  console.log('   final gas (with margin):', finalGas, '-> prefund needed:', neededPrefund, 'wei');

  const accountBalanceNow = await publicClient.getBalance({ address: predicted });
  if (accountBalanceNow < neededPrefund) {
    const topUp = neededPrefund - accountBalanceNow + parseEther('0.002');
    console.log(`   topping up account with ${topUp} wei...`);
    const fundHash = await walletClient.sendTransaction({ to: predicted, value: topUp, gasPrice: 3_000_000_000n });
    const r = await publicClient.waitForTransactionReceipt({ hash: fundHash });
    if (r.status !== 'success') throw new Error(`top-up tx reverted: ${fundHash}`);
    console.log('   topped up:', fundHash);
  }

  console.log('7/7 building + signing the final UserOp and submitting through apps/api -> Alto -> EntryPoint...');
  const { userOperation, userOpHash } = buildAndSignUserOp(
    { sender: predicted, nonce, callData, ...finalGas },
    deriveMLDSASeed(mnemonic),
    97, // bsc-testnet
  );
  console.log('   userOpHash:', userOpHash);

  // v0.7 bundler JSON-RPC: hex-encode every bigint, and omit
  // factory/factoryData/paymasterAndData entirely when unused (Alto's schema
  // rejects them present-but-empty — see packages/core history).
  const rpcUserOp = {
    sender: userOperation.sender,
    nonce: toHex(userOperation.nonce),
    callData: userOperation.callData,
    callGasLimit: toHex(userOperation.callGasLimit),
    verificationGasLimit: toHex(userOperation.verificationGasLimit),
    preVerificationGas: toHex(userOperation.preVerificationGas),
    maxFeePerGas: toHex(userOperation.maxFeePerGas),
    maxPriorityFeePerGas: toHex(userOperation.maxPriorityFeePerGas),
    signature: userOperation.signature,
  };
  // Alto's own RPC node can briefly lag the node our publicClient just read
  // the deploy receipt from (public multi-node RPC providers aren't strongly
  // consistent) — retry AA20 a few times before giving up.
  let sentHash;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      sentHash = await rpc('eth_sendUserOperation', [rpcUserOp, ENTRY_POINT_V07]);
      break;
    } catch (err) {
      if (String(err).includes('AA20') && attempt < 5) {
        console.log(`   AA20 (bundler node hasn't seen the deploy yet), retrying in 8s (${attempt}/5)...`);
        await new Promise((r) => setTimeout(r, 8000));
        continue;
      }
      throw err;
    }
  }
  console.log('   bundler accepted, userOpHash:', sentHash);

  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const receipt = await rpc('eth_getUserOperationReceipt', [sentHash]);
    if (receipt) {
      console.log('DONE — landed on-chain:', receipt.receipt.transactionHash, 'success:', receipt.success);
      return;
    }
    console.log(`   waiting... (${i + 1}/20)`);
  }
  console.log('   still pending after 60s — check the bundler/chain manually.');
}

main().catch((err) => {
  console.error('FAILED:', err);
  process.exit(1);
});
