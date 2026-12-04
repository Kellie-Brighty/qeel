import { Route, Routes } from 'react-router-dom';
import { LandingPage } from './landing/LandingPage.js';
import { WalletContext, useWalletOnboardingState } from './app/walletState.js';
import { Welcome } from './app/screens/Welcome.js';
import { Secure } from './app/screens/Secure.js';
import { Backup } from './app/screens/Backup.js';
import { ShowWords } from './app/screens/ShowWords.js';
import { ConfirmWords } from './app/screens/ConfirmWords.js';
import { AddGuardians } from './app/screens/AddGuardians.js';
import { AllSet } from './app/screens/AllSet.js';
import { Unlock } from './app/screens/Unlock.js';
import { Passphrase } from './app/screens/Passphrase.js';
import { Home } from './app/screens/Home.js';
import { Stub } from './app/screens/Stub.js';

// Single bundle, single SPA: the public landing page and the wallet app
// share one React tree and one router, so "/" -> "/onboarding" is a client
// nav, not a page load. (Previously these were two separate Vite entries,
// kept apart so the landing bundle could never import key-handling code —
// overridden per your explicit call to merge into one bundle/SPA.)
export function Root() {
  const wallet = useWalletOnboardingState();

  return (
    <WalletContext.Provider value={wallet}>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/onboarding" element={<Welcome />} />
        <Route path="/onboarding/secure" element={<Secure />} />
        <Route path="/onboarding/backup" element={<Backup />} />
        <Route path="/onboarding/show-words" element={<ShowWords />} />
        <Route path="/onboarding/confirm-words" element={<ConfirmWords />} />
        <Route path="/onboarding/add-guardians" element={<AddGuardians />} />
        <Route path="/onboarding/all-set" element={<AllSet />} />
        <Route path="/onboarding/unlock" element={<Unlock />} />
        <Route path="/onboarding/passphrase" element={<Passphrase />} />

        <Route path="/app" element={<Home />} />
        <Route path="/app/send" element={<Stub title="Send" />} />
        <Route path="/app/receive" element={<Stub title="Receive" />} />
        <Route path="/app/activity" element={<Stub title="Activity" />} />
        <Route path="/app/recovery" element={<Stub title="Recovery" />} />
        <Route path="/app/settings" element={<Stub title="Settings" />} />
      </Routes>
    </WalletContext.Provider>
  );
}
