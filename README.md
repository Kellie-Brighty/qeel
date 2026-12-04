# Qeel

Post-quantum smart wallet (codenamed "Tideline" in design; built under the
working name "Holdfast" through Phase 4 — renamed to Qeel after). See
`HOLDFAST_BUILD_update-1.md` (Desktop) for the full spec, and
`QEEL_MOTION.md` for the look/motion spec, which wins where they differ.

## Phase 5 — apps/web (started: landing page)

**Fourth pass: the artifact grew, ported its new illustrations.** After the
pixel-match pass below, the artifact's board grew from 4300px to 5400px —
new marquee ticker, scroll-reveal fade-ins, and six real canvas illustrations
(`src/landing/illustrations.ts`) replacing plain text in Why Now (a
"quantum search cracking a key" visualization), Recovery (orbiting
guardians), Three Moments (per-card animated headers), and Footer (a
parallax "sea floor"). Why Now and Recovery now override Figma's static
layout there — confirmed explicitly before doing it, since Figma shows
plain text/cards in both. FAQ was not reverted to the artifact's accordion;
that wasn't part of what was called out.

**Third pass, pixel-matched to Figma.** The Claude artifact (previous
section) has the right copy and the real lattice animation code, but isn't
pixel-accurate — there's a separate, later frame in the Figma file itself,
`L1 Landing` (desktop `17:619`, mobile `17:2346`), that is. Pulled exact
spacing/type/color for every section from both via `get_design_context` and
matched them literally (no `clamp()` guesses) — fixed nav/section padding,
font sizes at both breakpoints, dropped a CTA glow that was only in the
artifact version, and switched the FAQ to Figma's always-expanded layout
(no accordion). Kept the artifact's canvas animation code, since Figma can
only show a static illustration of it.

`apps/web`: Vite + React + TypeScript + Tailwind v4 + `vite-plugin-pwa`. The
landing page (`src/landing/`) is its own entry (`index.html` →
`src/landing/main.tsx`), deliberately separate from the wallet app so this
bundle never imports `packages/core` — per the build spec's "Public page at
`/`, separate from the wallet bundle (no key code loaded)." The wallet app
gets its own entry point when that work starts.

**Rebuilt once already.** The first pass was built from two screenshots plus
guesswork and didn't match — the real mistake was not reading the actual
design source QEEL_MOTION.md names for the landing page: a Claude artifact
(`claude.ai/artifact/PHijJB4ap2WKQ1LmdxoSUn`, a "Design" canvas type,
`project/Main.dc.html`), separate from the Figma file entirely. That artifact
has exact markup, copy, colors, and — notably — working canvas animation
code for the lattice effect. Second pass ported that directly:

- `src/landing/lattice.ts` — the hex-lattice canvas animation itself (radial
  light spread, mouse repulsion, swirl arms, hold-to-fill ring), ported
  line-for-line from the source's vanilla JS, not reimplemented from
  description. Shared by the hero background (`HeroLattice.tsx`, decorative)
  and the interactive seal demo (`SealDemo.tsx`) via one `seal: boolean` flag.
- All seven sections now exist: hero, why-now, hold-to-seal demo (tested —
  holding visibly fills the ring, releasing drains it), three moments,
  recovery, FAQ, footer.
- Checked in-browser: lattice animates, the seal demo's hold/release/reset
  works, no console errors, desktop and 375px width.

Brand colors/fonts still come from `brand/tokens.json` (the Figma Brand
page) — that part was correct and unchanged. Fonts remain self-hosted
(`public/fonts/`) rather than loaded from Google Fonts at runtime as the
source does, for the strict-CSP/no-third-party-network stance — a
deliberate, visually-identical deviation, called out rather than silent.

Not built yet: the wallet app itself (every other screen — this artifact
only covers the public landing page), service worker/offline behavior
beyond `vite-plugin-pwa`'s defaults, and a real pubkey-derived sigil (the
demo's lattice is generic/decorative, not yet tied to an actual key via
SHA-256 as QEEL_MOTION.md specifies for the in-app version).

**Known accepted risk**: `vite-plugin-pwa`'s build-time dependency chain
(`workbox-build` → `glob`/`minimatch`) has 4 moderate CVEs. Not forcing an
override — these are build-time only, never shipped to a browser, and
`glob`/`minimatch` are foundational enough in the tree that forcing a major
bump risks breaking the PWA plugin silently. Revisit before shipping.

## Phase 4 — apps/api (bundler proxy, balances/prices, alerts)

Hono server, tested live against the running BSC testnet deployment and a
live Alto instance, not just unit-level:

