import { describe, expect, it } from 'vitest';
import { deriveMLDSASeed, generateRecoveryPhrase } from './keys.js';
import { keygenFromSeed, signHash, signWithSeed, verifyHash } from './signing.js';

const hash = (byte: number) => new Uint8Array(32).fill(byte);

describe('ML-DSA-44 signing', () => {
  const seed = deriveMLDSASeed(generateRecoveryPhrase());

  it('produces NIST-standard key and signature sizes', () => {
    const { publicKey, secretKey } = keygenFromSeed(seed);
    expect(publicKey).toHaveLength(1312);
    expect(secretKey).toHaveLength(2560);
    expect(signHash(hash(0x42), secretKey)).toHaveLength(2420);
  });

  it('round-trips: a signature verifies against its own public key', () => {
    const { publicKey, secretKey } = keygenFromSeed(seed);
    const sig = signHash(hash(0x42), secretKey);
    expect(verifyHash(sig, hash(0x42), publicKey)).toBe(true);
  });

  it('rejects a signature checked against a different message', () => {
    const { publicKey, secretKey } = keygenFromSeed(seed);
    const sig = signHash(hash(0x42), secretKey);
    expect(verifyHash(sig, hash(0x43), publicKey)).toBe(false);
  });

  it('rejects a signature checked against a different public key', () => {
    const { secretKey } = keygenFromSeed(seed);
    const { publicKey: otherPublicKey } = keygenFromSeed(deriveMLDSASeed(generateRecoveryPhrase()));
    const sig = signHash(hash(0x42), secretKey);
    expect(verifyHash(sig, hash(0x42), otherPublicKey)).toBe(false);
  });

  it('requires a 32-byte message', () => {
    const { secretKey } = keygenFromSeed(seed);
    expect(() => signHash(new Uint8Array(31), secretKey)).toThrow();
  });

  it('signWithSeed wipes the seed it was given', () => {
    const localSeed = deriveMLDSASeed(generateRecoveryPhrase());
    const copy = Uint8Array.from(localSeed);
    signWithSeed(localSeed, hash(0x42));
    expect(localSeed).not.toEqual(copy);
    expect(localSeed.every((b) => b === 0)).toBe(true);
  });

  it('signWithSeed output still verifies', () => {
    const localSeed = deriveMLDSASeed(generateRecoveryPhrase());
    const { signature, publicKey } = signWithSeed(localSeed, hash(0x42));
    expect(verifyHash(signature, hash(0x42), publicKey)).toBe(true);
  });
});
