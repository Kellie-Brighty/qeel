import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary } from '../components/Button.js';
import { useWallet } from '../walletState.js';

// "09 Show words" (node 4:927) — the actual 24 words, revealed.
export function ShowWords() {
  const navigate = useNavigate();
  const { phrase } = useWallet();
  const words = phrase?.split(' ') ?? [];

  return (
    <OnboardingCard step="Step 2 of 3">
      <CardTitle>Your 24 words</CardTitle>
      <CardBody>Write these down in order. You will confirm them next.</CardBody>
      <div className="flex w-full flex-wrap gap-2">
        {words.map((word, i) => (
          <div key={word + i} className="w-[108px] rounded-[10px] bg-foam py-2.5 pl-3 text-[12px] text-deep">
            {i + 1} &nbsp;{word}
          </div>
        ))}
      </div>
      <ButtonPrimary full onClick={() => navigate('/onboarding/confirm-words')}>
        I wrote them down
      </ButtonPrimary>
    </OnboardingCard>
  );
}
