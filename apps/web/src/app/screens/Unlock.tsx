import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';

// "13 Unlock" (node 4:984). Biometric gate wiring is a later phase.
export function Unlock() {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>Unlock Qeel</CardTitle>
      <CardBody>Use your face or fingerprint.</CardBody>
      <ButtonPrimary full onClick={() => navigate('/app')}>
        Unlock
      </ButtonPrimary>
      <ButtonSecondary full onClick={() => navigate('/onboarding/passphrase')}>
        Use passphrase instead
      </ButtonSecondary>
    </OnboardingCard>
  );
}
