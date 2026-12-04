import { qubit } from './illustrations.js';
import { SceneCanvas } from './SceneCanvas.js';
import { useReveal } from './useReveal.js';

// Pixel values from Figma: mobile 17:3067, desktop 17:1340. The qubit
// illustration (right column) is from the design source's latest revision,
// not Figma — added per your call to let illustrations override the static
// Figma mockup here.
export function WhyNow() {
  const revealRef = useReveal<HTMLElement>();

  return (
    <section
      id="why"
      ref={revealRef}
      className="flex flex-col gap-6 px-6 py-[72px] lg:flex-row lg:items-center lg:gap-14 lg:px-[120px] lg:py-[120px]"
    >
      <div className="flex flex-col gap-6 lg:flex-1">
        <h2 className="font-heading text-[32px] leading-[1.06] text-text lg:text-[56px]">
          The lock on most wallets has an expiry date. Nobody knows when.
        </h2>
        <div className="flex flex-col gap-[18px] text-[18px] leading-[1.5] text-muted">
          <p>
            Most wallets sign with ECDSA. A large enough quantum computer
            could work out a private key from its public key.
          </p>
          <p>
            No such machine exists today. Moving money to stronger locks
            takes time, so we start now.
          </p>
          <p className="text-text">
            Qeel signs with ML-DSA, a NIST standard built on lattice
            mathematics.
          </p>
        </div>
      </div>

      <figure className="m-0 flex-1 overflow-hidden rounded-[28px] border border-biolume/[.22] bg-text/[.03]">
        <SceneCanvas
          draw={qubit}
          ariaLabel="Animation of a quantum search sweeping a key until its characters unravel"
          className="block h-[520px] w-full"
        />
        <figcaption className="px-5 py-3.5 text-[13px] text-muted">
          Illustration of the threat, not a real attack.
        </figcaption>
      </figure>
    </section>
  );
}
