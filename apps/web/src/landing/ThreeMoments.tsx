import { rings, sigil, weave } from './illustrations.js';
import { SceneCanvas } from './SceneCanvas.js';
import { useReveal } from './useReveal.js';

// Copy/padding from Figma (mobile 17:3653, desktop 17:1926). Per-card canvas
// headers are from the design source's latest revision, added per your call.
const MOMENTS = [
  {
    label: 'Weave',
    labelColor: 'text-biolume',
    draw: weave,
    title: 'Your key is made on your device',
    body: 'It never leaves your device unlocked.',
  },
  {
    label: 'Seal',
    labelColor: 'text-buoy',
    draw: rings,
    title: 'Every payment is signed by holding',
    body: 'Check the address, hold, then unlock.',
  },
  {
    label: 'Sigil',
    labelColor: 'text-frond',
    draw: sigil,
    title: 'A living pattern that is yours',
    body: 'Grown from your public key. It is decoration, not a security check.',
  },
];

export function ThreeMoments() {
  const revealRef = useReveal<HTMLElement>();

  return (
    <section ref={revealRef} className="flex flex-col gap-10 px-6 py-16 lg:px-[120px] lg:py-[112px]">
      <h2 className="font-heading text-[32px] leading-[1.06] text-text lg:text-[56px]">
        Three moments that feel different
      </h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
        {MOMENTS.map((m) => (
          <div
            key={m.label}
            className="flex flex-col overflow-hidden rounded-[28px] border border-biolume/[.22] bg-text/[.03]"
          >
            <SceneCanvas draw={m.draw} className="block h-[260px] w-full" />
            <div className="flex flex-col gap-3 px-8 pb-8 pt-7">
              <span className={`font-mono text-[13px] font-semibold uppercase tracking-[0.18em] ${m.labelColor}`}>
                {m.label}
              </span>
              <h3 className="font-heading text-[26px] leading-[1.06] text-text">{m.title}</h3>
              <p className="text-[16px] leading-[1.5] text-muted">{m.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
