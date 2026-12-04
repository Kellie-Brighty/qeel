import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { InfoCard, InfoHeading } from '../components/InfoCard.js';
import { ListRow } from '../components/ListRow.js';

// "08 Recovery" (node 1:532), pulled from Figma. Sample guardian state.
// NOTE: Figma's sub-label says "Holdfast wallet" (old name); shown as Qeel.
export function Recovery() {
  const navigate = useNavigate();
  const add = () => navigate('/app/recovery/add-guardian');
  return (
    <AppShell>
      <p className="font-heading mb-6 text-[28px] font-bold text-deep">If you lose your device</p>
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <div className="flex w-full flex-col gap-4 lg:w-[620px]">
          <p className="w-full text-[15px] text-mute">Any 2 of your 3 guardians can restore access after 48 hours.</p>
          <div className="flex w-full flex-col">
            <ListRow title="Guardian 1" sub="Qeel wallet" value="Ready" />
            <ListRow title="Guardian 2" sub="Qeel wallet" value="Ready" />
            <button type="button" className="text-left" onClick={add}>
              <ListRow title="Guardian 3" sub="Not added yet" value="Add" />
            </button>
          </div>
          <ButtonPrimary onClick={add}>Add guardian</ButtonPrimary>
        </div>
        <div className="flex flex-1 flex-col gap-4">
          <InfoCard tone="chip" pad="lg">
            <InfoHeading>You stay in control</InfoHeading>
            <p className="w-full text-[15px] text-deep">You can cancel any recovery during the 48 hours.</p>
          </InfoCard>
          <InfoCard pad="lg">
            <InfoHeading>24-word backup</InfoHeading>
            <p className="w-full text-[15px] text-danger">Not written down yet.</p>
            <ButtonSecondary onClick={() => navigate('/onboarding/backup')}>Back up now</ButtonSecondary>
          </InfoCard>
        </div>
      </div>
    </AppShell>
  );
}
