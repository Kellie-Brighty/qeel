# Qeel frontend — handoff

Written for whichever model picks up `apps/web` next. Claude (this session)
is moving on to contracts (`contracts/`) and backend (`apps/api`); this is
everything needed to keep building the frontend without re-deriving it.

## What Qeel is

A post-quantum (ML-DSA-44) ERC-4337 smart wallet for BNB Smart Chain and
Elysium. `apps/web` is the single frontend: one Vite/React/TypeScript/
Tailwind v4 app, one bundle, one router — public landing page and the
wallet app live in the same SPA (this was a deliberate change from an
earlier two-bundle design; see "History" below).

## Run it

```bash
cd apps/web
npm install
npm run dev
```

Opens on whatever port Vite picks (check terminal output; was `5173`/`5175`
this session). Everything is client-side — no backend dependency to view
the UI, though Home's balances are sample data until `apps/api` is wired in.

## Repo layout (just the parts that matter for frontend)

```
apps/web/
  index.html            single HTML entry
  src/
    main.tsx             mounts <BrowserRouter><Root /></BrowserRouter>
    Root.tsx              ALL routes live here — landing + onboarding + app
    styles/
      tokens.css          raw CSS custom properties (both light + dark palettes)
      main.css            Tailwind v4 @theme mapping (bg-deep, text-buoy, etc.)
      fonts.css           self-hosted @font-face (no Google Fonts CDN)
    landing/              public marketing page — do not route logic here
      LandingPage.tsx, Header.tsx, Hero.tsx, WhyNow.tsx, SealDemo.tsx,
      ThreeMoments.tsx, Recovery.tsx, FAQ.tsx, Footer.tsx, Ticker.tsx,
      HeroLattice.tsx, SceneCanvas.tsx, illustrations.ts, canvasScene.ts,
      lattice.ts, useReveal.ts
    app/                   the actual wallet — imports @qeel/core
      walletState.ts        React Context: onboarding phrase/guardians state
      components/
        Button.tsx           ButtonPrimary / ButtonSecondary
        OnboardingCard.tsx   shared white-card layout (step label, title, body)
        AppShell.tsx         sidebar + content frame for signed-in screens
        ListRow.tsx          token/activity row (icon, title, sub, value)
      screens/
        Welcome, Secure, Backup, ShowWords, ConfirmWords, AddGuardians,
        AllSet, Unlock, Passphrase, Home, Stub.tsx (placeholder for
        unbuilt sidebar destinations)

packages/core/            @qeel/core — imported via "file:../../packages/core"
  src/keys.ts              generateRecoveryPhrase, isValidRecoveryPhrase,
                            deriveMLDSASeed (DO NOT touch crypto internals
                            here without coordinating — contracts/backend
                            depend on exact derivation matching)
  src/signing.ts, storage.ts, userop.ts
  package.json "exports"    subpath map: "./keys", "./signing", "./storage",
                            "./userop" -> their .ts files directly (no build
                            step needed in dev; Vite transpiles on the fly)
```

## Design sources — read these, don't improvise

1. **Figma file** `EXI6JHGPkywtzvNzGAtcLQ` ("Holdfast — Tideline", pages:
   Brand / Desktop / Mobile). Use the Figma MCP tools: `create_session`
   first, then `get_design_context` with the exact node ID — **always
   match pixel values exactly** (font size, line-height, color, spacing,
   border-radius), this was explicitly demanded mid-project. Don't
   eyeball from a screenshot if you can pull the real node.
2. **Claude artifact** `https://claude.ai/artifact/PHijJB4ap2WKQ1LmdxoSUn`
   — a "Design" canvas type with the landing page's JS canvas animations
   (hex lattice, marquee ticker, the 6 scroll illustrations). Already fully
   ported into `landing/`. Only relevant again if the artifact grows further
   and the user says so.
