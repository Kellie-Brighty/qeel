import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary } from '../components/Button.js';

// "14 Passphrase" (node 4:1002). Real AES-GCM unlock (packages/core's
// decryptSeed) is wired in once the signed-in vault exists — later phase.
export function Passphrase() {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  return (
    <OnboardingCard>
      <CardTitle>Enter your passphrase</CardTitle>
      <CardBody>This unlocks the key stored on this device.</CardBody>
      <input
        type="password"
        className="w-full rounded-[22px] bg-foam px-5 py-4 text-[15px] text-deep outline-none"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <ButtonPrimary full disabled={!value} onClick={() => navigate('/app')}>
        Unlock
      </ButtonPrimary>
    </OnboardingCard>
  );
}
