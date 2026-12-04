// Pixel values from Figma: mobile 17:3061, desktop 17:1334. No glow/shadow
// on the button in Figma (the artifact prototype had one; dropped to match
// the actual design exactly).
export function Hero() {
  return (
    <div className="relative mt-auto flex flex-col items-center gap-[22px] px-5 pb-16 text-center lg:pb-[72px]">
      <p className="text-[14px] font-semibold leading-[1.5] text-biolume">
        Post-quantum wallet &middot; in development
      </p>

      <h1 className="max-w-[1000px] font-heading text-[44px] leading-[1.06] text-text lg:text-[104px]">
        Built for computers that don&rsquo;t exist yet.
      </h1>

      <p className="max-w-[350px] text-[19px] leading-[1.5] text-muted lg:max-w-[560px]">
        A wallet that signs with post-quantum cryptography, for BNB Smart
        Chain and Elysium.
      </p>

      <a
        href="#seal"
        className="rounded-full bg-buoy px-[34px] py-[18px] text-[17px] font-semibold leading-[1.5] text-deep"
      >
        Feel the seal
      </a>
    </div>
  );
}
