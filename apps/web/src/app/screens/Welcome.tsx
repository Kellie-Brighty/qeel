import { useNavigate } from 'react-router-dom';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';

// "01 Welcome" (node 1:373).
export function Welcome() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-stretch">
      <div className="flex w-[760px] flex-col items-start justify-center gap-6 bg-deep px-24">
        <p className="font-heading text-[56px] font-bold leading-none text-white">Built for tomorrow.</p>
        <p className="text-[15px] text-foam">
          A wallet built to resist tomorrow's computers. Works on BNB Smart Chain and Elysium.
        </p>
        <ButtonPrimary onClick={() => navigate('/onboarding/secure')}>Create my wallet</ButtonPrimary>
        <ButtonSecondary className="border-foam text-foam" onClick={() => navigate('/onboarding/unlock')}>
          I already have one
        </ButtonSecondary>
      </div>
      <div className="flex flex-1 items-center justify-center bg-foam">
        <img src="/app-icons/logo-mark-large.svg" alt="" className="size-[300px]" />
      </div>
    </div>
  );
}
