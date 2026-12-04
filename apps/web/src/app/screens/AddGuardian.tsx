import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary } from '../components/Button.js';
import { InfoCard } from '../components/InfoCard.js';

const input = 'w-full bg-transparent text-[15px] text-mute outline-none placeholder:text-mute';

// "21 Add guardian" (node 4:1083), pulled from Figma. TODO: submit on-chain
// (add-guardian tx, 48h delay) once signing is wired.
export function AddGuardian() {
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [name, setName] = useState('');
  const valid = /^0x[0-9a-fA-F]{40}$/.test(address.trim());
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Add a guardian</p>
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
          <p className="w-full text-[15px] text-deep">Changes start after 48 hours.</p>
        </InfoCard>
        <ButtonPrimary full disabled={!valid} className="disabled:opacity-50" onClick={() => navigate('/app/recovery')}>
          Add
        </ButtonPrimary>
      </div>
    </AppShell>
  );
}
