import { useEffect, useRef, useState } from 'react';
import { type LatticeController, startLatticeAnimation } from './lattice.js';

/**
 * "Don't tap. Seal." — the hold-to-seal demo. Signs nothing, says so (per
 * QEEL_MOTION.md's landing-page rule). Holding fills the ring over ~1.2s
 * (matches the in-app "Hold" moment's timing); releasing drains it over
 * ~0.3s; completing shows "Sealed" and the button becomes a reset.
 *
 * Pixel values from Figma: mobile 17:3073, desktop 17:1346. Figma's card
 * shows a static illustration (Art + Seal ring SVGs) for the "Lattice art"
 * area — kept as a real animated canvas here instead, since that's the
 * actual interactive behavior QEEL_MOTION.md specifies; the static image
 * can't show the hold/release motion at all.
 */
export function SealDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<LatticeController>({ hold: false, done: false, p: 0 });
  const [sealed, setSealed] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    return startLatticeAnimation(canvasRef.current, true, controllerRef.current, setSealed);
  }, []);

  const start = () => {
    const c = controllerRef.current;
    if (c.done) {
      c.done = false;
      c.p = 0;
      setSealed(false);
      return;
    }
    c.hold = true;
  };
  const stop = () => {
    controllerRef.current.hold = false;
  };

  return (
    <section
      id="seal"
      className="flex flex-col items-center gap-5 px-6 py-16 text-center lg:px-[120px] lg:py-16"
    >
      <h2 className="font-heading text-[32px] leading-[1.06] text-text lg:text-[56px]">
        Don&rsquo;t tap. Seal.
      </h2>
      <p className="text-[18px] leading-[1.5] text-muted">
        Hold the button and watch the lattice close around your payment. This
        is a demo: nothing is sent.
      </p>
      <div className="flex w-[342px] flex-col items-center gap-4 rounded-[32px] border border-biolume/25 bg-text/[.04] p-5 lg:w-[600px]">
        <canvas ref={canvasRef} aria-hidden="true" className="h-[340px] w-full lg:h-[420px]" />
        <p aria-live="polite" className="text-[22px] font-semibold leading-[1.5] text-text">
          {sealed ? 'Sealed' : 'Send 25.00 USDT'}
        </p>
        <button
          type="button"
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              start();
            }
          }}
          onKeyUp={stop}
          className="touch-none select-none rounded-full border-0 bg-buoy px-[34px] py-[18px] text-[17px] font-semibold text-deep"
        >
          {sealed ? 'Seal again' : 'Hold to seal'}
        </button>
      </div>
    </section>
  );
}
