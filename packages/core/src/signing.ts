import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
import { wipe } from './keys.js';

export interface MLDSAKeyPair {
  publicKey: Uint8Array; // raw 1312-byte ML-DSA-44 public key
  secretKey: Uint8Array; // 2560 bytes — caller must wipe() when done
}

export function keygenFromSeed(seed: Uint8Array): MLDSAKeyPair {
  const { secretKey, publicKey } = ml_dsa44.keygen(seed);
  return { publicKey, secretKey };
}

/**
 * Signs `message` with no context (ctx=""), matching ZKNOX_dilithium's
 * on-chain verify(bytes,bytes32,bytes): it builds M' = 0x00 || 0x00 || message
 * internally too — both sides must agree on this or signatures silently
 * won't verify despite being otherwise correct. See
 * node_modules/@noble/post-quantum/utils.js getMessage() if this ever needs
 * re-confirming against a library update.
 */
export function signHash(message: Uint8Array, secretKey: Uint8Array): Uint8Array {
  if (message.length !== 32) {
    throw new Error('expected a 32-byte hash (e.g. a userOpHash)');
  }
  return ml_dsa44.sign(message, secretKey);
}

export function verifyHash(signature: Uint8Array, message: Uint8Array, publicKey: Uint8Array): boolean {
  return ml_dsa44.verify(signature, message, publicKey);
}

/**
 * Derive key, sign, then wipe both the seed and the secret key before
 * returning — per the build spec: "Wipe secrets from memory after
 * signing." The public key and signature are not secret.
 */
export function signWithSeed(seed: Uint8Array, message: Uint8Array): { signature: Uint8Array; publicKey: Uint8Array } {
  const { publicKey, secretKey } = keygenFromSeed(seed);
  try {
    const signature = signHash(message, secretKey);
    return { signature, publicKey };
  } finally {
    wipe(secretKey);
    wipe(seed);
  }
}
