import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonSecondary } from '../components/Button.js';

// "21 Add guardian" (node 4:1083). The real on-chain submission
// (guardianState.ts) works and is tested, but guardian recovery as a whole
// is gated behind "coming soon" (see Recovery.tsx) until it's been
// exercised through the live app on mainnet.
export function AddGuardian() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Coming soon</p>
        <p className="w-full text-[15px] text-mute">Guardian recovery isn't live yet.</p>
        <ButtonSecondary onClick={() => navigate('/app/recovery')}>Back</ButtonSecondary>
      </div>
    </AppShell>
  );
}
