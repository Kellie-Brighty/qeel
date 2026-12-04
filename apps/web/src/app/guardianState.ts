import { createContext, useCallback, useContext, useState } from 'react';
import type { Address } from 'viem';
import { deriveAccount, encodeProposeGuardianChange, submitExecute } from './onchain.js';
import type { ChainName } from './chains.js';

export interface GuardianEntry {
  address: Address;
  name: string;
}

export type GuardianSubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

export interface GuardianState {
  guardians: GuardianEntry[];
  status: GuardianSubmitStatus;
  error: string | null;
  lastTxHash: string | null;
  /** Adds a guardian locally. Submits proposeGuardianChange on-chain only
   * once all 3 slots are filled — PQRecovery.sol sets the whole
   * address[3] atomically, there's no "add one guardian" on-chain call. */
  addGuardian: (entry: GuardianEntry, seed: Uint8Array, chain: ChainName) => Promise<void>;
  reset: () => void;
}

export function useGuardianState(): GuardianState {
  const [guardians, setGuardians] = useState<GuardianEntry[]>([]);
  const [status, setStatus] = useState<GuardianSubmitStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);

  const addGuardian = useCallback(
    async (entry: GuardianEntry, seed: Uint8Array, chain: ChainName) => {
      const next = [...guardians, entry].slice(0, 3);
      setGuardians(next);
      if (next.length < 3) return;

      setStatus('submitting');
      setError(null);
      try {
        const callData = encodeProposeGuardianChange([next[0].address, next[1].address, next[2].address]);
        const { address } = await deriveAccount(seed, chain);
        const result = await submitExecute(seed, chain, address, 0n, callData);
        setLastTxHash(result.transactionHash ?? result.userOpHash);
        setStatus(result.success === false ? 'error' : 'success');
        if (result.success === false) setError('The transaction landed on-chain but reverted.');
      } catch (err) {
        setStatus('error');
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [guardians],
  );

  const reset = useCallback(() => {
    setGuardians([]);
    setStatus('idle');
    setError(null);
    setLastTxHash(null);
  }, []);

  return { guardians, status, error, lastTxHash, addGuardian, reset };
}

export const GuardianContext = createContext<GuardianState | null>(null);

export function useGuardians(): GuardianState {
  const ctx = useContext(GuardianContext);
  if (!ctx) throw new Error('useGuardians must be used within GuardianContext');
  return ctx;
}
