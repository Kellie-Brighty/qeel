import { Link } from 'react-router-dom';

// Pixel values from Figma (EXI6JHGPkywtzvNzGAtcLQ, "L1 Landing"): mobile
// frame 17:2347, desktop frame 17:620. Desktop shows the four links as one
// line of text; built here as real <a> elements for accessibility (per
// craft.md: real links even in a static mockup), same color/size/spacing.
const NAV_LINKS = [
  { href: '#why', label: 'Why now' },
  { href: '#seal', label: 'Try the seal' },
  { href: '#recovery', label: 'Recovery' },
  { href: '#faq', label: 'Questions' },
];

export function Header() {
  return (
    <nav
      aria-label="Primary"
      className="relative flex items-center justify-between p-6 lg:px-[120px] lg:py-6"
    >
      <b className="font-heading text-[28px] leading-[1.06] text-text">Qeel</b>
      {/* Desktop: full link list, matches Figma exactly. Mobile: Figma shows
          a "Menu" label (implying a nav drawer not yet designed) — shown as
          static text for now rather than built in without a design for it. */}
      <div className="hidden items-center gap-8 text-[15px] text-biolume lg:flex">
        {NAV_LINKS.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
        <LaunchAppButton />
      </div>
      <div className="flex items-center gap-4 lg:hidden">
        <LaunchAppButton compact />
        <span className="text-[15px] text-biolume">Menu</span>
      </div>
    </nav>
  );
}

// Not in Figma — the mockup predates a working app. Added per your request
// to give the landing page a real path into the app, same way a product
// site links to its own sign-up/launch.
function LaunchAppButton({ compact }: { compact?: boolean }) {
  return (
    <Link
      to="/onboarding"
      className={`rounded-full bg-buoy font-semibold text-deep ${compact ? 'px-4 py-2 text-[13px]' : 'px-5 py-2.5 text-[14px]'}`}
    >
      Launch app
    </Link>
  );
}
