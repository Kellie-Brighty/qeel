import { sea } from './illustrations.js';
import { SceneCanvas } from './SceneCanvas.js';

// Copy/padding from Figma (mobile 17:3697, desktop 17:1970); the sea canvas
// background is from the design source's latest revision.
export function Footer() {
  return (
    <footer className="relative flex min-h-[620px] flex-col items-center gap-5 overflow-hidden px-6 pb-12 pt-[110px] text-center lg:px-[120px]">
      <SceneCanvas draw={sea} className="absolute inset-0 h-full w-full" />
      <h2 className="relative font-heading text-[36px] leading-[1.06] text-text lg:text-[72px]">
        Seal it for the long run.
      </h2>
      <p className="relative text-[15px] leading-[1.5] text-muted">
        Qeel &middot; BNB Smart Chain and Elysium &middot; In development
      </p>
    </footer>
  );
}
