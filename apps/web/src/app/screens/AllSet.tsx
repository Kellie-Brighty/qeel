import { useNavigate } from 'react-router-dom';
import { OnboardingCard, CardTitle, CardBody } from '../components/OnboardingCard.js';
import { ButtonPrimary } from '../components/Button.js';

// "12 All set" (node 4:966).
export function AllSet() {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>All set.</CardTitle>
      <CardBody>Your wallet is ready on BNB Smart Chain and Elysium.</CardBody>
      <ButtonPrimary full onClick={() => navigate('/app')}>
        Go to my wallet
      </ButtonPrimary>
    </OnboardingCard>
  );
}
