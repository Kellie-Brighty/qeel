import { useNavigate } from 'react-router-dom';
import { formatEther } from 'viem';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { ListRow } from '../components/ListRow.js';
import { ACTIVE_CHAIN, useAccountAddress, useActivity, useNativeBalance } from '../useWalletData.js';
import { CHAINS } from '../chains.js';

// "31 Asset detail" (node 4:1439), pulled from Figma. Real BNB balance +
// activity (this project only has one real on-chain asset wired so far —
// no ERC20 token balances yet).
export function AssetDetail() {
  const navigate = useNavigate();
  const { address } = useAccountAddress();
  const { wei, loading: balanceLoading } = useNativeBalance(address);
  const { transactions, unavailable } = useActivity(address);

  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">BNB</p>
        <p className="font-heading w-full text-[40px] font-bold text-deep sm:text-[56px]">
          {address === null
            ? 'Locked'
            : balanceLoading
              ? '...'
              : wei === null
                ? 'Error loading balance'
                : Number(formatEther(wei)).toFixed(4)}
        </p>
        <p className="w-full text-[15px] text-mute">{CHAINS[ACTIVE_CHAIN].displayName}</p>
        <ButtonPrimary full onClick={() => navigate('/app/send')}>Send</ButtonPrimary>
        <ButtonSecondary full onClick={() => navigate('/app/receive')}>Receive</ButtonSecondary>
        <div className="flex w-full flex-col">
          {unavailable ? (
            <p className="w-full text-[15px] text-mute">Activity history isn't available for this network yet.</p>
          ) : transactions.length === 0 ? (
            <p className="w-full text-[15px] text-mute">No transactions yet.</p>
          ) : (
            transactions.slice(0, 5).map((tx) => (
              <ListRow
                key={tx.hash}
                icon="/app-icons/bnb.svg"
                title={tx.to.toLowerCase() === address?.toLowerCase() ? 'Received' : 'Sent'}
                sub={new Date(Number(tx.timeStamp) * 1000).toLocaleDateString()}
                value={`${Number(formatEther(BigInt(tx.value))).toFixed(4)}`}
              />
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
