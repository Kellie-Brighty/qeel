import { Hono } from 'hono';
import { createPublicClient, http, isAddress } from 'viem';
import type { ChainConfig, ChainName } from '../env.js';

const COINGECKO_ID: Record<ChainName, string> = {
  'bsc-testnet': 'binancecoin',
  'bsc-mainnet': 'binancecoin',
  'elysium-testnet': 'hyperliquid',
  'elysium-mainnet': 'hyperliquid',
};

// Etherscan's unified V2 API serves BSC under the same key/endpoint as
// Ethereum et al. (chainid param picks the chain) — no separate BscScan
// key needed since their 2024 migration. Elysium has no entry: no
// block-explorer indexer exists for it.
const EXPLORER_CHAIN_ID: Partial<Record<ChainName, number>> = {
  'bsc-testnet': 97,
  'bsc-mainnet': 56,
};
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;

export function dataRoutes(chains: Partial<Record<ChainName, ChainConfig>>) {
  const app = new Hono();

  app.get('/balance/:chain/:address', async (c) => {
    const chainName = c.req.param('chain') as ChainName;
    const address = c.req.param('address');
    const config = chains[chainName];
    if (!config) return c.json({ error: `unknown or unconfigured chain: ${chainName}` }, 404);
    if (!isAddress(address)) return c.json({ error: 'invalid address' }, 400);

    const client = createPublicClient({ transport: http(config.rpcUrl) });
    const balance = await client.getBalance({ address });

    return c.json({
      chain: chainName,
      address,
      balanceWei: balance.toString(),
      source: new URL(config.rpcUrl).hostname,
      fetchedAt: new Date().toISOString(),
    });
  });

  app.get('/price/:chain', async (c) => {
    const chainName = c.req.param('chain') as ChainName;
    if (!chains[chainName]) return c.json({ error: `unknown or unconfigured chain: ${chainName}` }, 404);

    const coingeckoId = COINGECKO_ID[chainName];
    const upstream = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${coingeckoId}&vs_currencies=usd`,
    );
    if (!upstream.ok) {
      return c.json({ error: 'price source unavailable' }, 502);
    }
    const body = (await upstream.json()) as Record<string, { usd: number }>;
    const usd = body[coingeckoId]?.usd;
    if (usd === undefined) return c.json({ error: 'price not found for this chain' }, 502);

    return c.json({
      chain: chainName,
      usd,
      source: 'coingecko',
      fetchedAt: new Date().toISOString(),
    });
  });

  // Activity (transaction history) via Etherscan's unified V2 API (covers
  // BSC under the same key as Etherscan/Polygon/etc. since their 2024
  // migration). No indexer exists for Elysium — stays unimplemented there.
  app.get('/activity/:chain/:address', async (c) => {
    const chainName = c.req.param('chain') as ChainName;
    const address = c.req.param('address');
    if (!chains[chainName]) return c.json({ error: `unknown or unconfigured chain: ${chainName}` }, 404);
    if (!isAddress(address)) return c.json({ error: 'invalid address' }, 400);

    const chainId = EXPLORER_CHAIN_ID[chainName];
    if (!chainId) {
      return c.json(
        { error: `not implemented: no block-explorer indexer available for ${chainName}` },
        501,
      );
    }

    const apiKey = ETHERSCAN_API_KEY;
    if (!apiKey) {
      return c.json(
        { error: 'not implemented: activity requires ETHERSCAN_API_KEY, not configured yet' },
        501,
      );
    }

    const url = new URL('https://api.etherscan.io/v2/api');
    url.searchParams.set('chainid', String(chainId));
    url.searchParams.set('module', 'account');
    url.searchParams.set('action', 'txlist');
    url.searchParams.set('address', address);
    url.searchParams.set('page', '1');
    url.searchParams.set('offset', '25');
    url.searchParams.set('sort', 'desc');
    url.searchParams.set('apikey', apiKey);

    const upstream = await fetch(url);
    if (!upstream.ok) return c.json({ error: 'activity source unavailable' }, 502);
    const body = (await upstream.json()) as { status: string; message: string; result: unknown };

    // Etherscan's API returns status "0" + message "No transactions found"
    // for an empty (not erroring) address — distinct from a real failure.
    if (body.status !== '1' && body.message !== 'No transactions found') {
      return c.json({ error: `activity source error: ${body.message}` }, 502);
    }

    return c.json({
      chain: chainName,
      address,
      transactions: Array.isArray(body.result) ? body.result : [],
      source: 'etherscan-v2',
      fetchedAt: new Date().toISOString(),
    });
  });

  return app;
}
