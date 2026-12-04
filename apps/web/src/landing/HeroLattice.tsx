import { useEffect, useRef } from 'react';
import { startLatticeAnimation } from './lattice.js';

/** The decorative, non-interactive lattice behind the hero/nav. */
export function HeroLattice() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return startLatticeAnimation(ref.current, false, null);
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  );
}
