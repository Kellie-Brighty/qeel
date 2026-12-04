import { describe, expect, it } from 'vitest';
import { clearSeed, decryptSeed, encryptSeed, InMemoryStorageAdapter, loadSeed, saveSeed } from './storage.js';

const randomKey = () => crypto.getRandomValues(new Uint8Array(32));
const fakeSeed = () => crypto.getRandomValues(new Uint8Array(32));

describe('seed encryption', () => {
  it('round-trips with the correct key', async () => {
    const seed = fakeSeed();
    const key = randomKey();
    const packed = await encryptSeed(seed, key);
    expect(await decryptSeed(packed, key)).toEqual(seed);
  });

  it('rejects the wrong key instead of returning garbage', async () => {
    const seed = fakeSeed();
    const packed = await encryptSeed(seed, randomKey());
    await expect(decryptSeed(packed, randomKey())).rejects.toThrow();
  });

  it('rejects a non-32-byte key', async () => {
    await expect(encryptSeed(fakeSeed(), new Uint8Array(16))).rejects.toThrow();
  });
});

describe('seed storage', () => {
  it('returns null when nothing is stored', async () => {
    const adapter = new InMemoryStorageAdapter();
    expect(await loadSeed(adapter, randomKey())).toBeNull();
  });

  it('round-trips through save/load', async () => {
    const adapter = new InMemoryStorageAdapter();
    const seed = fakeSeed();
    const key = randomKey();
    await saveSeed(adapter, seed, key);
    expect(await loadSeed(adapter, key)).toEqual(seed);
  });

  it('clear removes the stored seed', async () => {
    const adapter = new InMemoryStorageAdapter();
    const key = randomKey();
    await saveSeed(adapter, fakeSeed(), key);
    await clearSeed(adapter);
    expect(await loadSeed(adapter, key)).toBeNull();
  });
});
