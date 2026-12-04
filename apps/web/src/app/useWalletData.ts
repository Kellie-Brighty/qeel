import { useEffect, useState } from 'react';
import type { Address } from 'viem';
import { API_BASE, type ChainName } from './chains.js';
import { deriveAccount } from './onchain.js';
import { useSignedIn } from './signedInState.js';

// Single-chain MVP: no chain switcher in the UI yet, so every screen reads
// from this one chain. Real money on every send/guardian-change once this
// is 'bsc-mainnet' — flip back to 'bsc-testnet' for free testing, or build
// a real chain-selector screen instead of a single hardcoded constant.
export const ACTIVE_CHAIN: ChainName = 'bsc-mainnet';

export interface AccountInfo {
  address: Address | null;
  loading: boolean;
  error: string | null;
}

/** Derives the real account address from the unlocked seed. Memoized per
 * seed reference so it's not recomputed (NTT + rejection sampling) on
 * every render. */
export function useAccountAddress(chain: ChainName = ACTIVE_CHAIN): AccountInfo {
  const { seed } = useSignedIn();
  const [state, setState] = useState<AccountInfo>({ address: null, loading: !!seed, error: null });

  useEffect(() => {
    if (!seed) {
      setState({ address: null, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    deriveAccount(seed, chain)
      .then(({ address }) => {
        if (!cancelled) setState({ address, loading: false, error: null });
      })
      .catch((err) => {
        if (!cancelled) setState({ address: null, loading: false, error: err instanceof Error ? err.message : String(err) });
      });
    return () => {
      cancelled = true;
    };
    // `seed` is a Uint8Array identity, stable across re-renders while unlocked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, chain]);

  return state;
}

export interface Balance {
  wei: bigint | null;
  usd: number | null;
  loading: boolean;
  error: string | null;
}

/** Real native-token balance + USD price, via apps/api's already-live
 * /data/balance and /data/price routes. */
export function useNativeBalance(address: Address | null, chain: ChainName = ACTIVE_CHAIN): Balance {
  const [state, setState] = useState<Balance>({ wei: null, usd: null, loading: !!address, error: null });

  useEffect(() => {
    if (!address) {
      setState({ wei: null, usd: null, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    Promise.all([
      fetch(`${API_BASE}/data/balance/${chain}/${address}`).then((r) => r.json()),
      fetch(`${API_BASE}/data/price/${chain}`).then((r) => r.json()),
    ])
      .then(([balanceRes, priceRes]) => {
        if (cancelled) return;
        if (balanceRes.error) throw new Error(balanceRes.error);
        setState({
          wei: BigInt(balanceRes.balanceWei),
          usd: typeof priceRes.usd === 'number' ? priceRes.usd : null,
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        if (!cancelled) setState({ wei: null, usd: null, loading: false, error: err instanceof Error ? err.message : String(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [address, chain]);

  return state;
}

export interface ActivityState {
  transactions: Array<{ hash: string; from: string; to: string; value: string; timeStamp: string }>;
  loading: boolean;
  /** Set when the backend has no indexer for this chain/isn't configured —
   * distinct from "loading" or "no transactions yet", shown as its own
   * honest empty state rather than a blank or fake list. */
  unavailable: boolean;
  error: string | null;
}

export function useActivity(address: Address | null, chain: ChainName = ACTIVE_CHAIN): ActivityState {
  const [state, setState] = useState<ActivityState>({ transactions: [], loading: !!address, unavailable: false, error: null });

  useEffect(() => {
    if (!address) {
      setState({ transactions: [], loading: false, unavailable: false, error: null });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    fetch(`${API_BASE}/data/activity/${chain}/${address}`)
      .then(async (r) => ({ status: r.status, body: await r.json() }))
      .then(({ status, body }) => {
        if (cancelled) return;
        if (status === 501) {
          setState({ transactions: [], loading: false, unavailable: true, error: null });
          return;
        }
        if (body.error) throw new Error(body.error);
        setState({ transactions: body.transactions ?? [], loading: false, unavailable: false, error: null });
      })
      .catch((err) => {
        if (!cancelled) setState({ transactions: [], loading: false, unavailable: false, error: err instanceof Error ? err.message : String(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [address, chain]);

  return state;
}
