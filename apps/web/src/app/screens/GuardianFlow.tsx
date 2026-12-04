import { useNavigate } from 'react-router-dom';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { InfoCard, InfoHeading } from '../components/InfoCard.js';
import { ListRow } from '../components/ListRow.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';
import { Toast } from '../components/Toast.js';

// Guardian-recovery screens 17-20, pulled from Figma. All values are sample
// data; real flow needs on-chain proposeRecovery/approveRecovery wiring.

// "17 Guardian request" (node 4:1031)
export function GuardianRequest() {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>Send this to 2 guardians</CardTitle>
      <CardBody>They approve from their own Qeel.</CardBody>
      <div className="h-[220px] w-full rounded-[22px] bg-foam" />
      <InfoCard tone="chip">
        <InfoHeading>Code HF-4821 (sample)</InfoHeading>
        <p className="w-full text-[15px] text-deep">Check it matches on their screen.</p>
      </InfoCard>
      <ButtonPrimary full onClick={() => navigate('/restore/waiting')}>Share link</ButtonPrimary>
    </OnboardingCard>
  );
}

// "18 Recovery waiting" (node 4:1041)
export function RecoveryWaiting() {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>Waiting to restore</CardTitle>
      <div className="flex w-full flex-col">
        <ListRow title="Guardian 1" sub="Approved" value="Done" />
        <ListRow title="Guardian 2" sub="Approved" value="Done" />
        <ListRow title="Guardian 3" sub="Not needed" value="" />
      </div>
      <InfoCard>
        <p className="w-full text-[12px] text-mute">Time left</p>
        <p className="font-heading w-full text-[40px] font-bold text-deep sm:text-[56px]">47h 12m</p>
        <p className="w-full text-[12px] text-mute">Sample</p>
      </InfoCard>
      <ButtonSecondary full onClick={() => navigate('/onboarding')}>Close</ButtonSecondary>
    </OnboardingCard>
  );
}

// "19 Approve for a friend" (node 4:1054)
export function ApproveForFriend() {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>Someone needs your help</CardTitle>
      <InfoCard tone="chip">
        <InfoHeading>Code HF-4821 (sample)</InfoHeading>
        <p className="w-full text-[15px] text-deep">Call them first. Only approve if you hear it from them.</p>
      </InfoCard>
      <div className="flex w-full flex-col">
        <ListRow title="Wallet" sub="0x91B0…7cD2 (sample)" value="" />
      </div>
      <ButtonPrimary full onClick={() => navigate('/app/recovery')}>Approve with fingerprint</ButtonPrimary>
      <ButtonSecondary full onClick={() => navigate('/app')}>Decline</ButtonSecondary>
    </OnboardingCard>
  );
}

// "20 Recovery alert" (node 4:1066)
export function RecoveryAlert() {
  const navigate = useNavigate();
  return (
    <>
      <OnboardingCard>
        <CardTitle>Is this you?</CardTitle>
        <CardBody danger>Someone asked to take over this wallet.</CardBody>
        <InfoCard>
          <p className="w-full text-[12px] text-mute">Takes effect in</p>
          <p className="font-heading w-full text-[40px] font-bold text-deep sm:text-[56px]">47h 58m</p>
          <p className="w-full text-[12px] text-mute">Sample</p>
        </InfoCard>
        <ButtonPrimary full onClick={() => navigate('/app')}>Cancel recovery</ButtonPrimary>
        <ButtonSecondary full onClick={() => navigate('/app')}>It was me</ButtonSecondary>
      </OnboardingCard>
      <Toast title="Recovery requested" sub="Cancel it if this was not you." dot="#a8321f" />
    </>
  );
}
