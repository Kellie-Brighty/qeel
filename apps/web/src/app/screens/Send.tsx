import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary } from '../components/Button.js';
import { ListRow } from '../components/ListRow.js';
import { StatusPq } from '../components/StatusPq.js';
import { SAMPLE_SEND as tx } from '../sendDraft.js';

// "05 Send" (node 1:472), pulled from Figma. Static sample data for now.
function Field({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-2 rounded-[22px] bg-foam p-5 lg:gap-2.5 lg:p-7">
      <p className="text-[12px] text-mute">{label}</p>
      <p className={big ? 'font-heading text-[28px] font-bold text-deep' : 'text-[15px] font-semibold text-deep'}>{value}</p>
    </div>
  );
}

export function Send() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <p className="font-heading mb-6 text-[28px] font-bold text-deep">Send</p>
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <div className="flex w-full flex-col gap-4 lg:w-[520px]">
          <Field label="To" value={`${tx.to} (sample)`} />
          <Field label="Amount" value={`${tx.amount} ${tx.symbol}`} big />
          <Field label="Network" value={tx.chain} />
        </div>
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-chip p-5 lg:p-7">
            <p className="font-heading text-[20px] font-bold text-deep">Check before sending</p>
            <p className="text-[15px] text-deep">You have not paid this address before. Check every character.</p>
            <ListRow title="Network fee" sub="Sample estimate" value={tx.fee} />
            <ListRow title="Total" sub="Amount, fee paid in BNB" value={`${tx.amount} ${tx.symbol}`} />
            <ButtonPrimary onClick={() => navigate('/app/send/review')}>Confirm and sign</ButtonPrimary>
          </div>
          <StatusPq />
        </div>
      </div>
    </AppShell>
  );
}
