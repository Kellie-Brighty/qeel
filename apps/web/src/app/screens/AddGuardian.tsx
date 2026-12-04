import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary } from '../components/Button.js';
import { InfoCard } from '../components/InfoCard.js';
import { useGuardians } from '../guardianState.js';
import { useSignedIn } from '../signedInState.js';
import { ACTIVE_CHAIN } from '../useWalletData.js';

const input = 'w-full bg-transparent text-[15px] text-mute outline-none placeholder:text-mute';

// "21 Add guardian" (node 4:1083), pulled from Figma. Submits
// proposeGuardianChange on-chain (real, PQRecovery.sol) once all 3
// guardian slots are filled — the contract sets the whole address[3]
// atomically, there's no single-guardian on-chain call.
export function AddGuardian() {
  const navigate = useNavigate();
  const { guardians, addGuardian, status, error } = useGuardians();
  const { seed } = useSignedIn();
  const [address, setAddress] = useState('');
  const [name, setName] = useState('');
  const valid = /^0x[0-9a-fA-F]{40}$/.test(address.trim());
  const submitting = status === 'submitting';

  async function onAdd() {
    if (!valid || !seed) return;
    await addGuardian({ address: address.trim() as `0x${string}`, name: name.trim() || 'Guardian' }, seed, ACTIVE_CHAIN);
    navigate('/app/recovery');
  }

  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Add a guardian</p>
        <p className="w-full text-[13px] text-mute">
          Guardian {guardians.length + 1} of 3 — guardians must be a deployed contract address
          (another Qeel wallet), not a plain account.
        </p>
        <InfoCard>
          <label className="flex flex-col gap-2 text-[12px] text-mute">
            Their Qeel address
            <input className={input} placeholder="Paste or scan" value={address} onChange={(e) => setAddress(e.target.value)} />
          </label>
        </InfoCard>
        <InfoCard>
          <label className="flex flex-col gap-2 text-[12px] text-mute">
            Name
            <input className={input} placeholder="e.g. Sister" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        </InfoCard>
        <InfoCard tone="chip">
          <p className="w-full text-[15px] text-deep">
            {guardians.length < 2
              ? 'Changes start after 48 hours, once all 3 guardians are added.'
              : 'This is the 3rd guardian — adding it submits the real on-chain change now.'}
          </p>
        </InfoCard>
        {error ? <p className="w-full text-[13px] text-[#a8321f]">{error}</p> : null}
        <ButtonPrimary full disabled={!valid || submitting} className="disabled:opacity-50" onClick={onAdd}>
          {submitting ? 'Submitting on-chain...' : 'Add'}
        </ButtonPrimary>
      </div>
    </AppShell>
  );
}
