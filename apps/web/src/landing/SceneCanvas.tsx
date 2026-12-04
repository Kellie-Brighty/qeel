import { useEffect, useRef } from 'react';
import { startScene, type SceneDrawFn } from './canvasScene.js';

/** Thin wrapper around startScene() for use as a React component. `draw`
 * must be a stable module-level function (qubit, weave, etc.) — it's
 * captured once on mount, not re-subscribed on every render.
 *
 * Purely decorative canvases (the default) are aria-hidden; the two that
 * actually convey information (qubit, orbit) pass `ariaLabel` instead, per
 * the design source. */
export function SceneCanvas({
  draw,
  className,
  ariaLabel,
}: {
  draw: SceneDrawFn;
  className?: string;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return startScene(ref.current, draw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ariaLabel ? (
    <canvas ref={ref} role="img" aria-label={ariaLabel} className={className} />
  ) : (
    <canvas ref={ref} aria-hidden="true" className={className} />
  );
}
