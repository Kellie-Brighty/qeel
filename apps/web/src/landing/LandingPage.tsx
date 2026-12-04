import { FAQ } from './FAQ.js';
import { Footer } from './Footer.js';
import { Header } from './Header.js';
import { Hero } from './Hero.js';
import { HeroLattice } from './HeroLattice.js';
import { Recovery } from './Recovery.js';
import { SealDemo } from './SealDemo.js';
import { ThreeMoments } from './ThreeMoments.js';
import { Ticker } from './Ticker.js';
import { WhyNow } from './WhyNow.js';

/**
 * Public page at `/`, built as a separate entry from the wallet app so this
 * bundle never contains packages/core's key-handling code — per the build
 * spec. Ported directly from the design source QEEL_MOTION.md names for the
 * landing page (Claude artifact PHijJB4ap2WKQ1LmdxoSUn, project/Main.dc.html) —
 * exact markup, copy, colors, and the lattice canvas animation, not an
 * approximation from screenshots.
 */
export function LandingPage() {
  return (
    <div className="overflow-hidden bg-abyss text-text">
      <header className="relative flex min-h-[940px] flex-col">
        <HeroLattice />
        <Header />
        <Hero />
      </header>

      <Ticker />
      <WhyNow />
      <SealDemo />
      <ThreeMoments />
      <Recovery />
      <FAQ />
      <Footer />
    </div>
  );
}
