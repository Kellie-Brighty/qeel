import { Hono } from 'hono';
import type { ChainConfig, ChainName } from '../env.js';

/** Only ERC-4337 bundler RPC methods the web app actually needs. Alto exposes
 * debug_* and other admin methods too — those never reach this proxy, even
 * if a caller asks for them, since this API holds no custody but still
 * shouldn't hand out bundler-operator capabilities to the public internet. */
const ALLOWED_METHODS = new Set([
  'eth_sendUserOperation',
  'eth_estimateUserOperationGas',
  'eth_getUserOperationByHash',
  'eth_getUserOperationReceipt',
  'eth_supportedEntryPoints',
  'eth_chainId',
]);

export function bundlerRoutes(chains: Partial<Record<ChainName, ChainConfig>>) {
  const app = new Hono();

  app.post('/:chain', async (c) => {
    const chainName = c.req.param('chain') as ChainName;
    const config = chains[chainName];
    if (!config) {
      return c.json({ error: `unknown or unconfigured chain: ${chainName}` }, 404);
    }

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ jsonrpc: '2.0', error: { code: -32700, message: 'parse error' } }, 400);
    }

    const requests = Array.isArray(body) ? body : [body];
    for (const req of requests) {
      const method = (req as { method?: unknown })?.method;
      if (typeof method !== 'string' || !ALLOWED_METHODS.has(method)) {
        return c.json(
          { jsonrpc: '2.0', id: (req as { id?: unknown })?.id ?? null, error: { code: -32601, message: `method not allowed: ${String(method)}` } },
          403,
        );
      }
    }

    const upstream = await fetch(config.bundlerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const responseBody = await upstream.text();
    return c.body(responseBody, upstream.status as 200, { 'Content-Type': 'application/json' });
  });

  return app;
}
