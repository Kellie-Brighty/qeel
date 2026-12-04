import { orbit } from './illustrations.js';
import { SceneCanvas } from './SceneCanvas.js';
import { useReveal } from './useReveal.js';

// Copy/padding from Figma (mobile 17:3668, desktop 17:1941); the orbit
// illustration replaces Figma's static Guardian 1/2/48-hour-wait card list
// per your call to let the design source's illustrations take priority here.
export function Recovery() {
  const revealRef = useReveal<HTMLElement>();

  return (
    <section
      id="recovery"
      ref={revealRef}
      className="flex flex-col gap-10 px-6 py-16 lg:flex-row lg:items-center lg:gap-10 lg:px-[120px] lg:py-16"
    >
      <div className="flex flex-1 flex-col gap-5">
        <h2 className="font-heading text-[32px] leading-[1.06] text-text lg:text-[56px]">
          Lose your phone, not your money.
        </h2>
        <p className="text-[18px] leading-[1.5] text-muted">
          Pick three guardians. Any two can help you back in after 48 hours,
          and you can cancel during that time. You also get 24 backup words.
        </p>
      </div>

      <figure className="m-0 flex-1 overflow-hidden rounded-[28px] border border-biolume/[.22] bg-text/[.03]">
        <SceneCanvas
          draw={orbit}
          ariaLabel="Three guardians circle your wallet. Two approve, a 48 hour wait runs, then access returns."
          className="block h-[500px] w-full"
        />
        <figcaption className="px-5 py-3.5 text-[13px] text-muted">Illustration, sped up.</figcaption>
      </figure>
    </section>
  );
}
