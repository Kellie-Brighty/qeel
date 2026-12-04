import { createContext, useCallback, useContext, useState } from 'react';
import { deriveMLDSASeed, wipe } from '@qeel/core/keys';
import { loadSeed, saveSeed } from '@qeel/core/storage';
import { vaultStorage } from './storage/indexedDbAdapter.js';
import { deriveUnlockKeyFromPassphrase, hasStoredSalt } from './storage/passphraseKey.js';

const SEED_PRESENCE_KEY = 'qeel-seed-v1'; // mirrors storage.ts's internal key, for a cheap "has a wallet?" check

export interface SignedInState {
  /** The derived ML-DSA-44 seed, held in memory only while unlocked. Never
   * written to storage in plaintext. */
  seed: Uint8Array | null;
  isUnlocked: boolean;
  /** Onboarding's last step: derives the real seed from the recovery
   * phrase, encrypts it with a passphrase-derived key, and stores it. */
  persistNewWallet: (mnemonic: string, passphrase: string) => Promise<void>;
  /** Returns false (not thrown) on a wrong passphrase or no stored wallet —
   * both are expected "try again" outcomes, not exceptional ones. */
  unlockWithPassphrase: (passphrase: string) => Promise<boolean>;
  lock: () => void;
  /** Wipes the encrypted vault and its salt — "Remove wallet" in Settings. */
  removeWallet: () => Promise<void>;
  hasStoredWallet: () => Promise<boolean>;
}

export function useSignedInState(): SignedInState {
  const [seed, setSeed] = useState<Uint8Array | null>(null);

  const persistNewWallet = useCallback(async (mnemonic: string, passphrase: string) => {
    const derived = deriveMLDSASeed(mnemonic);
    const unlockKey = await deriveUnlockKeyFromPassphrase(passphrase);
    await saveSeed(vaultStorage, derived, unlockKey);
    wipe(unlockKey);
    setSeed(derived);
  }, []);

  const unlockWithPassphrase = useCallback(async (passphrase: string) => {
    const unlockKey = await deriveUnlockKeyFromPassphrase(passphrase);
    try {
      const loaded = await loadSeed(vaultStorage, unlockKey);
      wipe(unlockKey);
      if (!loaded) return false;
      setSeed(loaded);
      return true;
    } catch {
      // AES-GCM auth failure = wrong passphrase, not a bug — same path as "no wallet."
      wipe(unlockKey);
      return false;
    }
  }, []);

  const lock = useCallback(() => {
    setSeed((prev) => {
      if (prev) wipe(prev);
      return null;
    });
  }, []);

  const removeWallet = useCallback(async () => {
    lock();
    await vaultStorage.delete(SEED_PRESENCE_KEY);
    await vaultStorage.delete('qeel-kdf-salt-v1');
  }, [lock]);

  const hasStoredWallet = useCallback(async () => {
    const present = await vaultStorage.get(SEED_PRESENCE_KEY);
    return present !== null;
  }, []);

  return { seed, isUnlocked: seed !== null, persistNewWallet, unlockWithPassphrase, lock, removeWallet, hasStoredWallet };
}

export const SignedInContext = createContext<SignedInState | null>(null);

export function useSignedIn(): SignedInState {
  const ctx = useContext(SignedInContext);
  if (!ctx) throw new Error('useSignedIn must be used within SignedInContext');
  return ctx;
}

// exported for hasStoredSalt's one external use (Unlock screen deciding
// whether to show "no wallet yet, go create one" vs the unlock form)
export { hasStoredSalt };