- `POST /bundler/:chain` — proxies ERC-4337 JSON-RPC to that chain's bundler.
  Method-allowlisted (no `debug_*`/admin methods reach the public internet).
  Rate-limited (30/min). Verified by submitting a real second UserOp through
  it end-to-end — hash matched, confirmed on-chain.
- `GET /data/balance/:chain/:address` — live RPC balance read. `GET
  /data/price/:chain` — CoinGecko, source+timestamp in the response per spec.
  `GET /data/activity/:chain/:address` — returns 501: a real indexer/
  block-explorer API key isn't configured, so this isn't stubbed with fake
  data.
- `POST /alerts/subscribe` / `/unsubscribe` — Postgres-backed opt-in for
  guardian-recovery alerts. A background poller
  (`src/watcher.ts`) watches each subscribed account for
  `RecoveryProposed`/`RecoveryApproved` events and dispatches through an
  `AlertSender` interface. The default implementation only logs — real
  email/push delivery needs a provider (Resend, Web Push, etc.) and
  credentials this session doesn't have; swapping in a real sender touches
  only `alertSender.ts`, nothing else.
- No custody anywhere in this app: the bundler proxy relays JSON-RPC and
  never touches a key; `infra/`'s Alto instance holds the only private key,
  and it's testnet-only.

## Phase 1 — feasibility (done)

Measured on ZKNoxHQ/ETHDILITHIUM commit `f9f4fe1`:

| Metric | Gas |
|---|---|
| ML-DSA-44 verify, NIST-compliant, osaka-optimized build | 8,097,331 |
| ML-DSA-44 verify, NIST-compliant, Cancun-safe build | 10,139,320 |
| ML-DSA-44 verify, EVM-friendly (Keccak) variant, optimized | 4,830,494 |
| ML-DSA-44 verify, EVM-friendly variant, Cancun-safe | 5,734,364 |
| Public key deploy (one-time per account, SSTORE2) | 16,781,651 |

EntryPoint v0.7 (`0x0000000071727De22E5E9d8BAf0edAc6f37da032`) is already deployed on
both BSC testnet and Elysium testnet — no deploy needed. BSC testnet block gas limit
~98.6M; Elysium (Arbitrum Orbit) has no comparable per-block cap.

~~Decision: building against the EVM-friendly variant by default.~~ **Reversed in
Phase 3** (see below) — switched to **NIST-compliant** (`ZKNOX_dilithium`).
`@noble/post-quantum` (the library the spec names for client signing) only
implements the standard NIST SHAKE-based hashing, not the EVM-friendly variant's
Keccak-PRNG. Using the EVM-friendly variant would have meant hand-rolling our own
post-quantum signer client-side — unaudited custom crypto in the one place a
wallet can least afford it. `IPQVerifier` made this a one-line contract swap, no
account/factory/recovery code changed.

Real-money implication (BSC mainnet, BNB ~$600, rough): a single verification now
costs roughly **$5–53** depending on gas price (up from $3–30 for the EVM-friendly
variant); wallet creation (PK deploy) another $10–50 one-time. Not viable yet for
small "everyday" transfers as speced — flagged, not yet resolved. Elysium-first
matters more now, not less.

## Phase 2 — contracts (in progress)

- `contracts/src/interfaces/IPQVerifier.sol` — ERC-7913-style interface, the only
  thing `PQAccount` depends on.
- `contracts/src/PQAccount.sol` — ERC-4337 account, `validateUserOp` delegates to
  `IPQVerifier`. No ECDSA path. `verifier` is immutable — not an upgrade vector.
- `contracts/src/PQAccountFactory.sol` — CREATE2 factory. Test proves deterministic
  addressing given fixed (factory, verifier, pubkey, salt).
- `contracts/src/PQRecovery.sol` — 3 guardians, threshold 2, each approves in its
  own transaction, 48h delay before execution, owner can cancel. Guardian-set
  changes also delayed 48h and invalidate any recovery pending under the old set.
  Guardians must be contracts (rejects EOAs).
- `test/PQAccountRealSignature.t.sol` — real ML-DSA-44 keypair (via the Python
  reference signer) signs a real `userOpHash`; validated end-to-end through
  `PQAccount` with no fake verifier. Plus tampered-signature and wrong-hash
  rejection.
- `test/PQRecovery.t.sol` — 11 tests: happy path, threshold enforcement, delay
  enforcement, disagreeing guardians don't combine, owner cancellation, EOA
  rejection, guardian-change invalidates stale recovery.
- 16/16 tests passing.

