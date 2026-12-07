import { useEffect, useState } from 'react';
import type { Address } from 'viem';
import { ACTIVE_CHAIN, API_BASE, type ChainName } from './chains.js';
import { useSignedIn } from './signedInState.js';

export { ACTIVE_CHAIN };

export interface AccountInfo {
  address: Address | null;
  loading: boolean;
  error: string | null;
}

/** The account address is derived once, at unlock time, in SignedInContext
 * (see signedInState.ts) — not per screen. Recomputing the ML-DSA keygen +
 * ExpandA math on every mount produced a visible "locked" flash whenever
 * you navigated between screens. This just reads the cached result. */
export function useAccountAddress(): AccountInfo {
  const { address, addressLoading } = useSignedIn();
  return { address, loading: addressLoading, error: null };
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
    // Tags which call failed and surfaces the real TypeError name (e.g.
    // "Load failed" alone is WebKit's generic fetch-rejection message and
    // hides the actual cause) so the on-screen error is diagnosable without
    // a device's dev tools.
    const describe = (label: string) => (err: unknown) =>
      Promise.reject(new Error(`${label} (${API_BASE}): ${err instanceof Error ? `${err.name}: ${err.message}` : String(err)}`));
    Promise.all([
      fetch(`${API_BASE}/data/balance/${chain}/${address}`).then((r) => r.json()).catch(describe('balance')),
      fetch(`${API_BASE}/data/price/${chain}`).then((r) => r.json()).catch(describe('price')),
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
