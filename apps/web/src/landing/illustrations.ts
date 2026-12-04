import { dot, type SceneMouse } from './canvasScene.js';

/**
 * The six small canvas illustrations, ported directly from the design
 * source's math (Claude artifact PHijJB4ap2WKQ1LmdxoSUn, latest revision).
 * Each has the exact signature startScene() calls: (ctx, w, h, t, mouse).
 */

/** Why Now: a quantum-search sphere cracking an ECDSA key — "illustration
 * of the threat, not a real attack" per its own caption. */
export function qubit(x: CanvasRenderingContext2D, w: number, h: number, t: number, m: SceneMouse): void {
  const cx = w / 2;
  const cy = h * 0.42;
  const R = Math.min(w * 0.34, h * 0.3);
  const ph = (t % 9000) / 9000;
  const ry = t / 4200 + (m.x > 0 && m.x < w ? m.x / w - 0.5 : 0);
  const sweep = Math.sin(t / 1100);

  for (let i = 0; i < 420; i++) {
    const v = 1 - (2 * (i + 0.5)) / 420;
    const r = Math.sqrt(1 - v * v);
    const a = i * 2.39996 + ry;
    const X = Math.cos(a) * r;
    const Z = Math.sin(a) * r;
    const near = Math.abs(v - sweep) < 0.1;
    x.globalAlpha = 0.2 + (Z + 1) * 0.35;
    dot(x, cx + X * R, cy + v * R, near ? 2.8 : 1.4, near ? '#FF7A45' : '#6FF2D0');
  }

  x.globalAlpha = 0.5;
  x.lineWidth = 1;
  ['#6FF2D0', '#B7C65A', '#FF7A45'].forEach((c, j) => {
    const rot = t / (2600 + j * 900) + j * 1.05;
    x.strokeStyle = c;
    x.beginPath();
    x.ellipse(cx, cy, R * 1.32, R * 0.38, rot, 0, 6.2832);
    x.stroke();
    const a = t / (700 + j * 160);
    const ex = Math.cos(a) * R * 1.32;
    const ey = Math.sin(a) * R * 0.38;
    x.globalAlpha = 1;
    dot(x, cx + ex * Math.cos(rot) - ey * Math.sin(rot), cy + ex * Math.sin(rot) + ey * Math.cos(rot), 4, c, 16);
    x.globalAlpha = 0.5;
  });

  x.globalAlpha = 1;
  x.textAlign = 'center';
  x.font = '600 13px ui-monospace,monospace';
  x.fillStyle = '#9DBFB8';
  x.fillText('PUBLIC KEY  04 9f3a c17e 5b02 d8a4', cx, h - 88);

  const glyphs = '0123456789abcdef';
  const n = 24;
  const open = Math.floor(Math.max(0, Math.min(1, (ph - 0.15) / 0.7)) * n);
  let k = '';
  for (let i = 0; i < n; i++) {
    k += i < open ? glyphs[(i * 7 + 3) % 16] : glyphs[Math.floor(t / 70 + i * 5) % 16];
    if (i % 4 === 3) k += ' ';
  }
  x.font = `600 ${Math.min(17, w / 26)}px ui-monospace,monospace`;
  x.fillStyle = open === n ? '#FF7A45' : '#EAF6F1';
  x.fillText(k, cx, h - 58);

  x.font = '600 12px ui-monospace,monospace';
  x.fillStyle = open === n ? '#FF7A45' : '#6FF2D0';
  x.fillText(open === n ? 'ECDSA KEY EXPOSED' : 'SEARCHING FOR PRIVATE KEY', cx, h - 30);
}

/** Three Moments "Weave" card header: wavy threads with traveling dots and
 * scanning vertical lines. */