**Slither**: 17 findings, 1 fixed (`verifier` made `immutable` — it was mutable
with no setter, so no behavior change, but leaving it non-immutable is exactly
the kind of "upgrade vector" the spec's rules forbid). The rest are either
intentional (batch `execute`'s loop of calls, CREATE2's inline assembly, ETH
forwarding gated by `_requireFromEntryPoint`) or noise (a strict-equality
sentinel check, and a blanket "uses timestamp" flag on the 48h-delay logic,
which is the deliberate design, not a bug).

Not yet done: NIST known-answer vectors, fuzz/invariant tests, formal
nonce-replay test (nonce uniqueness is enforced by EntryPoint itself, not
account code — worth a test that confirms that assumption rather than
re-implementing it).

## Phase 3 — packages/core (in progress)

- `src/keys.ts` — 24-word recovery phrase, versioned HKDF derivation to an
  ML-DSA-44 seed (bumping `DERIVATION_VERSION` changes the actual derived key).
- `src/signing.ts` — thin wrapper over `@noble/post-quantum`'s `ml_dsa44`.
  Confirmed (by reading its shipped source, not assuming) that `sign()`
  defaults to `ctx=""`, producing `M' = 0x00||0x00||message` — exactly what
  `ZKNOX_dilithium`'s on-chain verify builds. Wipes the seed and secret key
  after signing.
- `src/storage.ts` — AES-GCM seed encryption via Web Crypto, behind a
  `StorageAdapter` interface. The real IndexedDB adapter, and producing the
  32-byte unlock key itself (WebAuthn PRF / Argon2id passphrase), are
  browser-only and deferred to Phase 5 — this module only owns what happens
  once that key exists.
- `src/userop.ts` — builds and signs a UserOperation. Hashing goes through
  viem's `getUserOperationHash` (its v0.7 field layout was checked
  line-for-line against `EntryPoint.sol`/`UserOperationLib.sol`, not assumed).
- **Cross-language proof**: `contracts/test/PQAccountTypeScriptSignature.t.sol`
  — a real keypair and signature from this TypeScript code, not the Python
  reference signer, validates on-chain through `PQAccount`. Getting there
  needed one extra piece: both verifier variants store an on-chain *expanded*
  public key (precomputed NTT matrix + hash), not noble's raw 1312-byte key,
  and noble doesn't produce that format. Rather than hand-implementing
  Dilithium's NTT math, `contracts/tooling/expand_raw_pubkey.py` reuses
  ETHDILITHIUM's own tested Python internals for just that step — verified
  byte-for-byte against their seed-based path first.
- All of the above exercised and passing via ad-hoc Node runs (not yet
  `npm test` — `typescript`/`vitest`/`@types/node` are written into
  `package.json` as dev dependencies but not yet installed; the sandbox's
  install-approval gate needs a human to run it once more).

### BSC testnet — exit criterion met

Deployed via `contracts/script/DeployTestnet.s.sol`, bundled through a real
Alto instance (`infra/`), using a real ML-DSA-44 keypair and a real UserOp
built and signed by this TypeScript code:

| | |
|---|---|
| Verifier (`ZKNOX_dilithium`) | `0x7D2259F082fCA0d50e449508333126e00D1054e5` |
| `PQAccountFactory` | `0xceCFfBaE17929572D07f3DfcF0063df483566Ce1` |
| `PQAccount` | `0x628319FAcf76e3Db193502f53b4Be671D7A3B85B` |
| UserOp tx | `0x8690c522ee709a51ed61411d3dc01359da2db18ca175674f4e6db94cf0937072` |
| Result | `success: true` |
| Actual gas used | 8,267,851 (matches the Phase 1 NIST-compliant estimate) |
| Actual cost | 0.0248 tBNB |

Two real issues hit and fixed along the way, worth keeping in mind for
Phase 4/5: (1) `forge`'s EIP-1559 fee estimation returned a near-zero gas
price on this RPC, leaving the first deployment attempt stuck in the mempool
indefinitely — fixed with an explicit `--legacy --gas-price`; (2) the
account's prefund balance has to cover `verificationGasLimit × maxFeePerGas`,
not just "some" balance — at a 12M verification gas limit and 3 gwei, that's
~0.037 BNB minimum, undershot on the first funding attempt.

### Elysium testnet — blocked, not a code problem

The Elysium testnet faucet refused our fresh deployer address: *"This address
can't claim from the faucet. Try an address with a balance on HyperEVM or
Hyperliquid mainnet."* — an anti-sybil gate tied to pre-existing balance
elsewhere, not something to route around. Needs either bridging HyperEVM
testnet HYPE in (the faucet points at Quicknode's HyperEVM faucet for that),
or a different funding path from you.

Everything else — `packages/core`, the contracts, the bundler setup — is
chain-agnostic and already proven on BSC; Elysium is purely a funding
blocker, not an unfinished-work blocker.