3. Where Figma and the artifact conflicted (Why Now / Recovery sections:
   Figma has static layout, artifact has animated illustrations), the user
   explicitly chose **artifact wins, override Figma** for those two sections.
   Everywhere else, Figma is the source of truth.

### Node IDs already built (don't re-pull)

| Screen | Node | File |
|---|---|---|
| 01 Welcome | `1:373` | `app/screens/Welcome.tsx` |
| 02 Secure | `4:859` | `app/screens/Secure.tsx` |
| 03 Backup | `4:869` | `app/screens/Backup.tsx` |
| 04 Home | `1:392` | `app/screens/Home.tsx` |
| 09 Show words | `4:927` | `app/screens/ShowWords.tsx` (copy adapted, not pulled) |
| 10 Confirm words | `4:937` | `app/screens/ConfirmWords.tsx` (copy adapted, not pulled) |
| 11 Add guardians | `4:953` | `app/screens/AddGuardians.tsx` (copy adapted, not pulled) |
| 12 All set | `4:966` | `app/screens/AllSet.tsx` (copy adapted, not pulled) |
| 13 Unlock | `4:984` | `app/screens/Unlock.tsx` (copy adapted, not pulled) |
| 14 Passphrase | `4:1002` | `app/screens/Passphrase.tsx` (copy adapted, not pulled) |
| L1 Landing (desktop) | `17:619` | all of `landing/` |

**Only Welcome, Secure, Backup, Home were pulled directly via
`get_design_context`** (exact pixel values, verified against screenshots).
Secure/Backup's sibling screens (Show words → Passphrase) were built by
extrapolating the same "Content card" pattern rather than pulling each —
**re-pull these from Figma to confirm exact copy/spacing** before calling
them done; they're functionally complete but not verified pixel-perfect.

### Node IDs NOT yet built (desktop page `1:19`, mobile `1:20` not explored at all)

