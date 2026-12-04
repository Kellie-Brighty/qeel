import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { useWallet } from '../walletState.js';

// "11 Add guardians" (node 4:953). Guardian contract wiring (ERC-7913
// address entry, on-chain proposeGuardianChange) is later phase — this
// records the count for the "All set" summary.
export function AddGuardians() {
  const navigate = useNavigate();
  const { guardianCount, addGuardian } = useWallet();

  return (
    <OnboardingCard step="Step 3 of 3">
      <CardTitle>Add guardians</CardTitle>
      <CardBody>Two of three guardians can recover your wallet after a 48-hour wait.</CardBody>
      <div className="flex w-full flex-col gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex w-full items-center justify-between rounded-[22px] bg-foam p-5 text-[15px]">
            <span className="font-semibold text-deep">Guardian {i + 1}</span>
            <span className="text-mute">{i < guardianCount ? 'Added' : 'Not added'}</span>
          </div>
        ))}
      </div>
      <ButtonSecondary full disabled={guardianCount >= 3} onClick={addGuardian}>
        Add a guardian
      </ButtonSecondary>
      <ButtonPrimary full onClick={() => navigate('/onboarding/all-set')}>
        Continue
      </ButtonPrimary>
    </OnboardingCard>
  );
}
