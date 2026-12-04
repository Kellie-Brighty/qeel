import type { ReactNode } from 'react';

// Shared "Content" card from Figma:
// Desktop: centered 480px white card (rounded-28, p-10) on foam background.
// Mobile (390x844): full-bleed white screen (px-6 pt-12 pb-8).
export function OnboardingCard({ step, children }: { step?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center bg-white px-6 pt-12 pb-8 sm:min-h-[900px] sm:justify-center sm:bg-foam sm:py-8">
      <div className="flex w-full max-w-[480px] flex-1 flex-col items-start gap-4 bg-white sm:flex-none sm:rounded-[28px] sm:p-10">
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
    <p className={`w-full text-[15px] ${danger ? 'text-danger' : 'text-mute'}`}>{children}</p>
  );
}
