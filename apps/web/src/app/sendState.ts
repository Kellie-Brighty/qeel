import { createContext, useCallback, useContext, useState } from 'react';
import { parseEther, type Address } from 'viem';
import { activateAccount, deriveAccount, isDeployed, quoteExecute, submitExecute, type ExecuteQuote, type SubmitResult } from './onchain.js';
import type { ChainName } from './chains.js';

export interface SendDraft {
  to: string;
  amountBnb: string;
}

export type SendStatus = 'idle' | 'submitting' | 'success' | 'error';

export type QuoteStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface SendState {
  draft: SendDraft;
  setDraft: (draft: SendDraft) => void;
  status: SendStatus;
  error: string | null;
  result: SubmitResult | null;
  submit: (seed: Uint8Array, chain: ChainName) => Promise<void>;
  reset: () => void;
  /** The real network-fee estimate shown on the review screen, before the
   * user commits — not a guess: the same bundler gas estimation `submit`
   * itself uses, just run without signing or sending. */
  quote: ExecuteQuote | null;
  quoteStatus: QuoteStatus;
  quoteError: string | null;
  fetchQuote: (seed: Uint8Array, chain: ChainName) => Promise<void>;
}

export function useSendState(): SendState {
  const [draft, setDraft] = useState<SendDraft>({ to: '', amountBnb: '' });
  const [status, setStatus] = useState<SendStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [quote, setQuote] = useState<ExecuteQuote | null>(null);
  const [quoteStatus, setQuoteStatus] = useState<QuoteStatus>('idle');
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const fetchQuote = useCallback(
    async (seed: Uint8Array, chain: ChainName) => {
      setQuoteStatus('loading');
      setQuoteError(null);
      try {
        const { address } = await deriveAccount(seed, chain);
        if (address.toLowerCase() === draft.to.toLowerCase()) {
          throw new Error("You can't send to your own address.");
        }
        const value = parseEther(draft.amountBnb as `${number}`);
        const q = await quoteExecute(seed, chain, draft.to as Address, value, '0x');
        setQuote(q);
        setQuoteStatus('ready');
      } catch (err) {
        setQuote(null);
        setQuoteStatus('error');
        setQuoteError(err instanceof Error ? err.message : String(err));
      }
    },
    [draft],
  );

  const submit = useCallback(
    async (seed: Uint8Array, chain: ChainName) => {
      setStatus('submitting');
      setError(null);
      try {
        const { address } = await deriveAccount(seed, chain);
        if (address.toLowerCase() === draft.to.toLowerCase()) {
          throw new Error("You can't send to your own address.");
        }
        const value = parseEther(draft.amountBnb as `${number}`);
        if (!(await isDeployed(address, chain))) {
          const activation = await activateAccount(seed, chain);
          if (activation.success === false) throw new Error('Could not activate your wallet account.');
        }
        const r = await submitExecute(seed, chain, draft.to as Address, value, '0x');
        setResult(r);
        setStatus(r.success === false ? 'error' : 'success');
        if (r.success === false) setError('The transaction landed on-chain but reverted.');
      } catch (err) {
        setStatus('error');
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [draft],
  );

  const reset = useCallback(() => {
    setDraft({ to: '', amountBnb: '' });
    setStatus('idle');
    setError(null);
    setResult(null);
    setQuote(null);
    setQuoteStatus('idle');
    setQuoteError(null);
  }, []);

  return { draft, setDraft, status, error, result, submit, reset, quote, quoteStatus, quoteError, fetchQuote };
}

export const SendContext = createContext<SendState | null>(null);

export function useSend(): SendState {
  const ctx = useContext(SendContext);
  if (!ctx) throw new Error('useSend must be used within SendContext');
  return ctx;
}
