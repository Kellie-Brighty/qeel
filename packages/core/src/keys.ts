import { generateMnemonic, mnemonicToSeedSync, validateMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';

/**
 * Bumping this changes the HKDF `info` label, which changes every derived
 * seed — a version bump is a real cryptographic break from the old
 * derivation, not just a comment. Existing wallets must be able to pick
 * their version explicitly to stay recoverable from their original phrase.
 */
export const DERIVATION_VERSION = 1;

const ML_DSA_44_SEED_LENGTH = ml_dsa44.lengths.seed!;

export function generateRecoveryPhrase(): string {
  // 256-bit strength -> 24 words, per the build spec.
  return generateMnemonic(wordlist, 256);
}

export function isValidRecoveryPhrase(mnemonic: string): boolean {
  return validateMnemonic(mnemonic, wordlist);
}

/**
 * Recovery phrase -> ML-DSA-44 seed. The BIP-39 seed (not the raw entropy)
 * is the HKDF input: it already folds in an optional passphrase via PBKDF2,
 * matching how every other BIP-39 wallet derives keys, even though this key
 * is never used as an ECDSA/BIP-32 path — HKDF replaces that part.
 */
export function deriveMLDSASeed(
  mnemonic: string,
  passphrase = '',
  version: number = DERIVATION_VERSION,
): Uint8Array {
  if (!validateMnemonic(mnemonic, wordlist)) {
    throw new Error('invalid recovery phrase');
  }
  const bip39Seed = mnemonicToSeedSync(mnemonic, passphrase);
  const info = new TextEncoder().encode(`qeel-mldsa44-v${version}`);
  const seed = hkdf(sha256, bip39Seed, undefined, info, ML_DSA_44_SEED_LENGTH);
  wipe(bip39Seed);
  return seed;
}

/** Best-effort zeroing. JS can't guarantee no other copy exists (string
 * interning, GC-delayed buffers, etc.) — this reduces the window, it
 * doesn't eliminate it. Call it as soon as a secret buffer is no longer needed. */
export function wipe(bytes: Uint8Array): void {
  bytes.fill(0);
}
