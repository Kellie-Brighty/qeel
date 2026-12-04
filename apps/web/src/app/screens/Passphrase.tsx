import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary } from '../components/Button.js';
import { useSignedIn } from '../signedInState.js';

// "14 Passphrase" (node 4:1002). Real AES-GCM unlock via the passphrase
// set in onboarding's Secure step.
export function Passphrase() {
  const navigate = useNavigate();
  const { unlockWithPassphrase } = useSignedIn();
  const [value, setValue] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(false);

  async function onUnlock() {
    setChecking(true);
    setError(false);
    const ok = await unlockWithPassphrase(value);
    setChecking(false);
    if (ok) {
      navigate('/app');
    } else {
      setError(true);
    }
  }

  return (
    <OnboardingCard>
      <CardTitle>Enter your passphrase</CardTitle>
      <CardBody>This unlocks the key stored on this device.</CardBody>
      <input
        type="password"
        className="w-full rounded-[22px] bg-foam px-5 py-4 text-[15px] text-deep outline-none"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError(false);
        }}
      />
      {error ? (
        <p className="w-full text-[13px] text-[#a8321f]">
          That didn't work — wrong passphrase, or no wallet saved on this device yet.
        </p>
      ) : null}
      <ButtonPrimary full disabled={!value || checking} onClick={onUnlock}>
        {checking ? 'Checking...' : 'Unlock'}
      </ButtonPrimary>
    </OnboardingCard>
  );
}