| # | Screen | Node |
|---|---|---|
| 05 | Send | `1:472` |
| 06 | Review and sign | `4:1207` |
| 07 | Receive | `4:1285` |
| 08 | Recovery (home-screen link target) | `1:532` |
| 15 | Restore choose | `4:1011` |
| 16 | Restore words | `4:1022` |
| 17 | Guardian request | `4:1031` |
| 18 | Recovery waiting | `4:1041` |
| 19 | Approve for a friend | `4:1054` |
| 20 | Recovery alert | `4:1066` |
| 21 | Add guardian (from Home, distinct from onboarding's) | `4:1083` |
| 22 | Scan QR | `4:1123` |
| 23 | Choose asset | `4:1130` |
| 24 | Send errors | `4:1164` |
| 25 | Sending | `4:1227` |
| 26 | Sent | `4:1248` |
| 27 | Failed | `4:1272` |
| 28 | Receive copied | `4:1324` |
| 29 | Activity | `4:1365` |
| 30 | Transaction detail | `4:1401` |
| 31 | Asset detail | `4:1439` |
| 32 | Settings | `4:1478` |
| 33 | Security | `4:1517` |
| 34 | Notifications | `4:1553` |
| 35 | Change key | `4:1594` |
| 36 | Remove wallet | `4:1631` |
| 37 | Empty home | `4:1639` |
| 38 | Empty activity | `4:1676` |
| 39 | Loading | `4:1708` |
| 40 | Offline | `4:1743` |

There's also a second, dark/"glass" demo variant of onboarding+home
(`D1 Welcome` through `D8 Recovery alert`, nodes `11:5920`–`11:10130`) —
unclear if this is an alternate concept or meant to replace the light
theme. **Ask the user which one is canonical before building from it** —
don't guess.

Suggested build order: 05 Send → 06 Review and sign → 25/26/27
Sending/Sent/Failed (completes the send flow, mirrors onboarding's
pattern) → 07 Receive, 23 Choose asset, 22 Scan QR → 29 Activity, 30/31
detail screens → 08 Recovery + 15-20 (restore/guardian flow, more complex,
needs on-chain `proposeRecovery`/`approveRecovery` wiring eventually) →
32-35 Settings → 37/38/39/40 empty/loading/offline states (do these last,
they're small and derivative of Home/Activity).

## Conventions to keep

- **Reuse, don't recreate.** `ButtonPrimary`/`ButtonSecondary`,
  `OnboardingCard`/`CardTitle`/`CardBody`, `AppShell`, `ListRow` cover
  every pattern seen so far. Extend them rather than writing one-off
  styled divs per screen.
- **Tailwind via the existing theme tokens** (`bg-deep`, `bg-foam`,
  `bg-buoy`, `text-mute`, `bg-chip`, `bg-white`, `bg-abyss`, `text-biolume`,
  `text-text`, `text-muted`) — defined in `styles/main.css`'s `@theme`.
  Don't hardcode hex values; add a token if Figma introduces a new color
  (e.g. the `#a8321f` danger red used in Backup is still inline — promote
  it to a token if it recurs).
- **Fonts**: `font-heading` (Bricolage Grotesque, bold headings) and
  default body font (Instrument Sans) — both self-hosted, already set up,
  don't add a Google Fonts link.
- **State**: `app/walletState.ts` is a single React Context
  (`WalletContext` + `useWallet()`) holding onboarding-only state
  (recovery phrase in memory, guardian count). It is **not** persisted —
  `packages/core/src/storage.ts` has the real AES-GCM seed vault
  (`encryptSeed`/`decryptSeed`/`saveSeed`/`loadSeed`) but it isn't wired
  into the app yet. Wiring that up (so "All set" actually persists the
  seed, and Unlock/Passphrase actually decrypt it) is a real gap — flag it
  if picking up Settings/Change key/Remove wallet, since those all assume
  a persisted vault exists.
- **No real crypto operations beyond phrase gen/validation yet.**
  `signWithSeed`/`buildAndSignUserOp` from `@qeel/core` aren't called from
  any screen. Send/Review-and-sign is where that wiring starts to matter —
  coordinate with whoever's doing contracts/backend before building it,
  since it needs a live bundler endpoint (`apps/api`'s `/bundler/:chain`).
- **Routing**: everything goes through `Root.tsx`'s single `<Routes>` block.
  Add new routes there, not in a nested router.
- Keep screenshots/verification honest: this session verified Welcome,
  Secure, Backup, Home, and the full onboarding happy-path live in a
  browser (console-error-free) before calling them done. Do the same for
  anything new — a screen that type-checks but was never rendered isn't
  "done."

## What the backend (`apps/api`) looks like, for context

Not wired to the frontend yet (Home uses sample data) — but exists, so new
frontend data-fetching code should match these shapes rather than invent
new ones:

- `GET /health`
- `POST /bundler/:chain` — ERC-4337 bundler RPC proxy (method-allowlisted)
- `GET /data/balance/:chain/:address`
- `GET /data/price/:chain`
- `GET /data/activity/:chain/:address`
- `POST /alerts/subscribe`, `POST /alerts/unsubscribe`

## History (why things look the way they do)

- The app was originally two separate Vite bundles (`index.html` +
  `app.html`) so the public landing page's JS could never import
  `@qeel/core`'s key-handling code — a deliberate security boundary from
  the build spec. **The user explicitly overrode this** ("Merge into one
  bundle") because they wanted one project with no page reload between
  landing and app. If you're asked to re-split them, that's reversing an
  explicit instruction — confirm before doing it.
- The project was renamed **Holdfast → Qeel** mid-build; all current docs,
  Figma, and code use Qeel. If you see "Holdfast" anywhere (old spec files
  on the user's Desktop), it's the same project, old name.
- Landing page copy/layout was wrong twice before landing on "pixel-perfect
  match Figma" as the standard — don't regress to approximating from
  screenshots once a real Figma node or artifact file is available.
