#!/usr/bin/env node
// Generates (or reuses) a real owner key and expands its pubkey for mainnet
// account creation. Read-only against the chain (one `getAddress` view
// call) — no private key needed to run this script itself.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createPublicClient, http, toHex } from 'viem';
import { bsc } from 'viem/chains';
import { generateRecoveryPhrase, deriveMLDSASeed, wipe } from '../src/keys.js';
import { keygenFromSeed } from '../src/signing.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const RPC_URL = process.env.BSC_MAINNET_RPC ?? 'https://bsc-dataseed.binance.org';
const FACTORY_ADDRESS = process.env.FACTORY_ADDRESS ?? '0x6A8C6d192b6D81EbA2635429ebcdD56b85c4d1d3';
const CACHE = process.env.MNEMONIC_CACHE ?? '/tmp/qeel-mainnet-wallet.txt';

const FACTORY_ABI = [
  { type: 'function', name: 'getAddress', stateMutability: 'view', inputs: [{ type: 'bytes' }, { type: 'uint256' }], outputs: [{ type: 'address' }] },
];

async function main() {
  console.log('1/3 loading or generating the owner key...');
  const freshlyGenerated = !existsSync(CACHE);
  const mnemonic = freshlyGenerated ? generateRecoveryPhrase() : readFileSync(CACHE, 'utf8').trim();
  if (freshlyGenerated) {
    writeFileSync(CACHE, mnemonic);
    console.log(`   NEW recovery phrase written to ${CACHE} — read it yourself with`);
    console.log(`   \`cat ${CACHE}\`, back it up somewhere durable, then delete the file.`);
    console.log('   (Never printed here — a real seed phrase should not pass through this chat.)');
  } else {
    console.log(`   reusing cached phrase from ${CACHE} (not printed — read it yourself if needed)`);
  }

  const seed = deriveMLDSASeed(mnemonic);
  const { publicKey, secretKey } = keygenFromSeed(seed);
  wipe(secretKey);
  wipe(seed);
  console.log('   raw pubkey:', toHex(publicKey));

  console.log('2/3 expanding pubkey to on-chain format...');
  const pythonrefDir = path.join(REPO_ROOT, 'contracts/lib/ETHDILITHIUM/pythonref');
  const expandedHex = execFileSync(
    `${pythonrefDir}/myenv/bin/python3`,
    ['expand_raw_pubkey.py', 'NIST', toHex(publicKey).slice(2)],
    { cwd: pythonrefDir, encoding: 'utf8', maxBuffer: 1024 * 1024 * 16 },
  ).trim();
  const expandedPubkey = `0x${expandedHex}`;
  console.log('   expanded pubkey:', expandedPubkey);

  console.log('3/3 computing the predicted (CREATE2) account address...');
  const publicClient = createPublicClient({ chain: bsc, transport: http(RPC_URL) });
  const predicted = await publicClient.readContract({
    address: FACTORY_ADDRESS,
    abi: FACTORY_ABI,
    functionName: 'getAddress',
    args: [expandedPubkey, 0n],
  });

  console.log('\n--- Save these ---');
  console.log('EXPANDED_PUBKEY_HEX=' + expandedPubkey);
  console.log('ACCOUNT_ADDRESS=' + predicted);
}

main().catch((err) => {
  console.error('FAILED:', err);
  process.exit(1);
});
