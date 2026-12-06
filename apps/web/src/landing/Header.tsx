import { type MouseEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

// Pixel values from Figma (EXI6JHGPkywtzvNzGAtcLQ, "L1 Landing"): mobile
// frame 17:2347, desktop frame 17:620.
const NAV_LINKS = [
  { href: '#why', label: 'Why now' },
  { href: '#seal', label: 'Try the seal' },
  { href: '#recovery', label: 'Recovery' },
  { href: '#faq', label: 'Questions' },
  { href: '/whitepaper', label: 'Whitepaper' },
];

export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleAnchorClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    e.preventDefault();
    setOpen(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(null, '', href);
  };

  return (
    <nav
      aria-label="Primary"
      className="relative z-30 flex items-center justify-between p-6 lg:px-[120px] lg:py-6"
    >
      <b className="font-heading text-[28px] leading-[1.06] text-text">Qeel</b>
      <div className="hidden items-center gap-8 text-[15px] text-biolume lg:flex">
        {NAV_LINKS.map((link) =>
          link.href.startsWith('/') ? (
            <Link key={link.href} to={link.href}>
              {link.label}
            </Link>
          ) : (
            <a key={link.href} href={link.href} onClick={(e) => handleAnchorClick(e, link.href)}>
              {link.label}
            </a>
          ),
        )}
        <LaunchAppButton />
      </div>
      <div className="flex items-center gap-4 lg:hidden">
        <LaunchAppButton compact />
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-landing-menu"
          onClick={() => setOpen((v) => !v)}
          className="cursor-pointer text-[15px] text-biolume"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open ? (
        <div
          id="mobile-landing-menu"
          className="absolute inset-x-0 top-full z-30 flex flex-col gap-1 border-y border-white/10 bg-abyss/95 px-6 py-4 backdrop-blur-md lg:hidden"
        >
          {NAV_LINKS.map((link) =>
            link.href.startsWith('/') ? (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl py-3 text-[16px] font-medium text-biolume transition-colors hover:text-text"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className="rounded-xl py-3 text-[16px] font-medium text-biolume transition-colors hover:text-text"
              >
                {link.label}
              </a>
            ),
          )}
        </div>
      ) : null}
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
