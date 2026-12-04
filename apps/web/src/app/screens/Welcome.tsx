import { useNavigate } from 'react-router-dom';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';

// "01 Welcome" (Desktop: 1:373, Mobile: 1:153).
export function Welcome() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen flex-col items-stretch bg-deep lg:flex-row">
      <div className="flex flex-1 flex-col items-start justify-center gap-4 bg-deep px-6 pt-12 pb-8 lg:w-[760px] lg:flex-none lg:gap-6 lg:px-24">
        <div className="flex-1 lg:hidden" />
        <img src="/app-icons/logo-mark-large.svg" alt="" className="size-[120px] shrink-0 lg:hidden" />
        <p className="font-heading text-[48px] font-bold leading-none text-white sm:text-[56px]">
          Built for tomorrow.
        </p>
        <p className="text-[15px] text-foam">
          A wallet built to resist tomorrow's computers. Works on BNB Smart Chain and Elysium.
        </p>
        <div className="flex-1 lg:hidden" />
        <ButtonPrimary onClick={() => navigate('/onboarding/secure')}>Create my wallet</ButtonPrimary>
        <ButtonSecondary className="border-foam text-foam" onClick={() => navigate('/onboarding/unlock')}>
          I already have one
        </ButtonSecondary>
      </div>
      <div className="hidden flex-1 items-center justify-center bg-foam lg:flex">
        <img src="/app-icons/logo-mark-large.svg" alt="" className="size-[300px]" />
      </div>
    </div>
  );
}
