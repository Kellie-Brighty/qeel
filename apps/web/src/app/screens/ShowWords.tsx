import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { Toast } from '../components/Toast.js';
import { useWallet } from '../walletState.js';

// "09 Show words" (node 4:927) — the actual 24 words, revealed.
export function ShowWords() {
  const navigate = useNavigate();
  const { phrase } = useWallet();
  const [copied, setCopied] = useState(false);
  const words = phrase?.split(' ') ?? [];

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 3000);
    return () => clearTimeout(t);
  }, [copied]);

  const copyAll = async () => {
    if (!phrase) return;
    try {
      await navigator.clipboard.writeText(phrase);
    } catch {
      /* clipboard unavailable */
    }
    setCopied(true);
  };

  return (
    <>
      <OnboardingCard step="Step 2 of 3">
        <CardTitle>Your 24 words</CardTitle>
        <CardBody>Write these down in order. You will confirm them next.</CardBody>
        <div className="grid w-full grid-cols-3 gap-2">
          {words.map((word, i) => (
            <div key={word + i} className="rounded-[10px] bg-foam px-3 py-2.5 text-center text-[12px] text-deep">
              {i + 1} &nbsp;{word}
            </div>
          ))}
        </div>
        <ButtonPrimary full onClick={() => navigate('/onboarding/confirm-words')}>
          I wrote them down
        </ButtonPrimary>
        <ButtonSecondary full disabled={!phrase} onClick={copyAll}>
          {copied ? 'Copied all 24 words' : 'Copy all 24 words'}
        </ButtonSecondary>
      </OnboardingCard>
      {copied ? <Toast title="Words copied" sub="Store them somewhere safe and clear your clipboard." dot="#4f6b2f" /> : null}
    </>
  );
}
