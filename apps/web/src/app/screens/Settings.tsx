import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { ConfirmModal } from '../components/ConfirmModal.js';
import { ListRow } from '../components/ListRow.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';
import { useSignedIn } from '../signedInState.js';
import { deriveAccount } from '../onchain.js';
import { ACTIVE_CHAIN } from '../chains.js';

// "32 Settings" (node 4:1478), pulled from Figma. Sample status values until
// the persisted seed vault (packages/core/src/storage.ts) is wired in.
export function Settings() {
  const navigate = useNavigate();
  const { lock, seed } = useSignedIn();
  const [copied, setCopied] = useState(false);
  const [confirmingLock, setConfirmingLock] = useState(false);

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
            <ListRow title="Recovery" sub="Guardians" value="Coming soon" />
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/app/settings/notifications')}>
            <ListRow title="Notifications" sub="Alerts" value="Coming soon" />
          </button>
          <ListRow title="Networks" sub="BNB Smart Chain" value="›" />
          <ListRow title="Help" sub="Guides" value="›" />
          <button type="button" className="text-left" onClick={copyDeployKey}>
            <ListRow title="Copy deploy key (debug)" sub="Public key only — not secret" value={copied ? 'Copied' : '›'} />
          </button>
        </div>
        <ButtonSecondary full onClick={() => setConfirmingLock(true)}>
          Lock wallet
        </ButtonSecondary>
      </div>
      {confirmingLock ? (
        <ConfirmModal
          title="Lock wallet?"
          body="You'll need your passphrase to unlock again."
          confirmLabel="Lock wallet"
          onConfirm={() => {
            lock();
            navigate('/onboarding/unlock');
          }}
          onCancel={() => setConfirmingLock(false)}
        />
      ) : null}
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
            <ListRow title="Change wallet key" sub="Key rotation" value="Coming soon" />
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/app/settings/remove')}>
            <ListRow title="Remove from device" sub="Needs your backup" value="›" />
          </button>
        </div>
      </div>
    </AppShell>
  );
}

// "34 Notifications" (node 4:1553). Not wired to a real alert sender yet
// (apps/api's watcher only logs server-side) — gated rather than shipping
// toggles that look saved but do nothing.
export function Notifications() {
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Coming soon</p>
        <p className="w-full text-[15px] text-mute">Alerts aren't live yet.</p>
      </div>
    </AppShell>
  );
}

// "35 Change key" (node 4:1594). Key rotation isn't implemented yet — gated
// rather than a "Continue" that doesn't actually rotate anything.
export function ChangeKey() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Coming soon</p>
        <p className="w-full text-[15px] text-mute">Changing your wallet key isn't live yet.</p>
        <ButtonSecondary full onClick={() => navigate('/app/settings/security')}>
          Back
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
