import { useNavigate } from 'react-router-dom';
import { ButtonSecondary } from '../components/Button.js';
import { CardBody, CardTitle, OnboardingCard } from '../components/OnboardingCard.js';

// "22 Scan QR" (node 4:1123), pulled from Figma. The camera view is a
// placeholder block in the design; real scanning is not wired.
export function ScanQr() {
  const navigate = useNavigate();
  return (
    <OnboardingCard>
      <CardTitle>Scan address</CardTitle>
      <div className="h-[280px] w-full rounded-[22px] bg-deep" />
      <CardBody>Point at a QR code.</CardBody>
      <ButtonSecondary full onClick={() => navigate('/app/send')}>Paste instead</ButtonSecondary>
    </OnboardingCard>
  );
}
