import { useLayoutEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { LandingPage } from './landing/LandingPage.js';
import { Whitepaper } from './landing/Whitepaper.js';
import { WalletContext, useWalletOnboardingState } from './app/walletState.js';
import { SignedInContext, useSignedInState } from './app/signedInState.js';
import { GuardianContext, useGuardianState } from './app/guardianState.js';
import { SendContext, useSendState } from './app/sendState.js';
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
import { Send } from './app/screens/Send.js';
import { SendReview } from './app/screens/SendReview.js';
import { Sending, Sent, Failed } from './app/screens/SendStatus.js';
import { Receive } from './app/screens/Receive.js';
import { ChooseAsset } from './app/screens/ChooseAsset.js';
import { ScanQr } from './app/screens/ScanQr.js';
import { Activity } from './app/screens/Activity.js';
import { TransactionDetail } from './app/screens/TransactionDetail.js';
import { AssetDetail } from './app/screens/AssetDetail.js';
import { Recovery } from './app/screens/Recovery.js';
import { AddGuardian } from './app/screens/AddGuardian.js';
import { RestoreChoose, RestoreWords } from './app/screens/Restore.js';
import { GuardianRequest, RecoveryWaiting, ApproveForFriend, RecoveryAlert } from './app/screens/GuardianFlow.js';
import { Settings, Security, Notifications, ChangeKey, RemoveWallet, Networks, Guides } from './app/screens/Settings.js';

// Single bundle, single SPA: the public landing page and the wallet app
// share one React tree and one router, so "/" -> "/onboarding" is a client
// nav, not a page load. (Previously these were two separate Vite entries,
// kept apart so the landing bundle could never import key-handling code —
// overridden per your explicit call to merge into one bundle/SPA.)
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export function Root() {
  const wallet = useWalletOnboardingState();
  const signedIn = useSignedInState();
  const guardians = useGuardianState();
  const send = useSendState();

  return (
    <WalletContext.Provider value={wallet}>
    <SignedInContext.Provider value={signedIn}>
    <GuardianContext.Provider value={guardians}>
    <SendContext.Provider value={send}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/whitepaper" element={<Whitepaper />} />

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
        <Route path="/app/send" element={<Send />} />
        <Route path="/app/send/review" element={<SendReview />} />
        <Route path="/app/send/sending" element={<Sending />} />
        <Route path="/app/send/sent" element={<Sent />} />
        <Route path="/app/send/failed" element={<Failed />} />
        <Route path="/app/receive" element={<Receive />} />
        <Route path="/app/send/choose-asset" element={<ChooseAsset />} />
        <Route path="/app/send/scan" element={<ScanQr />} />
        <Route path="/app/activity" element={<Activity />} />
        <Route path="/app/activity/detail" element={<TransactionDetail />} />
        <Route path="/app/assets/usdt" element={<AssetDetail />} />
        <Route path="/app/recovery" element={<Recovery />} />
        <Route path="/app/recovery/add-guardian" element={<AddGuardian />} />
        <Route path="/app/recovery/approve" element={<ApproveForFriend />} />
        <Route path="/app/recovery/alert" element={<RecoveryAlert />} />

        <Route path="/restore" element={<RestoreChoose />} />
        <Route path="/restore/words" element={<RestoreWords />} />
        <Route path="/restore/guardians" element={<GuardianRequest />} />
        <Route path="/restore/waiting" element={<RecoveryWaiting />} />
        <Route path="/app/settings" element={<Settings />} />
        <Route path="/app/settings/security" element={<Security />} />
        <Route path="/app/settings/notifications" element={<Notifications />} />
        <Route path="/app/settings/change-key" element={<ChangeKey />} />
        <Route path="/app/settings/remove" element={<RemoveWallet />} />
        <Route path="/app/settings/networks" element={<Networks />} />
        <Route path="/app/settings/guides" element={<Guides />} />
      </Routes>
    </SendContext.Provider>
    </GuardianContext.Provider>
    </SignedInContext.Provider>
    </WalletContext.Provider>
  );
}
