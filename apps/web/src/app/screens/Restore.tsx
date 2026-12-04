import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { InfoCard, InfoHeading } from '../components/InfoCard.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';
import { isValidRecoveryPhrase } from '@qeel/core/keys';

// "15 Restore choose" (node 4:1011), pulled from Figma.
export function RestoreChoose() {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>Get your wallet back</CardTitle>
      <button type="button" className="w-full text-left" onClick={() => navigate('/restore/words')}>
        <InfoCard>
          <InfoHeading>I have my 24 words</InfoHeading>
          <p className="w-full text-[15px] text-mute">Fastest. Works right away.</p>
        </InfoCard>
      </button>
      <button type="button" className="w-full text-left" onClick={() => navigate('/restore/guardians')}>
        <InfoCard>
          <InfoHeading>Ask my guardians</InfoHeading>
          <p className="w-full text-[15px] text-mute">Takes at least 48 hours.</p>
        </InfoCard>
      </button>
      <ButtonSecondary full onClick={() => navigate('/onboarding')}>Back</ButtonSecondary>
    </OnboardingCard>
  );
}

// "16 Restore words" (node 4:1022), pulled from Figma. Validates the phrase
// with @qeel/core; TODO: derive the key and persist the vault on success.
export function RestoreWords() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const restore = () => {
    const phrase = text.trim().toLowerCase().split(/\s+/).join(' ');
    if (!isValidRecoveryPhrase(phrase)) {
      setError('Those words don’t look right. Check them and try again.');
      return;
    }
    navigate('/app');
  };
  return (
    <OnboardingCard>
      <CardTitle>Enter your 24 words</CardTitle>
      <InfoCard>
        <label className="flex flex-col gap-2 text-[15px] text-mute">
          Type or paste, separated by spaces
          <textarea
            rows={5}
            className="w-full resize-none bg-transparent text-[15px] text-deep outline-none"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError('');
            }}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </label>
      </InfoCard>
      <CardBody danger>{error || 'Never share these with anyone, including us.'}</CardBody>
      <ButtonPrimary full onClick={restore}>Restore</ButtonPrimary>
    </OnboardingCard>
  );
}
