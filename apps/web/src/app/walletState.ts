import { createContext, useContext, useState } from 'react';
import { generateRecoveryPhrase, isValidRecoveryPhrase } from '@qeel/core/keys';

// Dev-only onboarding state. The phrase lives in memory for the length of
// the onboarding flow and is never written to storage here — the AES-GCM
// seed vault (packages/core/src/storage.ts) is wired in once "All set"
// hands off to the signed-in app state, not part of this scaffold.
export interface WalletOnboardingState {
  phrase: string | null;
  passphrase: string | null;
  guardianCount: number;
  startBackup: () => void;
  confirmWords: (attempt: string) => boolean;
  setPassphrase: (value: string) => void;
  addGuardian: () => void;
  reset: () => void;
}

export function useWalletOnboardingState(): WalletOnboardingState {
  const [phrase, setPhrase] = useState<string | null>(null);
  const [passphrase, setPassphrase] = useState<string | null>(null);
  const [guardianCount, setGuardianCount] = useState(0);

  return {
    phrase,
    passphrase,
    guardianCount,
    startBackup: () => setPhrase((prev) => prev ?? generateRecoveryPhrase()),
    confirmWords: (attempt: string) => {
      const normalized = attempt.trim().toLowerCase().split(/\s+/).join(' ');
      return isValidRecoveryPhrase(normalized) && normalized === phrase;
    },
    setPassphrase: (value: string) => setPassphrase(value),
    addGuardian: () => setGuardianCount((n) => Math.min(n + 1, 3)),
    reset: () => {
      setPhrase(null);
      setPassphrase(null);
      setGuardianCount(0);
    },
  };
}

export const WalletContext = createContext<WalletOnboardingState | null>(null);

export function useWallet(): WalletOnboardingState {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletContext');
  return ctx;
}
