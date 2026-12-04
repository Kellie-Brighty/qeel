import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
import { describe, expect, it } from 'vitest';
import { deriveMLDSASeed, generateRecoveryPhrase } from './keys.js';
import { verifyHash } from './signing.js';
import { buildAndSignUserOp, type UnsignedUserOperation } from './userop.js';

const baseOp: Omit<UnsignedUserOperation, 'sender' | 'nonce' | 'callData'> = {
  callGasLimit: 100_000n,
  verificationGasLimit: 9_000_000n,
  preVerificationGas: 50_000n,
  maxFeePerGas: 1_000_000_000n,
  maxPriorityFeePerGas: 1_000_000_000n,
};

function hexToBytes(hex: string): Uint8Array {
  return Uint8Array.from(Buffer.from(hex.slice(2), 'hex'));
}

describe('UserOperation building and signing', () => {
  it('produces a 32-byte userOpHash and a 2420-byte ML-DSA-44 signature', () => {
    const phrase = generateRecoveryPhrase();
    const { userOperation, userOpHash } = buildAndSignUserOp(
      { ...baseOp, sender: '0x1111111111111111111111111111111111111111', nonce: 0n, callData: '0x' },
      deriveMLDSASeed(phrase),
      97,
    );

    expect(hexToBytes(userOpHash)).toHaveLength(32);
    expect(hexToBytes(userOperation.signature)).toHaveLength(2420);
  });

  it('the signature verifies against its own userOpHash', () => {
    const phrase = generateRecoveryPhrase();
    const { publicKey } = ml_dsa44.keygen(Uint8Array.from(deriveMLDSASeed(phrase)));
    const op = { ...baseOp, sender: '0x2222222222222222222222222222222222222222', nonce: 1n, callData: '0xabcdef' } as const;

    const { userOperation, userOpHash } = buildAndSignUserOp(op, deriveMLDSASeed(phrase), 97);

    expect(verifyHash(hexToBytes(userOperation.signature), hexToBytes(userOpHash), publicKey)).toBe(true);
  });

  it('a different chain id changes the hash, so the same signature does not carry over', () => {
    const phrase = generateRecoveryPhrase();
    const { publicKey } = ml_dsa44.keygen(Uint8Array.from(deriveMLDSASeed(phrase)));
    const op = { ...baseOp, sender: '0x3333333333333333333333333333333333333333', nonce: 2n, callData: '0x' } as const;

    const bsc = buildAndSignUserOp(op, deriveMLDSASeed(phrase), 97);
    const elysium = buildAndSignUserOp(op, deriveMLDSASeed(phrase), 99801);

    expect(bsc.userOpHash).not.toEqual(elysium.userOpHash);
    expect(verifyHash(hexToBytes(elysium.userOperation.signature), hexToBytes(bsc.userOpHash), publicKey)).toBe(false);
  });

  it('is deterministic: same op + same key + same chain -> same hash', () => {
    const phrase = generateRecoveryPhrase();
    const op = { ...baseOp, sender: '0x4444444444444444444444444444444444444444', nonce: 5n, callData: '0x1234' } as const;

    const first = buildAndSignUserOp(op, deriveMLDSASeed(phrase), 56);
    const second = buildAndSignUserOp(op, deriveMLDSASeed(phrase), 56);

    expect(first.userOpHash).toEqual(second.userOpHash);
  });
});
