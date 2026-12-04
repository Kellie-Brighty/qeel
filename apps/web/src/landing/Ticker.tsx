const TICKER_TEXT =
  'ML-DSA-44 · FIPS 204 · Lattice signatures · BNB Smart Chain · Elysium · In development · ';

export function Ticker() {
  return (
    <>
      <div aria-hidden="true" className="landing-beam" />
      <div
        aria-hidden="true"
        className="overflow-hidden whitespace-nowrap py-[18px] font-mono text-[14px] font-semibold uppercase tracking-[0.18em] text-biolume"
      >
        <div className="landing-tape">
          <span>{TICKER_TEXT.repeat(3)}</span>
          <span>{TICKER_TEXT.repeat(3)}</span>
        </div>
      </div>
      <div aria-hidden="true" className="landing-beam" />
    </>
  );
}
