import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary } from '../components/Button.js';
import { useWallet } from '../walletState.js';
import { useSignedIn } from '../signedInState.js';

// "12 All set" (node 4:966). Derives the real ML-DSA seed from the
// confirmed recovery phrase, encrypts it with the passphrase from Secure,
// and persists it (IndexedDB) before handing off to the signed-in app.
export function AllSet() {
  const navigate = useNavigate();
  const { phrase, passphrase } = useWallet();
  const { persistNewWallet } = useSignedIn();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onContinue() {
    if (!phrase || !passphrase) {
      // Shouldn't happen via the normal flow (Secure sets passphrase,
      // Backup/ConfirmWords set phrase) — surfaced rather than silently
      // sending someone to an unlocked-but-not-really app.
      setError('Missing wallet setup — go back and start over.');
      return;
    }
    setSaving(true);
    try {
      await persistNewWallet(phrase, passphrase);
      navigate('/app');
    } catch {
      setError('Could not save your wallet on this device. Try again.');
      setSaving(false);
    }
  }

  return (
    <OnboardingCard>
      <CardTitle>All set.</CardTitle>
      <CardBody>Your wallet is ready on BNB Smart Chain and Elysium.</CardBody>
      {error ? <p className="w-full text-[13px] text-[#a8321f]">{error}</p> : null}
      <ButtonPrimary full disabled={saving} onClick={onContinue}>
        {saving ? 'Saving...' : 'Go to my wallet'}
      </ButtonPrimary>
    </OnboardingCard>
  );
}
