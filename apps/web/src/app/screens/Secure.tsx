import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary } from '../components/Button.js';
import { useWallet } from '../walletState.js';

// "02 Secure" (node 4:859). Figma's face/fingerprint framing is the intended
// long-term unlock (WebAuthn PRF) — real cross-browser support for that is
// a separate, larger feature. This collects a passphrase now, which is what
// actually encrypts the seed vault (packages/core/src/storage.ts) today.
export function Secure() {
  const navigate = useNavigate();
  const { setPassphrase } = useWallet();
  const [value, setValue] = useState('');
  const [confirm, setConfirm] = useState('');
  const [touched, setTouched] = useState(false);

  const tooShort = value.length < 10;
  // Catches the weak passphrases that slip past a length check — single
  // repeated char, pure digits, or straight keyboard/alphabet runs. Not
  // exhaustive, just cheap insurance given PBKDF2 (not Argon2id) is what
  // stands between an offline attacker and the seed if the encrypted vault
  // is ever extracted from the device.
  const isWeak = /^(.)\1*$/.test(value) || /^\d+$/.test(value) || /^(?:abc|123|qwerty|password|passphrase)/i.test(value);
  const mismatch = confirm.length > 0 && value !== confirm;
  const canSubmit = !tooShort && !isWeak && value === confirm;

  function onSubmit() {
    setTouched(true);
    if (!canSubmit) return;
    setPassphrase(value);
    navigate('/onboarding/backup');
  }

  return (
    <OnboardingCard step="Step 1 of 3">
      <CardTitle>Lock it with your face or fingerprint</CardTitle>
      <CardBody>Your key is made on this phone and never leaves it unlocked.</CardBody>
      <div className="flex w-full flex-col gap-2 rounded-[22px] bg-foam p-5 text-[15px]">
        <p className="font-semibold text-deep">This device</p>
        <p className="text-mute">
          Face or fingerprint isn't available on every device yet — set a passphrase as the real
          unlock for now.
        </p>
      </div>
      <input
        type="password"
        placeholder="Passphrase (10+ characters)"
        className="w-full rounded-[22px] bg-foam px-5 py-4 text-[15px] text-deep outline-none"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <input
        type="password"
        placeholder="Confirm passphrase"
        className="w-full rounded-[22px] bg-foam px-5 py-4 text-[15px] text-deep outline-none"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />
      {touched && tooShort ? <p className="w-full text-[13px] text-[#a8321f]">At least 10 characters.</p> : null}
      {touched && !tooShort && isWeak ? (
        <p className="w-full text-[13px] text-[#a8321f]">Too easy to guess — avoid repeats, digits-only, or common words.</p>
      ) : null}
      {touched && !tooShort && !isWeak && mismatch ? (
        <p className="w-full text-[13px] text-[#a8321f]">Passphrases don't match.</p>
      ) : null}
      <ButtonPrimary full onClick={onSubmit}>
        Turn on
      </ButtonPrimary>
    </OnboardingCard>
  );
}
