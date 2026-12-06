import { Link } from 'react-router-dom';
import { Header } from './Header.js';
import { Footer } from './Footer.js';

const SECTIONS = [
  {
    title: 'Why',
    body: "Today's wallets sign with ECDSA. A sufficiently large quantum computer breaks ECDSA — not hypothetically, but as a known mathematical result (Shor's algorithm). Qeel signs with ML-DSA-44 instead, a lattice-based signature scheme standardized by NIST (FIPS 204) specifically because it resists quantum attacks.",
  },
  {
    title: 'How it works',
    body: 'Each Qeel wallet is an ERC-4337 smart account (not a plain EOA). Its one and only signer is an ML-DSA-44 public key, verified on-chain by a Solidity implementation of the FIPS 204 scheme. There is deliberately no ECDSA fallback path — a mutable or dual signer would be exactly the kind of downgrade attack a post-quantum wallet needs to rule out.',
  },
  {
    title: 'Recovery',
    body: 'A wallet can name 3 guardians (themselves smart contracts, not plain addresses). Any 2 of 3 agreeing can recover the wallet after a 48-hour delay, which the owner can cancel at any point during that window. Guardian-set changes carry the same 48-hour delay and invalidate any recovery already in motion under the old set.',
  },
  {
    title: 'The real cost of post-quantum signatures',
    body: 'ML-DSA-44 verification is not free: it costs roughly 8.1M gas on-chain, measured end to end against a real NIST-compliant keypair and a real EntryPoint transaction, not an estimate. On BNB Smart Chain that is real money per signature — noticeably more than an ECDSA wallet. We are not hiding this trade-off: it is the honest price of quantum resistance today, and it is the reason Qeel is not yet positioned for small, frequent, everyday transfers.',
  },
  {
    title: 'What is live today',
    body: 'A real ML-DSA-44 keypair, generated and held client-side, signs real ERC-4337 UserOperations that validate on BNB Smart Chain mainnet through the exact verifier contract described above — no mocked signatures, no testnet-only claims. Guardian recovery and key rotation are implemented at the contract level and tested, but not yet exposed in the live app until they have been exercised end-to-end on mainnet the same way sending has.',
  },
  {
    title: 'Status',
    body: 'Unaudited. Experimental. BNB Smart Chain only for now. This page describes what is actually built and tested today, not a roadmap dressed up as a finished product.',
  },
];

export function Whitepaper() {
  return (
    <div className="min-h-screen bg-abyss text-text">
      <Header />
      <main className="mx-auto flex max-w-[720px] flex-col gap-10 px-6 pt-10 pb-24 lg:px-0">
        <div className="flex flex-col gap-3">
          <p className="text-[13px] uppercase tracking-wide text-biolume">Whitepaper</p>
          <h1 className="font-heading text-[36px] leading-[1.1] lg:text-[48px]">
            A post-quantum smart wallet, built honestly.
          </h1>
          <p className="text-[16px] text-biolume">
            ML-DSA-44 (FIPS 204) signatures, verified on-chain, no ECDSA fallback.
          </p>
        </div>
        {SECTIONS.map((s) => (
          <section key={s.title} className="flex flex-col gap-2">
            <h2 className="font-heading text-[22px]">{s.title}</h2>
            <p className="text-[15px] leading-[1.6] text-biolume">{s.body}</p>
          </section>
        ))}
        <Link to="/onboarding" className="w-fit rounded-full bg-buoy px-6 py-3 text-[15px] font-semibold text-deep">
          Launch app
        </Link>
      </main>
      <Footer />
    </div>
  );
}
