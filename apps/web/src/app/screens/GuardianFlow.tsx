import { useNavigate } from 'react-router-dom';
import { ButtonSecondary } from '../components/Button.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';

// Guardian-recovery (screens 17-20, pulled from Figma) needs real on-chain
// proposeRecovery/approveRecovery wiring — not built yet. Gated behind this
// placeholder rather than shipping sample data as if it were live.
function GuardianComingSoon({ back }: { back: string }) {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>Coming soon</CardTitle>
      <CardBody>Guardian recovery isn't live yet. Your 24-word backup is the only way to restore your wallet for now.</CardBody>
      <ButtonSecondary full onClick={() => navigate(back)}>Back</ButtonSecondary>
    </OnboardingCard>
  );
}

export function GuardianRequest() {
  return <GuardianComingSoon back="/app/recovery" />;
}

export function RecoveryWaiting() {
  return <GuardianComingSoon back="/onboarding" />;
}

export function ApproveForFriend() {
  return <GuardianComingSoon back="/app" />;
}

export function RecoveryAlert() {
  return <GuardianComingSoon back="/app" />;
}
