import { useNavigate } from 'react-router-dom';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';
import { ListRow } from '../components/ListRow.js';
import { StatusPq } from '../components/StatusPq.js';
import { SAMPLE_SEND as tx } from '../sendDraft.js';

// "06 Review and sign" (node 4:1207), pulled from Figma.
export function SendReview() {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>Check before sending</CardTitle>
      <div className="flex w-full flex-col gap-2 rounded-[22px] bg-foam p-5">
        <p className="text-[12px] text-mute">You send</p>
        <p className="font-heading text-[40px] font-bold text-deep sm:text-[56px]">{tx.amount} {tx.symbol}</p>
      </div>
      <div className="flex w-full flex-col">
        <ListRow title="To" sub={`${tx.to} · new address`} value="" />
        <ListRow title="Network" sub={tx.chain} value="" />
        <ListRow title="Network fee" sub="Sample estimate" value={tx.fee} />
      </div>
      <div className="flex w-full flex-col rounded-[22px] bg-chip p-5">
        <CardBody>You have not paid this address before. Check every character.</CardBody>
      </div>
      <StatusPq full />
      <ButtonPrimary full onClick={() => navigate('/app/send/sending')}>Confirm with fingerprint</ButtonPrimary>
      <ButtonSecondary full onClick={() => navigate('/app/send')}>Cancel</ButtonSecondary>
    </OnboardingCard>
  );
}
