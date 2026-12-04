import type { ReactNode } from 'react';

// Shared "Content" card from Figma (02 Secure, 03 Backup, 09-14): white
// card, 480px, rounded-28, p-40 — same frame reused by every onboarding step.
export function OnboardingCard({ step, children }: { step?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[900px] items-center justify-center bg-foam px-6">
      <div className="flex w-full max-w-[480px] flex-col items-start gap-4 rounded-[28px] bg-white p-10">
        {step ? <p className="w-full text-[12px] text-mute">{step}</p> : null}
        {children}
      </div>
    </div>
  );
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <p className="font-heading w-full text-[28px] font-bold text-deep">{children}</p>;
}

export function CardBody({ children, danger }: { children: ReactNode; danger?: boolean }) {
  return (
    <p className={`w-full text-[15px] ${danger ? 'text-[#a8321f]' : 'text-mute'}`}>{children}</p>
  );
}
