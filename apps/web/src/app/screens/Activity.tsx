import { useNavigate } from 'react-router-dom';
import { formatEther } from 'viem';
import { AppShell } from '../components/AppShell.js';
import { ListRow } from '../components/ListRow.js';
import { useAccountAddress, useActivity } from '../useWalletData.js';

// "29 Activity" (node 4:1365), pulled from Figma. Real data via
// GET /data/activity/:chain/:address (Etherscan V2 — BSC-only; Elysium has
// no indexer).
export function Activity() {
  const navigate = useNavigate();
  const { address } = useAccountAddress();
  const { transactions, loading, unavailable, error } = useActivity(address);

  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Activity</p>
        {loading ? <p className="w-full text-[15px] text-mute">Loading...</p> : null}
        {unavailable ? (
          <p className="w-full text-[15px] text-mute">Activity history isn't available for this network yet.</p>
        ) : null}
        {error ? <p className="w-full text-[13px] text-[#a8321f]">{error}</p> : null}
        {!loading && !unavailable && !error && transactions.length === 0 ? (
          <p className="w-full text-[15px] text-mute">No transactions yet.</p>
        ) : null}
        <div className="flex w-full flex-col">
          {transactions.map((tx) => {
            const received = tx.to.toLowerCase() === address?.toLowerCase();
            return (
              <button
                key={tx.hash}
                type="button"
                className="text-left"
                onClick={() => navigate('/app/activity/detail', { state: { tx, received } })}
              >
                <ListRow
                  icon="/app-icons/bnb.svg"
                  title={received ? 'Received' : 'Sent'}
                  sub={new Date(Number(tx.timeStamp) * 1000).toLocaleString()}
                  value={`${received ? '+' : '-'}${Number(formatEther(BigInt(tx.value))).toFixed(4)} BNB`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
