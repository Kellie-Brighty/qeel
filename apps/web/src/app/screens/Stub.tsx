import { AppShell } from '../components/AppShell.js';

// Placeholder for sidebar destinations not yet scaffolded (05 Send, 07
// Receive, 29 Activity, 08 Recovery, 32 Settings, and their sub-flows).
export function Stub({ title }: { title: string }) {
  return (
    <AppShell>
      <p className="font-heading text-[28px] font-bold text-deep">{title}</p>
      <p className="mt-2 text-[15px] text-mute">Coming in the next pass.</p>
    </AppShell>
  );
}
