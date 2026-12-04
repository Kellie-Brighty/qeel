import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { ConsoleAlertSender } from './alertSender.js';
import { migrate } from './db.js';
import { loadChainConfigs, PORT } from './env.js';
import { alertRoutes } from './routes/alerts.js';
import { bundlerRoutes } from './routes/bundler.js';
import { dataRoutes } from './routes/data.js';
import { rateLimit } from './rateLimit.js';
import { startRecoveryWatcher } from './watcher.js';

const chains = loadChainConfigs();
if (Object.keys(chains).length === 0) {
  console.warn('[api] no chains configured — set e.g. BSC_TESTNET_RPC_URL and BSC_TESTNET_BUNDLER_URL');
}

const app = new Hono();

app.get('/health', (c) => c.json({ ok: true, chains: Object.keys(chains) }));

// Bundler proxy: the tightest rate limit, since every call costs the
// executor wallet real gas once it reaches eth_sendUserOperation.
app.use('/bundler/*', rateLimit({ windowMs: 60_000, max: 30 }));
app.route('/bundler', bundlerRoutes(chains));

app.use('/data/*', rateLimit({ windowMs: 60_000, max: 120 }));
app.route('/data', dataRoutes(chains));

app.use('/alerts/*', rateLimit({ windowMs: 60_000, max: 30 }));
app.route('/alerts', alertRoutes());

await migrate();
const stopWatcher = startRecoveryWatcher(chains, new ConsoleAlertSender());

const server = serve({ fetch: app.fetch, port: PORT }, (info) => {
  console.log(`[api] listening on http://localhost:${info.port}`);
});

process.on('SIGINT', () => {
  stopWatcher();
  server.close();
  process.exit(0);
});
