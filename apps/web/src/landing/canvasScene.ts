/**
 * Shared canvas scene loop for the small illustrations (qubit, weave, rings,
 * sigil, orbit, sea) — ported from the design source's `scene()` method.
 * Separate from lattice.ts's own loop since these illustrations don't need
 * the hex-grid machinery, just rAF + visibility pause + reduced-motion +
 * mouse position.
 */
export interface SceneMouse {
  x: number;
  y: number;
}

export type SceneDrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, m: SceneMouse) => void;

export function startScene(canvas: HTMLCanvasElement, draw: SceneDrawFn): () => void {
  const ctx = canvas.getContext('2d')!;
  const stillMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  let seen = false;
  let m: SceneMouse = { x: -999, y: -999 };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    m = { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  window.addEventListener('pointermove', onMove);

  const io = new IntersectionObserver((entries) => {
    seen = entries[0].isIntersecting;
  });
  io.observe(canvas);

  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (!seen) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
    if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.lineCap = 'round';
    draw(ctx, w, h, stillMotion ? 5200 : t, m);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    window.removeEventListener('pointermove', onMove);
  };
}

export function dot(x: CanvasRenderingContext2D, px: number, py: number, r: number, c: string, glow = 0): void {
  x.fillStyle = c;
  x.shadowColor = c;
  x.shadowBlur = glow;
  x.beginPath();
  x.arc(px, py, Math.max(0, r), 0, 6.2832);
  x.fill();
  x.shadowBlur = 0;
}
