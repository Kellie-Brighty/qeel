import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatEther } from 'viem';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';
import { ListRow } from '../components/ListRow.js';
import { StatusPq } from '../components/StatusPq.js';
import { useSend } from '../sendState.js';
import { useSignedIn } from '../signedInState.js';
import { ACTIVE_CHAIN } from '../useWalletData.js';
import { CHAINS } from '../chains.js';

function feeDisplay(wei: bigint): string {
  const bnb = Number(formatEther(wei));
  return bnb < 0.0001 ? '< 0.0001 BNB' : `~${bnb.toFixed(4)} BNB`;
}

// "06 Review and sign" (node 4:1207), pulled from Figma. Real draft —
// confirming navigates to Sending, which does the actual signing/submit.
// The fee shown here is a real quote (same bundler gas estimation `submit`
// itself runs), not a placeholder, so insufficient funds surface before the
// user commits rather than after a failed send.
export function SendReview() {
  const navigate = useNavigate();
  const { draft, quote, quoteStatus, quoteError, fetchQuote } = useSend();
  const { seed } = useSignedIn();

  useEffect(() => {
    if (seed) void fetchQuote(seed, ACTIVE_CHAIN);
    // `seed` is a Uint8Array identity, stable across re-renders while unlocked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  const feeRow =
    quoteStatus === 'loading'
      ? 'Estimating...'
      : quoteStatus === 'error'
        ? quoteError ?? 'Could not estimate'
        : quote
          ? feeDisplay(quote.gasFeeWei)
          : '';

  return (
    <OnboardingCard>
      <CardTitle>Check before sending</CardTitle>
      <div className="flex w-full flex-col gap-2 rounded-[22px] bg-foam p-5">
        <p className="text-[12px] text-mute">You send</p>
        <p className="font-heading text-[40px] font-bold text-deep sm:text-[56px]">{draft.amountBnb} BNB</p>
      </div>
      <div className="flex w-full flex-col">
        <ListRow title="To" sub={draft.to} value="" />
        <ListRow title="Network" sub={CHAINS[ACTIVE_CHAIN].displayName} value="" />
        <ListRow title="Network fee" sub={quote?.willDeploy ? 'Includes one-time account setup' : ''} value={feeRow} />
      </div>
      {quote && !quote.sufficient ? (
        <div className="flex w-full flex-col rounded-[22px] bg-[#fbe4df] p-5">
          <CardBody>
            Not enough BNB. This needs the amount plus {feeDisplay(quote.gasFeeWei)} in network fees — your balance
            is {feeDisplay(quote.balanceWei)}.
          </CardBody>
        </div>
      ) : (
        <div className="flex w-full flex-col rounded-[22px] bg-chip p-5">
          <CardBody>You have not paid this address before. Check every character.</CardBody>
        </div>
      )}
      <StatusPq full />
      <ButtonPrimary
        full
        disabled={quoteStatus === 'loading' || (quote !== null && !quote.sufficient)}
        onClick={() => navigate('/app/send/sending')}
      >
        Confirm and sign
      </ButtonPrimary>
      <ButtonSecondary full onClick={() => navigate('/app/send')}>Cancel</ButtonSecondary>
    </OnboardingCard>
  );
}
