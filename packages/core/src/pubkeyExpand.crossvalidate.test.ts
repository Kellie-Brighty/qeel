import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
import { toHex } from 'viem';
import { expandPublicKeyForOnChain } from './pubkeyExpand.js';

// Byte-for-byte cross-validation against the Python script this module
// ports (contracts/tooling/expand_raw_pubkey.py, via its vendored
// dilithium_py). If this ever fails, do not "fix" it by making the two
// sides agree on new output — the Python side is the one already deployed
// on testnet/mainnet (contracts/script/testnet-data/expanded_pubkey.hex);
// the TS port must match it, not the other way around.
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PYTHONREF_DIR = path.join(REPO_ROOT, 'contracts/lib/ETHDILITHIUM/pythonref');

function expandWithPython(rawPubkeyHex: string): string {
  return execFileSync(
    `${PYTHONREF_DIR}/myenv/bin/python3`,
    ['expand_raw_pubkey.py', 'NIST', rawPubkeyHex],
    { cwd: PYTHONREF_DIR, encoding: 'utf8', maxBuffer: 1024 * 1024 * 16 },
  ).trim();
}

describe('expandPublicKeyForOnChain', () => {
  it('matches the Python reference implementation byte-for-byte', () => {
    const seed = new Uint8Array(ml_dsa44.lengths.seed!).map((_, i) => (i * 7 + 1) & 0xff);
    const { publicKey } = ml_dsa44.keygen(seed);

    const tsResult = expandPublicKeyForOnChain(publicKey);
    const pythonResult = `0x${expandWithPython(toHex(publicKey).slice(2))}`;

    expect(tsResult).toBe(pythonResult);
  });

  it('is deterministic for the same input', () => {
    const seed = new Uint8Array(ml_dsa44.lengths.seed!).fill(42);
    const { publicKey } = ml_dsa44.keygen(seed);
    expect(expandPublicKeyForOnChain(publicKey)).toBe(expandPublicKeyForOnChain(publicKey));
  });
});
