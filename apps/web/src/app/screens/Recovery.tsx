import { AppShell } from '../components/AppShell.js';

// "08 Recovery" (node 1:532), pulled from Figma. The real on-chain flow
// (guardianState.ts / PQRecovery.sol) works and is tested, but hasn't been
// exercised through the live app on mainnet — gated behind this placeholder
// until it has. Swap this back for the real screen once that's done.
export function Recovery() {
  return (
    <AppShell>
      <p className="font-heading mb-2 text-[28px] font-bold text-deep">If you lose your device</p>
      <p className="w-full max-w-[560px] text-[15px] text-mute">
        Guardian recovery is coming soon. For now, your 24-word backup is the only way to restore your wallet.
      </p>
    </AppShell>
  );
}
