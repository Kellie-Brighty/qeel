import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary } from '../components/Button.js';

// "02 Secure" (node 4:859). WebAuthn/biometric wiring is a later phase —
// this records the user's choice and moves on.
export function Secure() {
  const navigate = useNavigate();
  return (
    <OnboardingCard step="Step 1 of 3">
      <CardTitle>Lock it with your face or fingerprint</CardTitle>
      <CardBody>Your key is made on this phone and never leaves it unlocked.</CardBody>
      <div className="flex w-full flex-col gap-2 rounded-[22px] bg-foam p-5 text-[15px]">
        <p className="font-semibold text-deep">This device</p>
        <p className="text-mute">Face or fingerprint unlocks your key.</p>
      </div>
      <ButtonPrimary full onClick={() => navigate('/onboarding/backup')}>
        Turn on
      </ButtonPrimary>
    </OnboardingCard>
  );
}
