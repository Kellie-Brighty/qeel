import { useReveal } from './useReveal.js';

// Pixel values from Figma: mobile 17:3683, desktop 17:1956. Figma shows
// these always-expanded (no accordion) — matched exactly, since the
// artifact prototype's <details>/<summary> was a different, earlier take.
const QUESTIONS = [
  {
    q: 'Is it unhackable?',
    a: 'No. It protects your wallet’s signature against a known quantum threat. Phishing and a leaked backup can still cost you money.',
  },
  {
    q: 'Does it make the blockchain quantum safe?',
    a: 'No. Validators, sequencers and bridges are outside the wallet.',
  },
  {
    q: 'Do I need a quantum computer?',
    a: 'No. It is designed for ordinary phones and computers.',
  },
  {
    q: 'Can I use it today?',
    a: 'Not yet. It is in development and has not been audited.',
  },
  {
    q: 'Why does it cost more to use?',
    a: 'Checking a post-quantum signature takes far more computation than a normal one: about $4 instead of a few cents, at today’s gas prices. You pay it per transaction, not to hold funds.',
  },
];

export function FAQ() {
  const revealRef = useReveal<HTMLElement>();

  return (
    <section
      id="faq"
      ref={revealRef}
      className="flex flex-col gap-4 px-6 py-16 lg:mx-auto lg:max-w-[820px] lg:px-0 lg:py-[112px]"
    >
      <h2 className="font-heading text-[32px] leading-[1.06] text-text lg:text-[56px]">
        Straight answers
      </h2>
      {QUESTIONS.map((item) => (
        <div key={item.q} className="flex flex-col gap-2 py-4">
          <p className="text-[18px] font-semibold leading-[1.5] text-text">{item.q}</p>
          <p className="text-[16px] leading-[1.5] text-muted">{item.a}</p>
        </div>
      ))}
    </section>
  );
}
