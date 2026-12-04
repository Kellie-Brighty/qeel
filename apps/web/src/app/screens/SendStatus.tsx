import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';
import { Toast } from '../components/Toast.js';
import { useSend } from '../sendState.js';
import { useSignedIn } from '../signedInState.js';
import { ACTIVE_CHAIN } from '../useWalletData.js';
import { explorerTxUrl } from '../chains.js';

const DOT = { pending: '#ff7a45', ok: '#4f6b2f', bad: '#a8321f' };

function Logo() {
  return <img src="/app-icons/logo-mark-large.svg" alt="" className="size-[120px] shrink-0" />;
}

// "25 Sending" (node 4:1227). Real submission: builds, signs (ML-DSA, via
// the unlocked seed), estimates gas from the bundler, and submits through
// apps/api -> Alto -> EntryPoint. Redirects to Sent/Failed once it lands.
export function Sending() {
  const navigate = useNavigate();
  const { draft, status, submit } = useSend();
  const { seed } = useSignedIn();
  const started = useRef(false);

  useEffect(() => {
    if (started.current || !seed) return;
    started.current = true;
    void submit(seed, ACTIVE_CHAIN);
  }, [seed, submit]);

  useEffect(() => {
    if (status === 'success') navigate('/app/send/sent', { replace: true });
    if (status === 'error') navigate('/app/send/failed', { replace: true });
  }, [status, navigate]);

  return (
    <>
      <OnboardingCard>
        <Logo />
        <CardTitle>Sending {draft.amountBnb} BNB</CardTitle>
        <CardBody>Signing with your post-quantum key and submitting on-chain — this can take up to a minute.</CardBody>
        <ButtonSecondary full onClick={() => navigate('/app')}>Back to home</ButtonSecondary>
      </OnboardingCard>
      <Toast title="Sending" sub="This takes a few seconds." dot={DOT.pending} />
    </>
  );
}

// "26 Sent" (node 4:1248)
export function Sent() {
  const navigate = useNavigate();
  const { draft, result } = useSend();
  return (
    <>
      <OnboardingCard>
        <Logo />
        <CardTitle>Sent</CardTitle>
        <p className="font-heading w-full text-[40px] font-bold text-deep sm:text-[56px]">{draft.amountBnb} BNB</p>
        <CardBody>To {draft.to}</CardBody>
        {result?.transactionHash ? (
          <ButtonSecondary
            full
            onClick={() => window.open(explorerTxUrl(ACTIVE_CHAIN, result.transactionHash!), '_blank')}
          >
            View on explorer
          </ButtonSecondary>
        ) : null}
        <ButtonPrimary full onClick={() => navigate('/app')}>Done</ButtonPrimary>
        <ButtonSecondary full onClick={() => navigate('/app/activity')}>View details</ButtonSecondary>
      </OnboardingCard>
      <Toast title="Sent" sub={`${draft.amountBnb} BNB is on its way.`} dot={DOT.ok} />
    </>
  );
}

// "27 Failed" (node 4:1272)
export function Failed() {
  const navigate = useNavigate();
  const { error } = useSend();
  return (
    <>
      <OnboardingCard>
        <CardTitle>That didn't go through</CardTitle>
        <CardBody>{error ?? 'Your money has not moved.'}</CardBody>
        <ButtonPrimary full onClick={() => navigate('/app/send/review')}>Try again</ButtonPrimary>
        <ButtonSecondary full onClick={() => navigate('/app')}>Back to home</ButtonSecondary>
      </OnboardingCard>
      <Toast title="Not sent" sub="Your money has not moved." dot={DOT.bad} />
    </>
  );
}
