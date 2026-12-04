#!/usr/bin/env node
// Sends a real signed UserOp through the already-deployed, already-funded
// mainnet account: @qeel/core (sign) -> apps/api's bundler proxy -> Alto
// -> EntryPoint v0.7 -> PQAccount.execute(). Run this yourself — it signs
// with the mainnet owner key cached at MNEMONIC_CACHE and causes a real
// on-chain state change paid for by real BNB sitting in that account.
//   node --env-file=infra/testnet.env packages/core/scripts/send_mainnet_userop.mjs
// (--env-file is only needed if the account isn't deployed/funded yet and
// this script has to fall back to using DEPLOYER_PRIVATE_KEY for that.)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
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
import { bsc } from 'viem/chains';
import { deriveMLDSASeed } from '../src/keys.js';
import { buildAndSignUserOp, ENTRY_POINT_V07 } from '../src/userop.js';

const BUNDLER_URL = process.env.BUNDLER_URL ?? 'http://localhost:8787/bundler/bsc-mainnet';
const RPC_URL = process.env.BSC_MAINNET_RPC ?? 'https://bsc-dataseed.binance.org';
const FACTORY_ADDRESS = process.env.FACTORY_ADDRESS ?? '0x6A8C6d192b6D81EbA2635429ebcdD56b85c4d1d3';
const MNEMONIC_CACHE = process.env.MNEMONIC_CACHE ?? '/tmp/qeel-mainnet-wallet.txt';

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
  if (!existsSync(MNEMONIC_CACHE)) {
    throw new Error(`no mnemonic at ${MNEMONIC_CACHE} — run generate_mainnet_key.mjs first`);
  }
  const mnemonic = readFileSync(MNEMONIC_CACHE, 'utf8').trim();

  const publicClient = createPublicClient({ chain: bsc, transport: http(RPC_URL) });
  const gasPrice = await publicClient.getGasPrice();
  const maxFeePerGas = gasPrice * 3n; // real-time margin over current mainnet price

  console.log('1/5 recomputing pubkey + predicted account address...');
  const seedForPubkey = deriveMLDSASeed(mnemonic);
  const { publicKey, secretKey } = (await import('../src/signing.js')).keygenFromSeed(seedForPubkey);
  (await import('../src/keys.js')).wipe(secretKey);
  (await import('../src/keys.js')).wipe(seedForPubkey);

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
  console.log('   account:', predicted);

  const existingCode = await publicClient.getCode({ address: predicted });
  if (!existingCode || existingCode === '0x') {
    const deployerKey = process.env.DEPLOYER_PRIVATE_KEY;
    if (!deployerKey) throw new Error('account not deployed yet and no DEPLOYER_PRIVATE_KEY set — deploy it first (see MAINNET_DEPLOY.md step 3)');
    console.log('   not deployed — deploying via factory.createAccount()...');
    const deployer = privateKeyToAccount(deployerKey);
    const walletClient = createWalletClient({ account: deployer, chain: bsc, transport: http(RPC_URL) });
    const deployHash = await walletClient.writeContract({
      address: FACTORY_ADDRESS,
      abi: FACTORY_ABI,
      functionName: 'createAccount',
      args: [expandedPubkey, salt],
      gas: 10_000_000n,
      gasPrice,
    });
    const deployReceipt = await publicClient.waitForTransactionReceipt({ hash: deployHash });
    if (deployReceipt.status !== 'success') throw new Error(`deploy tx reverted: ${deployHash}`);
    console.log('   deployed:', deployHash);
  } else {
    console.log('   already deployed.');
  }

  console.log('2/5 building + signing a draft UserOp for gas estimation...');
  const nonce = await publicClient.readContract({
    address: ENTRY_POINT_V07,
    abi: ENTRY_POINT_ABI,
    functionName: 'getNonce',
    args: [predicted, 0n],
  });
  const callData = encodeFunctionData({
    abi: ACCOUNT_ABI,
    functionName: 'execute',
    args: [predicted, 0n, '0x'], // no-op call to self — proves real signed execution, moves no funds
  });

  const draftGas = {
    callGasLimit: 500_000n,
    verificationGasLimit: 15_000_000n, // mainnet gas is cheap right now — generous ceiling is fine
    preVerificationGas: 200_000n,
    maxFeePerGas,
    maxPriorityFeePerGas: maxFeePerGas,
  };
  const draft = buildAndSignUserOp({ sender: predicted, nonce, callData, ...draftGas }, deriveMLDSASeed(mnemonic), 56);

  console.log('3/5 estimating real gas via eth_estimateUserOperationGas (no cost — simulation only)...');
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

  const margin = (hex) => (BigInt(hex) * 13n) / 10n;
  const finalGas = {
    callGasLimit: margin(estimate.callGasLimit),
    verificationGasLimit: margin(estimate.verificationGasLimit),
    preVerificationGas: margin(estimate.preVerificationGas),
    maxFeePerGas,
    maxPriorityFeePerGas: maxFeePerGas,
  };
  const neededPrefund =
    (finalGas.callGasLimit + finalGas.verificationGasLimit + finalGas.preVerificationGas) * finalGas.maxFeePerGas;
  const accountBalanceNow = await publicClient.getBalance({ address: predicted });
  console.log('   final gas (with margin):', finalGas, '-> prefund needed:', neededPrefund, 'wei, have:', accountBalanceNow, 'wei');
  if (accountBalanceNow < neededPrefund) {
    throw new Error(`account underfunded — needs ${neededPrefund} wei, has ${accountBalanceNow} wei. Fund it (see MAINNET_DEPLOY.md step 4) and rerun.`);
  }

  console.log('4/5 building + signing the final UserOp...');
  const { userOperation, userOpHash } = buildAndSignUserOp(
    { sender: predicted, nonce, callData, ...finalGas },
    deriveMLDSASeed(mnemonic),
    56,
  );
  console.log('   userOpHash:', userOpHash);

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

  console.log('5/5 submitting through apps/api -> Alto -> EntryPoint (REAL mainnet transaction)...');
  const sentHash = await rpc('eth_sendUserOperation', [rpcUserOp, ENTRY_POINT_V07]);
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
