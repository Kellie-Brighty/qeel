import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { ListRow } from '../components/ListRow.js';
import { StatusPq } from '../components/StatusPq.js';

// "04 Home" (Desktop: 1:392, Mobile: 1:240). Balances are sample data —
// apps/api's routes/data.ts (balances/prices) wiring is the next phase.
export function Home() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <p className="font-heading mb-6 hidden text-[28px] font-bold text-deep lg:block">Home</p>
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <div className="flex w-full flex-col gap-4 lg:w-[620px]">
          <div className="flex flex-col gap-2 rounded-[22px] bg-deep p-5 lg:gap-2.5 lg:p-7">
            <p className="text-[12px] text-foam">Your money (sample)</p>
            <p className="font-heading text-[44px] font-bold text-white sm:text-[56px]">$482.80</p>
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
            <ListRow title="BNB" sub="BNB Smart Chain" value="$214.60" />
            <ListRow title="HYPE" sub="Elysium" value="$168.20" />
            <button type="button" className="text-left" onClick={() => navigate('/app/assets/usdt')}>
              <ListRow title="USDT" sub="BNB Smart Chain" value="$100.00" />
            </button>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-4">
          <div className="hidden lg:block">
            <StatusPq />
          </div>
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-foam p-5 lg:p-7">
            <p className="font-heading text-[20px] font-bold text-deep">Recovery</p>
            <p className="text-[15px] text-mute">2 of 3 guardians ready. Add one more.</p>
            <ButtonSecondary onClick={() => navigate('/app/recovery')}>Add guardian</ButtonSecondary>
          </div>
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-foam p-5 lg:p-7">
            <p className="font-heading text-[20px] font-bold text-deep">Recent activity</p>
            <ListRow title="Received" sub="Elysium · sample" value="+$20.00" />
            <ListRow title="Sent" sub="BNB Smart Chain · sample" value="-$15.00" />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
