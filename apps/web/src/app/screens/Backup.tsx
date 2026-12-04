import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { useWallet } from '../walletState.js';

// "03 Backup" (node 4:869). Generates the real 24-word phrase via
// @qeel/core's generateRecoveryPhrase, masked until "Show words".
export function Backup() {
  const navigate = useNavigate();
  const { phrase, startBackup } = useWallet();

  useEffect(() => {
    startBackup();
  }, [startBackup]);

  const words = phrase?.split(' ') ?? Array.from({ length: 24 }, () => '');

  return (
    <OnboardingCard step="Step 2 of 3">
      <CardTitle>Write down your 24 words</CardTitle>
      <CardBody danger>Anyone with these words can take your money. Never share them.</CardBody>
      <div className="grid w-full grid-cols-3 gap-2">
        {words.map((_, i) => (
          <div key={i} className="rounded-[10px] bg-foam px-3 py-2.5 text-center text-[12px] text-deep">
            {i + 1} &nbsp;••••••
          </div>
        ))}
      </div>
      <ButtonPrimary full disabled={!phrase} onClick={() => navigate('/onboarding/show-words')}>
        Show words
      </ButtonPrimary>
      <ButtonSecondary full onClick={() => navigate('/onboarding/all-set')}>
        Do this later
      </ButtonSecondary>
    </OnboardingCard>
  );
}