export function weave(x: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const n = 11;
  const p = (t % 4200) / 4200;
  for (let i = 0; i < n; i++) {
    const y = ((i + 1) * h) / (n + 1);
    x.strokeStyle = i % 3 === 0 ? '#B7C65A' : '#2C8F84';
    x.globalAlpha = 0.75;
    x.lineWidth = 1.5;
    x.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const yy = y + Math.sin(px / 34 + t / 600 + i * Math.PI) * 8;
      px ? x.lineTo(px, yy) : x.moveTo(px, yy);
    }
    x.stroke();
    const X = ((t / (9 + (i % 4) * 3) + i * 71) % (w + 60)) - 30;
    x.globalAlpha = 1;
    dot(x, X, y + Math.sin(X / 34 + t / 600 + i * Math.PI) * 8, 3, '#6FF2D0', 14);
  }
  for (let j = 1; j < 14; j++) {
    const px = (j * w) / 14;
    x.globalAlpha = Math.abs(j / 14 - p) < 0.12 ? 0.9 : 0.14;
    x.strokeStyle = '#6FF2D0';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(px, 14);
    x.lineTo(px, h - 14);
    x.stroke();
  }
}

/** Three Moments "Seal" card header: converging arc rings that complete on
 * each cycle, matching the hold-to-seal ring-fill moment. */
export function rings(x: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const cx = w / 2;
  const cy = h / 2;
  const p = Math.min(1, (t % 3600) / 2400);
  const e = 1 - Math.pow(1 - p, 3);
  for (let i = 0; i < 5; i++) {
    const r = 26 + i * 21;
    const n = 3 + i;
    const off = (1 - e) * (i % 2 ? -3 : 3) + (t / 9000) * (i % 2 ? -1 : 1);
    x.strokeStyle = p === 1 ? '#6FF2D0' : '#FF7A45';
    x.globalAlpha = 1 - i * 0.14;
    x.lineWidth = 3;
    for (let s = 0; s < n; s++) {
      const a = off + (s * 6.2832) / n;
      x.beginPath();
      x.arc(cx, cy, r, a, a + (6.2832 / n) * (0.35 + 0.6 * e));
      x.stroke();
    }
  }
  const q = Math.max(0, ((t % 3600) - 2400) / 1200);
  if (q > 0) {
    x.globalAlpha = 1 - q;
    x.strokeStyle = '#6FF2D0';
    x.lineWidth = 2;
    x.beginPath();
    x.arc(cx, cy, 30 + q * 180, 0, 6.2832);
    x.stroke();
  }
  x.globalAlpha = 1;
  dot(x, cx, cy, 12, p === 1 ? '#6FF2D0' : '#FF7A45', 24);
}

/** Three Moments "Sigil" card header: layered rotating organic rings —
 * decorative stand-in for the real pubkey-derived sigil. */
export function sigil(x: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w, h) * 0.4;
  ['#6FF2D0', '#B7C65A', '#FF7A45'].forEach((c, j) => {
    const k = 3 + j * 2;
    const mod = Math.sin(t / 2300 + j);
    x.strokeStyle = c;
    x.globalAlpha = 0.8;
    x.lineWidth = 1.3;
    x.beginPath();
    for (let i = 0; i <= 360; i++) {
      const a = (i / 360) * 6.2832;
      const r = R * (1 - j * 0.22) * (0.68 + 0.32 * Math.sin(a * k + (t / 900) * (j % 2 ? -1 : 1)) * (0.6 + 0.4 * mod));
      const A = a + (t / 7000) * (j % 2 ? -1 : 1);
      const px = cx + Math.cos(A) * r;
      const py = cy + Math.sin(A) * r;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.stroke();
  });
  x.globalAlpha = 1;
  dot(x, cx, cy, 9, '#FF7A45', 22);
}

/** Recovery: three guardians orbiting the wallet, cycling through
 * asking -> 1/3 -> 2/3 -> 48h wait (cancellable) -> access restored. */
