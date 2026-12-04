/**
 * The hexagonal lattice canvas animation, ported from the exact design
 * source (Claude artifact PHijJB4ap2WKQ1LmdxoSUn, project/Main.dc.html) —
 * same math, same constants, same behavior: triangular lattice, radial
 * light spread, mouse repulsion, swirl arms, a fill-ring when `seal` is
 * true. Framework-agnostic so the hero (decorative) and the seal demo
 * (interactive) can share one implementation.
 */
export interface LatticeController {
  hold: boolean;
  done: boolean;
  p: number; // 0..1 fill progress, only meaningful when seal === true
}

export function startLatticeAnimation(
  canvas: HTMLCanvasElement,
  seal: boolean,
  controller: LatticeController | null,
  onSealedChange?: (done: boolean) => void,
): () => void {
  const ctx = canvas.getContext('2d')!;
  const stillMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  let seen = true;
  let mouseX = -999;
  let mouseY = -999;
  let last = 0;

  const onPointerMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mouseX = e.clientX - r.left;
    mouseY = e.clientY - r.top;
  };
  window.addEventListener('pointermove', onPointerMove);

  const io = new IntersectionObserver((entries) => {
    seen = entries[0].isIntersecting;
  });
  io.observe(canvas);

  const draw = (t: number) => {
    raf = requestAnimationFrame(draw);
    const dt = Math.min(50, t - last || 16);
    last = t;
    if (!seen) return;

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
    if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = seal ? h / 2 : 260;
    const T = stillMotion ? 0 : t;

    if (seal && controller) {
      if (controller.hold && !controller.done) {
        controller.p = Math.min(1, controller.p + dt / 1200);
        if (controller.p === 1) {
          controller.done = true;
          onSealedChange?.(true);
        }
      } else if (!controller.done) {
        controller.p = Math.max(0, controller.p - dt / 300);
      }
    }
    const p = controller?.p ?? 0;

    const max = Math.max(w, h) * 0.62;
    const lit = seal ? p * max * 1.1 : stillMotion ? 150 : 110 + Math.sin(T / 1400) * 50;
    const wave = stillMotion ? -999 : (T / 7) % (max * 1.6);

    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, max * 0.7);
    g.addColorStop(0, `rgba(31,122,110,${seal ? 0.25 + p * 0.35 : 0.45})`);
    g.addColorStop(1, 'rgba(6,22,23,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const s = seal ? 36 : 44;
    const rh = s * 0.866;
    const rows = Math.ceil(h / rh) + 2;
    const cols = Math.ceil(w / s) + 4;
    type Pt = { x: number; y: number; d: number; on: boolean };
    const P: Pt[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: Pt[] = [];
      for (let q = 0; q < cols; q++) {
        let px = (q - 2) * s + (r % 2) * (s / 2);
        let py = r * rh;
        const dd = Math.hypot(px - cx, py - cy);
        const wb = stillMotion ? 0 : Math.sin(T / 800 - dd / 50) * 3;
        px += wb;
        py += wb;
        const dm = Math.hypot(px - mouseX, py - mouseY);
        if (dm < 90 && !stillMotion) {
          px += ((px - mouseX) / dm) * (90 - dm) * 0.18 || 0;
          py += ((py - mouseY) / dm) * (90 - dm) * 0.18 || 0;
        }
        row.push({ x: px, y: py, d: dd, on: dd < lit || Math.abs(dd - wave) < 22 || dm < 80 });
      }
      P.push(row);
    }

    const link = (a: Pt, b: Pt | undefined) => {
      if (!b) return;
      const f = Math.max(0, 1 - Math.max(a.d, b.d) / max);
      if (f < 0.03) return;
      const on = a.on && b.on;
      ctx.strokeStyle = on ? `rgba(111,242,208,${f * 0.85})` : `rgba(44,98,100,${f * 0.65})`;
      ctx.lineWidth = on ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        const a = P[r][q];
        link(a, P[r][q + 1]);
        if (r + 1 < rows) {
          link(a, P[r + 1][q]);
          link(a, P[r + 1][q + (r % 2 ? 1 : -1)]);
        }
        const f = Math.max(0, 1 - a.d / max);
        if (f < 0.03) continue;
        ctx.fillStyle = a.on ? `rgba(111,242,208,${f})` : `rgba(44,98,100,${f})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.on ? 2.6 : 1.6, 0, 7);
        ctx.fill();
      }
    }

    const k = seal ? 0.55 + p * 0.55 : Math.min(1, w / 600 + 0.4);
    const arms: [number, number, string, number, number][] = [
      [18, 130, '#6FF2D0', 2.5, 1],
      [12, 100, '#B7C65A', 4, -1],
      [7, 62, '#FF7A45', 5, 1],
    ];
    arms.forEach((L, j) => {
      const [n, radius, color, width, dir] = L;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832 + (T / 9000) * dir + j;
        const len = radius * k * (0.82 + 0.18 * Math.sin(i * 7.3 + T / 1100));
        const tw = a + 0.75;
        const ex = cx + Math.cos(a) * len;
        const ey = cy + Math.sin(a) * len;
        ctx.strokeStyle = ctx.fillStyle = color;
        ctx.lineWidth = width * k;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(cx + Math.cos(tw) * len * 0.6, cy + Math.sin(tw) * len * 0.6, ex, ey);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex, ey, width * k, 0, 7);
        ctx.fill();
      }
    });

    ctx.fillStyle = '#FF7A45';
    ctx.shadowColor = '#FF7A45';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(cx, cy, 13 * k, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;

    if (seal) {
      ctx.strokeStyle = 'rgba(234,246,241,.18)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 150, 0, 6.2832);
      ctx.stroke();
      if (p > 0) {
        ctx.strokeStyle = '#6FF2D0';
        ctx.beginPath();
        ctx.arc(cx, cy, 150, -1.5708, -1.5708 + p * 6.2832);
        ctx.stroke();
      }
    }
  };

  raf = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
  };
}
