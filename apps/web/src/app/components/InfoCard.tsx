import type { ReactNode } from 'react';

// Rounded-22 tinted panel used throughout the Figma recovery/review screens.
// pad: 'sm' = p-5 (in-card panels), 'lg' = p-7 (page-level panels).
export function InfoCard({
  tone = 'foam',
  pad = 'sm',
  children,
}: {
  tone?: 'foam' | 'chip';
  pad?: 'sm' | 'lg';
  children: ReactNode;
}) {
  return (
    <div
      className={`flex w-full flex-col rounded-[22px] ${tone === 'chip' ? 'bg-chip' : 'bg-foam'} ${pad === 'lg' ? 'gap-2.5 p-7' : 'gap-2 p-5'}`}
    >
      {children}
    </div>
  );
}

export function InfoHeading({ children }: { children: ReactNode }) {
  return <p className="font-heading w-full text-[20px] font-bold text-deep">{children}</p>;
}
