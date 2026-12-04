import { Hono } from 'hono';
import { isAddress } from 'viem';
import { sql } from '../db.js';
import type { ChainName } from '../env.js';

const VALID_CHAINS = new Set<ChainName>(['bsc-testnet', 'bsc-mainnet', 'elysium-testnet', 'elysium-mainnet']);

interface SubscribeBody {
  accountAddress: string;
  chain: ChainName;
  contactType: 'email' | 'push';
  contactValue: string;
}

export function alertRoutes() {
  const app = new Hono();

  app.post('/subscribe', async (c) => {
    if (!sql) return c.json({ error: 'alerts not configured: DATABASE_URL is not set' }, 503);

    const body = (await c.req.json().catch(() => null)) as SubscribeBody | null;
    if (!body) return c.json({ error: 'invalid JSON body' }, 400);
    if (!isAddress(body.accountAddress)) return c.json({ error: 'invalid accountAddress' }, 400);
    if (!VALID_CHAINS.has(body.chain)) return c.json({ error: 'invalid chain' }, 400);
    if (body.contactType !== 'email' && body.contactType !== 'push') {
      return c.json({ error: 'contactType must be "email" or "push"' }, 400);
    }
    if (!body.contactValue) return c.json({ error: 'contactValue is required' }, 400);

    await sql`
      INSERT INTO alert_subscriptions (account_address, chain, contact_type, contact_value)
      VALUES (${body.accountAddress}, ${body.chain}, ${body.contactType}, ${body.contactValue})
      ON CONFLICT (account_address, chain, contact_type, contact_value) DO NOTHING
    `;
    return c.json({ subscribed: true });
  });

  app.post('/unsubscribe', async (c) => {
    if (!sql) return c.json({ error: 'alerts not configured: DATABASE_URL is not set' }, 503);

    const body = (await c.req.json().catch(() => null)) as SubscribeBody | null;
    if (!body) return c.json({ error: 'invalid JSON body' }, 400);

    await sql`
      DELETE FROM alert_subscriptions
      WHERE account_address = ${body.accountAddress}
        AND chain = ${body.chain}
        AND contact_type = ${body.contactType}
        AND contact_value = ${body.contactValue}
    `;
    return c.json({ subscribed: false });
  });

  return app;
}
