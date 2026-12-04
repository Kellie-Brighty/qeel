import { wipe } from './keys.js';

/**
 * Where the encrypted blob lives. The real adapter (IndexedDB) is browser-only
 * and belongs in apps/web (Phase 5); this interface lets everything else here
 * be tested in Node against InMemoryStorageAdapter.
 */
export interface StorageAdapter {
  get(key: string): Promise<Uint8Array | null>;
  set(key: string, value: Uint8Array): Promise<void>;
  delete(key: string): Promise<void>;
}

export class InMemoryStorageAdapter implements StorageAdapter {
  private store = new Map<string, Uint8Array>();

  async get(key: string): Promise<Uint8Array | null> {
    return this.store.get(key) ?? null;
  }

  async set(key: string, value: Uint8Array): Promise<void> {
    this.store.set(key, Uint8Array.from(value));
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }
}

const SEED_STORAGE_KEY = 'qeel-seed-v1';
const IV_LENGTH = 12; // AES-GCM standard nonce size

/**
 * `unlockKey` is 32 raw bytes meant to come from WebAuthn PRF or an Argon2id
 * passphrase — producing that key is separate, browser-dependent work (PRF
 * needs a real authenticator; Argon2id needs a library choice, both belong
 * in apps/web / Phase 5). This module only owns what AES-GCM does once that
 * key exists, which is testable here in Node with any 32-byte key.
 */
async function importAesKey(unlockKey: Uint8Array): Promise<CryptoKey> {
  if (unlockKey.length !== 32) {
    throw new Error('unlock key must be 32 bytes');
  }
  // TS 5.7+'s lib.dom.d.ts makes TypedArrays generic over their buffer type
  // (Uint8Array<ArrayBufferLike> isn't assignable to BufferSource's
  // ArrayBufferView<ArrayBuffer>) — a type-only mismatch, not a real one;
  // WebCrypto accepts any Uint8Array at runtime regardless of this generic.
  return crypto.subtle.importKey('raw', unlockKey as BufferSource, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function encryptSeed(seed: Uint8Array, unlockKey: Uint8Array): Promise<Uint8Array> {
  const key = await importAesKey(unlockKey);
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, seed as BufferSource));
  const packed = new Uint8Array(iv.length + ciphertext.length);
  packed.set(iv, 0);
  packed.set(ciphertext, iv.length);
  return packed;
}

export async function decryptSeed(packed: Uint8Array, unlockKey: Uint8Array): Promise<Uint8Array> {
  const key = await importAesKey(unlockKey);
  const iv = packed.slice(0, IV_LENGTH);
  const ciphertext = packed.slice(IV_LENGTH);
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext as BufferSource);
  return new Uint8Array(plaintext);
}

export async function saveSeed(
  adapter: StorageAdapter,
  seed: Uint8Array,
  unlockKey: Uint8Array,
): Promise<void> {
  const packed = await encryptSeed(seed, unlockKey);
  await adapter.set(SEED_STORAGE_KEY, packed);
}

/** Returns null if nothing is stored yet. Throws if `unlockKey` is wrong
 * (AES-GCM authentication failure) rather than returning garbage. */
export async function loadSeed(adapter: StorageAdapter, unlockKey: Uint8Array): Promise<Uint8Array | null> {
  const packed = await adapter.get(SEED_STORAGE_KEY);
  if (!packed) return null;
  return decryptSeed(packed, unlockKey);
}

export async function clearSeed(adapter: StorageAdapter): Promise<void> {
  await adapter.delete(SEED_STORAGE_KEY);
}

export { wipe };
