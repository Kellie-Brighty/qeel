import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';
import { Toast } from '../components/Toast.js';
import { SAMPLE_SEND as tx } from '../sendDraft.js';

const DOT = { pending: '#ff7a45', ok: '#4f6b2f', bad: '#a8321f' };

function Logo() {
  return <img src="/app-icons/logo-mark-large.svg" alt="" className="size-[120px] shrink-0" />;
}

// "25 Sending" (node 4:1227). TODO: replace the timer with buildAndSignUserOp
// from @qeel/core + POST /bundler/:chain once vault and bundler are wired.
export function Sending() {
  const navigate = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => navigate('/app/send/sent', { replace: true }), 2500);
    return () => clearTimeout(t);
  }, [navigate]);
  return (
    <>
      <OnboardingCard>
        <Logo />
        <CardTitle>Sending {tx.amount} {tx.symbol}</CardTitle>
        <CardBody>You can leave this screen.</CardBody>
        <ButtonSecondary full onClick={() => navigate('/app')}>Back to home</ButtonSecondary>
      </OnboardingCard>
      <Toast title="Sending" sub="This takes a few seconds." dot={DOT.pending} />
    </>
  );
}

// "26 Sent" (node 4:1248)
export function Sent() {
  const navigate = useNavigate();
  return (
    <>
      <OnboardingCard>
        <Logo />
        <CardTitle>Sent</CardTitle>
        <p className="font-heading w-full text-[40px] font-bold text-deep sm:text-[56px]">{tx.amount} {tx.symbol}</p>
        <CardBody>To {tx.to}</CardBody>
        <ButtonPrimary full onClick={() => navigate('/app')}>Done</ButtonPrimary>
        <ButtonSecondary full onClick={() => navigate('/app/activity')}>View details</ButtonSecondary>
      </OnboardingCard>
      <Toast title="Sent" sub={`${tx.amount} ${tx.symbol} is on its way.`} dot={DOT.ok} />
    </>
  );
}

// "27 Failed" (node 4:1272). No UI path leads here until signing is real.
export function Failed() {
  const navigate = useNavigate();
  return (
    <>
      <OnboardingCard>
        <CardTitle>That didn’t go through</CardTitle>
        <CardBody>Your money has not moved.</CardBody>
        <ButtonPrimary full onClick={() => navigate('/app/send/review')}>Try again</ButtonPrimary>
        <ButtonSecondary full onClick={() => navigate('/app')}>Back to home</ButtonSecondary>
      </OnboardingCard>
      <Toast title="Not sent" sub="Your money has not moved." dot={DOT.bad} />
    </>
  );
}
