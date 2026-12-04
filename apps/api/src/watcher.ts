import { createPublicClient, http, parseAbiItem } from 'viem';
import { sql } from './db.js';
import type { ChainConfig, ChainName } from './env.js';
import type { AlertSender } from './alertSender.js';

// Only the events worth waking the real owner up for: someone has started
// (or advanced) a guardian recovery on their account. Matches
// contracts/src/PQRecovery.sol's actual event signatures.
const RECOVERY_PROPOSED = parseAbiItem('event RecoveryProposed(address indexed guardian, bytes newOwnerPubkey)');
const RECOVERY_APPROVED = parseAbiItem(
  'event RecoveryApproved(address indexed guardian, uint256 approvals, uint256 readyAt)',
);

const POLL_INTERVAL_MS = 15_000;

/** Polls getLogs per chain rather than holding an open subscription — simpler
 * to run as a single periodic job, and fine at this scale (one lookup per
 * chain per interval, not per watched account). */
export function startRecoveryWatcher(chains: Partial<Record<ChainName, ChainConfig>>, sender: AlertSender) {
  if (!sql) {
    console.log('[watcher] DATABASE_URL not set — recovery watcher disabled');
    return () => {};
  }

  const lastBlockByChain = new Map<ChainName, bigint>();
  let stopped = false;

  async function poll() {
    for (const [chainName, config] of Object.entries(chains) as [ChainName, ChainConfig][]) {
      try {
        const client = createPublicClient({ transport: http(config.rpcUrl) });
        const latest = await client.getBlockNumber();
        const fromBlock = lastBlockByChain.get(chainName) ?? latest;
        if (fromBlock >= latest) {
          lastBlockByChain.set(chainName, latest);
          continue;
        }

        const subs = await sql!`
          SELECT DISTINCT account_address FROM alert_subscriptions WHERE chain = ${chainName}
        `;
        const addresses = subs.map((r) => r.account_address as `0x${string}`);
        if (addresses.length === 0) {
          lastBlockByChain.set(chainName, latest);
          continue;
        }

        for (const address of addresses) {
          const logs = await client.getLogs({
            address,
            events: [RECOVERY_PROPOSED, RECOVERY_APPROVED],
            fromBlock: fromBlock + 1n,
            toBlock: latest,
          });
          for (const log of logs) {
            const contacts = await sql!`
              SELECT contact_type, contact_value FROM alert_subscriptions
              WHERE chain = ${chainName} AND account_address = ${address}
            `;
            const message =
              log.eventName === 'RecoveryProposed'
                ? `Recovery proposed on your Qeel wallet (${address}) by guardian ${log.args.guardian}. If this wasn't you, cancel it now.`
                : `A guardian approved recovery on your Qeel wallet (${address}). ${log.args.approvals}/2 approvals so far.`;
            for (const contact of contacts) {
              await sender.send(contact.contact_type as 'email' | 'push', contact.contact_value as string, message);
            }
          }
        }

        lastBlockByChain.set(chainName, latest);
      } catch (err) {
        console.error(`[watcher] error polling ${chainName}:`, err);
      }
    }
  }

  const interval = setInterval(() => {
    if (!stopped) void poll();
  }, POLL_INTERVAL_MS);
  interval.unref();
  void poll();

  return () => {
    stopped = true;
    clearInterval(interval);
  };
}
