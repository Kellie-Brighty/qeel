import { Hono } from 'hono';
import { createPublicClient, http, isAddress } from 'viem';
import type { ChainConfig, ChainName } from '../env.js';

const COINGECKO_ID: Record<ChainName, string> = {
  'bsc-testnet': 'binancecoin',
  'bsc-mainnet': 'binancecoin',
  'elysium-testnet': 'hyperliquid',
  'elysium-mainnet': 'hyperliquid',
};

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

  // Activity (transaction history) needs a real indexer or block-explorer API
  // (BscScan/etc.) — not stubbed with fake data; this says so instead.
  app.get('/activity/:chain/:address', (c) => {
    return c.json(
      {
        error: 'not implemented: activity requires an indexer or block-explorer API key, not configured yet',
      },
      501,
    );
  });

  return app;
}
