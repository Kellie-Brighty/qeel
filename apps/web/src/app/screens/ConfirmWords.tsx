import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary } from '../components/Button.js';
import { useWallet } from '../walletState.js';

// "10 Confirm words" (node 4:937) — real validation via isValidRecoveryPhrase.
export function ConfirmWords() {
  const navigate = useNavigate();
  const { confirmWords } = useWallet();
  const [attempt, setAttempt] = useState('');
  const [error, setError] = useState(false);

  function onConfirm() {
    if (confirmWords(attempt)) {
      navigate('/onboarding/add-guardians');
    } else {
      setError(true);
    }
  }

  return (
    <OnboardingCard step="Step 2 of 3">
      <CardTitle>Confirm your words</CardTitle>
      <CardBody>Type all 24 words, separated by spaces, in order.</CardBody>
      <textarea
        className="h-32 w-full resize-none rounded-[22px] bg-foam p-4 text-[15px] text-deep outline-none"
        value={attempt}
        onChange={(e) => {
          setAttempt(e.target.value);
          setError(false);
        }}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />
      {error ? <p className="w-full text-[13px] text-[#a8321f]">That doesn't match. Try again.</p> : null}
      <ButtonPrimary full onClick={onConfirm}>
        Confirm
      </ButtonPrimary>
    </OnboardingCard>
  );
}