export function orbit(x: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const cx = w / 2;
  const cy = h * 0.47;
  const R = Math.min(w, h) * 0.33;
  const c = (t % 10000) / 10000;
  const ok1 = c > 0.18;
  const ok2 = c > 0.34;
  const wait = Math.max(0, Math.min(1, (c - 0.38) / 0.45));
  const back = c > 0.83;

  x.strokeStyle = 'rgba(111,242,208,.18)';
  x.lineWidth = 1;
  [0.62, 1, 1.28].forEach((k) => {
    x.beginPath();
    x.arc(cx, cy, R * k, 0, 6.2832);
    x.stroke();
  });

  for (let i = 0; i < 3; i++) {
    const a = -1.5708 + i * 2.0944 + t / 9000;
    const px = cx + Math.cos(a) * R;
    const py = cy + Math.sin(a) * R;
    const on = i === 0 ? ok1 : i === 1 ? ok2 : false;
    const col = on ? '#6FF2D0' : '#4A7C78';
    x.strokeStyle = col;
    x.lineWidth = on ? 2 : 1;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(cx, cy);
    x.stroke();
    if (on) {
      for (let k = 0; k < 3; k++) {
        const q = (t / 1100 + k / 3) % 1;
        dot(x, px + (cx - px) * q, py + (cy - py) * q, 3, '#6FF2D0', 12);
      }
    }
    dot(x, px, py, 17, '#0E2A2B');
    dot(x, px, py, 8, col, on ? 22 : 0);
    x.fillStyle = '#EAF6F1';
    x.font = '600 12px ui-monospace,monospace';
    x.textAlign = 'center';
    x.fillText('G' + (i + 1), px, py + 34);
  }

  x.lineWidth = 5;
  x.strokeStyle = '#FF7A45';
  if (wait > 0 && !back) {
    x.beginPath();
    x.arc(cx, cy, 44, -1.5708, -1.5708 + wait * 6.2832);
    x.stroke();
  }
  dot(x, cx, cy, 22, back ? '#6FF2D0' : '#FF7A45', 34);

  x.font = '600 13px ui-monospace,monospace';
  x.textAlign = 'center';
  x.fillStyle = back ? '#6FF2D0' : '#EAF6F1';
  x.fillText(
    back
      ? 'ACCESS RESTORED'
      : wait > 0
        ? `WAIT ${Math.ceil(48 * (1 - wait))}H, CANCEL ANY TIME`
        : ok2
          ? '2 OF 3 APPROVED'
          : ok1
            ? '1 OF 3 APPROVED'
            : 'ASKING GUARDIANS',
    cx,
    h - 22,
  );
}

/** Footer background: a parallax "sea floor" dot field with a mouse-reactive
 * lean, under a soft radial glow. */
export function sea(x: CanvasRenderingContext2D, w: number, h: number, t: number, m: SceneMouse): void {
  const hz = h * 0.46;
  const cx = w / 2;
  const g = x.createRadialGradient(cx, hz, 0, cx, hz, w * 0.5);
  g.addColorStop(0, 'rgba(31,122,110,.55)');
  g.addColorStop(1, 'rgba(6,22,23,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);

  const lean = m.x > 0 && m.x < w ? (m.x / w - 0.5) * 60 : 0;
  const flow = (t / 900) % 1;
  for (let r = 0; r < 22; r++) {
    const z = (r + 1 - flow) / 22;
    const y0 = hz + (h - hz) * z * z;
    const spread = 0.25 + z * 1.9;
    for (let c = -24; c <= 24; c++) {
      const X = cx + c * (w / 34) * spread + lean * z;
      const Y = y0 + Math.sin(c * 0.5 + t / 700 + r * 0.6) * 16 * z;
      if (X < -5 || X > w + 5) continue;
      x.globalAlpha = Math.min(1, z * 1.3);
      dot(x, X, Y, 0.6 + z * 2.2, Math.sin(c * 0.5 + t / 700 + r * 0.6) > 0.85 ? '#B7C65A' : '#6FF2D0');
    }
  }
  x.globalAlpha = 1;
}
