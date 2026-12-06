import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonSecondary } from '../components/Button.js';

// "13 Unlock" (node 4:984). Face/fingerprint (WebAuthn PRF) isn't wired up
// yet — cross-browser support is a separate feature. Passphrase (real,
// AES-GCM) is the only working unlock path today, so that's what's offered;
// no fake "Unlock" button that skips authentication.
export function Unlock() {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>Welcome back</CardTitle>
      <CardBody>Face or fingerprint unlock isn't available on this device yet.</CardBody>
      <ButtonSecondary full onClick={() => navigate('/onboarding/passphrase')}>
        Use passphrase
      </ButtonSecondary>
    </OnboardingCard>
  );
}
