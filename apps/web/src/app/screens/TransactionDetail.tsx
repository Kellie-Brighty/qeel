import { useLocation } from 'react-router-dom';
import { formatEther } from 'viem';
import { AppShell } from '../components/AppShell.js';
import { ButtonSecondary } from '../components/Button.js';
import { ListRow } from '../components/ListRow.js';
import { CHAINS, explorerTxUrl } from '../chains.js';
import { ACTIVE_CHAIN } from '../useWalletData.js';

interface TxLocationState {
  tx: { hash: string; from: string; to: string; value: string };
  received: boolean;
}

// "30 Transaction detail" (node 4:1401), pulled from Figma. Populated from
// the real transaction the user clicked on Activity — not re-fetched, so
// a direct page load with no selection shows an honest empty state rather
// than sample data.
export function TransactionDetail() {
  const { state } = useLocation();
  const data = state as TxLocationState | null;

  if (!data) {
    return (
      <AppShell>
        <p className="w-full text-[15px] text-mute">No transaction selected — go back to Activity and pick one.</p>
      </AppShell>
    );
  }

  const { tx, received } = data;
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">{received ? 'Received' : 'Sent'}</p>
        <p className="font-heading w-full text-[40px] font-bold text-deep sm:text-[56px]">
          {received ? '+' : '-'}
          {Number(formatEther(BigInt(tx.value))).toFixed(4)} BNB
        </p>
        <div className="flex w-full flex-col">
          <ListRow title={received ? 'From' : 'To'} sub={received ? tx.from : tx.to} value="" />
          <ListRow title="Network" sub={CHAINS[ACTIVE_CHAIN].displayName} value="" />
          <ListRow title="Status" sub="Confirmed" value="" />
        </div>
        <ButtonSecondary full onClick={() => window.open(explorerTxUrl(ACTIVE_CHAIN, tx.hash), '_blank')}>
          View on explorer
        </ButtonSecondary>
      </div>
    </AppShell>
  );
}
