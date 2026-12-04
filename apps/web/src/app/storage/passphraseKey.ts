import { vaultStorage } from './indexedDbAdapter.js';

const SALT_KEY = 'qeel-kdf-salt-v1';
const PBKDF2_ITERATIONS = 310_000; // OWASP 2023 minimum for PBKDF2-SHA256

/** The salt isn't secret — it just needs to be stable per install so the
 * same passphrase always derives the same unlock key. Generated once and
 * reused on every later unlock. */
async function getOrCreateSalt(): Promise<Uint8Array> {
  const existing = await vaultStorage.get(SALT_KEY);
  if (existing) return existing;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  await vaultStorage.set(SALT_KEY, salt);
  return salt;
}

/** Derives the 32-byte AES-GCM unlock key storage.ts expects, from a
 * passphrase the user chose. WebAuthn PRF (a hardware-backed alternative)
 * is a real cross-browser feature gap — this passphrase path is the one
 * that works everywhere today. */
export async function deriveUnlockKeyFromPassphrase(passphrase: string): Promise<Uint8Array> {
  const salt = await getOrCreateSalt();
  const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    baseKey,
    256,
  );
  return new Uint8Array(bits);
}

export async function hasStoredSalt(): Promise<boolean> {
  return (await vaultStorage.get(SALT_KEY)) !== null;
}
