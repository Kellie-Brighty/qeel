import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { InfoCard } from '../components/InfoCard.js';
import { ListRow } from '../components/ListRow.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';
import { Toast } from '../components/Toast.js';
import { useSignedIn } from '../signedInState.js';
import { deriveAccount } from '../onchain.js';
import { ACTIVE_CHAIN } from '../chains.js';

// "32 Settings" (node 4:1478), pulled from Figma. Sample status values until
// the persisted seed vault (packages/core/src/storage.ts) is wired in.
export function Settings() {
  const navigate = useNavigate();
  const { lock, seed } = useSignedIn();
  const [copied, setCopied] = useState(false);

  // Temporary recovery-debug action: copies the PUBLIC expanded pubkey
  // (never the seed) so a deploy tool can derive the right account address
  // without ever re-typing the recovery phrase. Remove once the lost-phrase
  // recovery is done.
  async function copyDeployKey() {
    if (!seed) return;
    const { expandedPubkey } = await deriveAccount(seed, ACTIVE_CHAIN);
    await navigator.clipboard.writeText(expandedPubkey);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  }

  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Settings</p>
        <div className="flex w-full flex-col">
          <button type="button" className="text-left" onClick={() => navigate('/app/settings/security')}>
            <ListRow title="Security" sub="Unlock, passphrase" value="›" />
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/onboarding/backup')}>
            <ListRow title="Backup" sub="24 words" value="Not done" />
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/app/recovery')}>
            <ListRow title="Recovery" sub="Guardians" value="2 of 3" />
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/app/settings/notifications')}>
            <ListRow title="Notifications" sub="Alerts" value="On" />
          </button>
          <ListRow title="Networks" sub="BSC, Elysium" value="›" />
          <ListRow title="Help" sub="Guides" value="›" />
          <button type="button" className="text-left" onClick={copyDeployKey}>
            <ListRow title="Copy deploy key (debug)" sub="Public key only — not secret" value={copied ? 'Copied' : '›'} />
          </button>
        </div>
        <ButtonSecondary
          full
          onClick={() => {
            lock();
            navigate('/onboarding/unlock');
          }}
        >
          Lock wallet
        </ButtonSecondary>
      </div>
    </AppShell>
  );
}

const AUTO_LOCK_OPTIONS = ['1 min', '5 min', '15 min', 'Never'] as const;

// "33 Security" (node 4:1517), pulled from Figma.
export function Security() {
  const navigate = useNavigate();
  const [biometrics, setBiometrics] = useState(true);
  const [autoLockIdx, setAutoLockIdx] = useState(0);
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Security</p>
        <div className="flex w-full flex-col">
          <button type="button" className="text-left" onClick={() => setBiometrics((v) => !v)}>
            <ListRow title="Face or fingerprint" sub="Unlock" value={biometrics ? 'On' : 'Off'} />
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/onboarding/passphrase')}>
            <ListRow title="Passphrase" sub="Backup unlock" value="Change" />
          </button>
          <button
            type="button"
            className="text-left"
            onClick={() => setAutoLockIdx((i) => (i + 1) % AUTO_LOCK_OPTIONS.length)}
          >
            <ListRow title="Auto-lock" sub="After inactivity" value={AUTO_LOCK_OPTIONS[autoLockIdx]} />
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/app/settings/change-key')}>
            <ListRow title="Change wallet key" sub="Both networks" value="›" />
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/app/settings/remove')}>
            <ListRow title="Remove from device" sub="Needs your backup" value="›" />
          </button>
        </div>
      </div>
    </AppShell>
  );
}

// "34 Notifications" (node 4:1553), pulled from Figma.
// TODO: wire POST /alerts/subscribe and /alerts/unsubscribe on Save.
export function Notifications() {
  const [recovery, setRecovery] = useState(true);
  const [received, setReceived] = useState(true);
  const [sent, setSent] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(t);
  }, [saved]);

  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Alerts</p>
        <div className="flex w-full flex-col">
          <button type="button" className="text-left" onClick={() => setRecovery((v) => !v)}>
            <ListRow title="Recovery requests" sub="Strongly advised" value={recovery ? 'On' : 'Off'} />
          </button>
          <button type="button" className="text-left" onClick={() => setReceived((v) => !v)}>
            <ListRow title="Money received" sub="Push" value={received ? 'On' : 'Off'} />
          </button>
          <button type="button" className="text-left" onClick={() => setSent((v) => !v)}>
            <ListRow title="Money sent" sub="Push" value={sent ? 'On' : 'Off'} />
          </button>
        </div>
        <ButtonPrimary full onClick={() => setSaved(true)}>
          Save
        </ButtonPrimary>
      </div>
      {saved ? <Toast title="Saved" sub="Your alerts are updated." dot="#4f6b2f" /> : null}
    </AppShell>
  );
}

// "35 Change key" (node 4:1594), pulled from Figma.
// TODO: trigger key rotation on both chains and re-encrypt the persisted vault.
export function ChangeKey() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Change your wallet key</p>
        <p className="w-full text-[15px] text-mute">Use this if someone may have seen your words.</p>
        <InfoCard tone="chip">
          <p className="w-full text-[15px] text-deep">Both networks are updated. You get new words.</p>
        </InfoCard>
        <ButtonPrimary full onClick={() => navigate('/onboarding/backup')}>
          Continue
        </ButtonPrimary>
        <ButtonSecondary full onClick={() => navigate('/app/settings/security')}>
          Cancel
        </ButtonSecondary>
      </div>
    </AppShell>
  );
}

// "36 Remove wallet" (node 4:1631), pulled from Figma.
export function RemoveWallet() {
  const navigate = useNavigate();
  const { removeWallet } = useSignedIn();
  const [removing, setRemoving] = useState(false);

  async function onRemove() {
    setRemoving(true);
    await removeWallet();
    navigate('/onboarding');
  }

  return (
    <OnboardingCard>
      <CardTitle>Remove from this device?</CardTitle>
      <CardBody danger>Without your words or guardians, your money is gone for good.</CardBody>
      <ButtonPrimary full onClick={() => navigate('/onboarding/backup')}>
        Back up first
      </ButtonPrimary>
      <ButtonSecondary full disabled={removing} onClick={onRemove}>
        {removing ? 'Removing...' : 'Remove anyway'}
      </ButtonSecondary>
    </OnboardingCard>
  );
}
