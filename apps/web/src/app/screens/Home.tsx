import { useNavigate } from 'react-router-dom';
import { formatEther } from 'viem';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { ListRow } from '../components/ListRow.js';
import { StatusPq } from '../components/StatusPq.js';
import { useGuardians } from '../guardianState.js';
import { ACTIVE_CHAIN, useAccountAddress, useActivity, useNativeBalance } from '../useWalletData.js';
import { CHAINS } from '../chains.js';

// "04 Home" (Desktop: 1:392, Mobile: 1:240). Real account/balance/activity —
// the only mock left is the recipient/sender label on activity rows until
// address-book naming exists.
export function Home() {
  const navigate = useNavigate();
  const { address } = useAccountAddress();
  const { wei, usd, loading: balanceLoading, error: balanceError } = useNativeBalance(address);
  const { transactions, unavailable } = useActivity(address);
  const { guardians } = useGuardians();

  const usdValue = wei !== null && usd !== null ? Number(formatEther(wei)) * usd : null;

  return (
    <AppShell>
      <p className="font-heading mb-6 hidden text-[28px] font-bold text-deep lg:block">Home</p>
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <div className="flex w-full flex-col gap-4 lg:w-[620px]">
          <div className="flex flex-col gap-2 rounded-[22px] bg-deep p-5 lg:gap-2.5 lg:p-7">
            <p className="text-[12px] text-foam">Your money</p>
            <p className="font-heading text-[44px] font-bold text-white sm:text-[56px]">
              {address === null ? (
                <span className="text-[20px] font-normal text-foam">Unlock your wallet to see your balance.</span>
              ) : balanceLoading ? (
                'Loading...'
              ) : balanceError ? (
                <span className="text-[20px] font-normal text-foam">Couldn't load your balance — {balanceError}</span>
              ) : (
                `$${(usdValue ?? 0).toFixed(2)}`
              )}
            </p>
          </div>
          <div className="flex gap-3">
            <ButtonPrimary className="flex-1 sm:flex-none" onClick={() => navigate('/app/send')}>
              Send
            </ButtonPrimary>
            <ButtonSecondary className="flex-1 sm:flex-none" onClick={() => navigate('/app/receive')}>
              Receive
            </ButtonSecondary>
          </div>
          <div className="lg:hidden">
            <StatusPq />
          </div>
          <div className="flex flex-col">
            <button type="button" className="text-left" onClick={() => navigate('/app/assets/usdt')}>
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
        </div>
        <div className="flex flex-1 flex-col gap-4">
          <div className="hidden lg:block">
            <StatusPq />
          </div>
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-foam p-5 lg:p-7">
            <p className="font-heading text-[20px] font-bold text-deep">Recovery</p>
            <p className="text-[15px] text-mute">
              {guardians.length} of 3 guardians ready.{guardians.length < 3 ? ' Add one more.' : ''}
            </p>
            <ButtonSecondary onClick={() => navigate('/app/recovery')}>
              {guardians.length < 3 ? 'Add guardian' : 'View recovery'}
            </ButtonSecondary>
          </div>
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-foam p-5 lg:p-7">
            <p className="font-heading text-[20px] font-bold text-deep">Recent activity</p>
            {unavailable ? (
              <p className="text-[15px] text-mute">Activity history isn't available for this network yet.</p>
            ) : transactions.length === 0 ? (
              <p className="text-[15px] text-mute">No transactions yet.</p>
            ) : (
              transactions.slice(0, 3).map((tx) => (
                <ListRow
                  key={tx.hash}
                  icon="/app-icons/bnb.svg"
                  title={tx.to.toLowerCase() === address?.toLowerCase() ? 'Received' : 'Sent'}
                  sub={`${tx.hash.slice(0, 10)}...`}
                  value={`${Number(formatEther(BigInt(tx.value))).toFixed(4)} BNB`}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
