import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary } from '../components/Button.js';
import { StatusPq } from '../components/StatusPq.js';
import { useSend } from '../sendState.js';
import { ACTIVE_CHAIN } from '../useWalletData.js';
import { CHAINS } from '../chains.js';

// "05 Send" (node 1:472), pulled from Figma. Real recipient/amount input —
// the fee is only known once the bundler estimates it at confirm time, so
// it isn't shown here (an honest "not yet known" beats a fake number).
export function Send() {
  const navigate = useNavigate();
  const { draft, setDraft } = useSend();
  const validAddress = /^0x[0-9a-fA-F]{40}$/.test(draft.to.trim());
  const validAmount = /^\d*\.?\d+$/.test(draft.amountBnb) && Number(draft.amountBnb) > 0;

  return (
    <AppShell>
      <p className="font-heading mb-6 text-[28px] font-bold text-deep">Send</p>
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <div className="flex w-full flex-col gap-4 lg:w-[520px]">
          <div className="flex w-full flex-col gap-2 rounded-[22px] bg-foam p-5 lg:gap-2.5 lg:p-7">
            <p className="text-[12px] text-mute">To</p>
            <input
              className="w-full bg-transparent text-[15px] font-semibold text-deep outline-none placeholder:text-mute placeholder:font-normal"
              placeholder="0x..."
              value={draft.to}
              onChange={(e) => setDraft({ ...draft, to: e.target.value })}
            />
          </div>
          <div className="flex w-full flex-col gap-2 rounded-[22px] bg-foam p-5 lg:gap-2.5 lg:p-7">
            <p className="text-[12px] text-mute">Amount</p>
            <input
              className="font-heading w-full bg-transparent text-[28px] font-bold text-deep outline-none placeholder:text-mute"
              placeholder="0.00"
              inputMode="decimal"
              value={draft.amountBnb}
              onChange={(e) => setDraft({ ...draft, amountBnb: e.target.value })}
            />
          </div>
          <div className="flex w-full flex-col gap-2 rounded-[22px] bg-foam p-5 lg:gap-2.5 lg:p-7">
            <p className="text-[12px] text-mute">Network</p>
            <p className="text-[15px] font-semibold text-deep">{CHAINS[ACTIVE_CHAIN].displayName}</p>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-chip p-5 lg:p-7">
            <p className="font-heading text-[20px] font-bold text-deep">Check before sending</p>
            <p className="text-[15px] text-deep">
              Network fee is estimated on the next screen, right before you sign.
            </p>
            <ButtonPrimary disabled={!validAddress || !validAmount} onClick={() => navigate('/app/send/review')}>
              Continue
            </ButtonPrimary>
          </div>
          <StatusPq />
        </div>
      </div>
    </AppShell>
  );
}
