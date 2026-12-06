import { useNavigate } from 'react-router-dom';
import { formatEther } from 'viem';
import { AppShell } from '../components/AppShell.js';
import { ListRow } from '../components/ListRow.js';
import { ACTIVE_CHAIN, useAccountAddress, useNativeBalance } from '../useWalletData.js';
import { CHAINS } from '../chains.js';

// "23 Choose asset" (node 4:1130), pulled from Figma. BNB is the only
// asset this wallet can actually move right now — no ERC20 token-transfer
// support yet, so nothing else is listed (rather than a fake row for it).
export function ChooseAsset() {
  const navigate = useNavigate();
  const { address } = useAccountAddress();
  const { wei, loading: balanceLoading } = useNativeBalance(address);

  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">What do you want to send?</p>
        <div className="flex w-full flex-col">
          <button type="button" className="text-left" onClick={() => navigate('/app/send')}>
            <ListRow
              icon="/app-icons/bnb.svg"
              title="BNB"
              sub={CHAINS[ACTIVE_CHAIN].displayName}
              value={
                address === null
                  ? 'Locked'
                  : balanceLoading
                    ? '...'
                    : wei === null
                      ? 'Error'
                      : `${Number(formatEther(wei)).toFixed(4)} BNB`
              }
            />
          </button>
        </div>
        <p className="w-full text-[13px] text-mute">Only BNB transfers are supported today.</p>
      </div>
    </AppShell>
  );
}
