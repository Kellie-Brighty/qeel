import { useNavigate } from 'react-router-dom';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';
import { ListRow } from '../components/ListRow.js';
import { StatusPq } from '../components/StatusPq.js';
import { useSend } from '../sendState.js';
import { ACTIVE_CHAIN } from '../useWalletData.js';
import { CHAINS } from '../chains.js';

// "06 Review and sign" (node 4:1207), pulled from Figma. Real draft —
// confirming navigates to Sending, which does the actual signing/submit.
export function SendReview() {
  const navigate = useNavigate();
  const { draft } = useSend();

  return (
    <OnboardingCard>
      <CardTitle>Check before sending</CardTitle>
      <div className="flex w-full flex-col gap-2 rounded-[22px] bg-foam p-5">
        <p className="text-[12px] text-mute">You send</p>
        <p className="font-heading text-[40px] font-bold text-deep sm:text-[56px]">{draft.amountBnb} BNB</p>
      </div>
      <div className="flex w-full flex-col">
        <ListRow title="To" sub={draft.to} value="" />
        <ListRow title="Network" sub={CHAINS[ACTIVE_CHAIN].displayName} value="" />
        <ListRow title="Network fee" sub="Estimated when you confirm" value="" />
      </div>
      <div className="flex w-full flex-col rounded-[22px] bg-chip p-5">
        <CardBody>You have not paid this address before. Check every character.</CardBody>
      </div>
      <StatusPq full />
      <ButtonPrimary full onClick={() => navigate('/app/send/sending')}>Confirm and sign</ButtonPrimary>
      <ButtonSecondary full onClick={() => navigate('/app/send')}>Cancel</ButtonSecondary>
    </OnboardingCard>
  );
}
