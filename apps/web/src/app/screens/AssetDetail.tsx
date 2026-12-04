import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { ListRow } from '../components/ListRow.js';

// "31 Asset detail" (node 4:1439), pulled from Figma (USDT sample only).
export function AssetDetail() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">USDT</p>
        <p className="font-heading w-full text-[40px] font-bold text-deep sm:text-[56px]">100.00</p>
        <p className="w-full text-[15px] text-mute">BNB Smart Chain · sample</p>
        <ButtonPrimary full onClick={() => navigate('/app/send')}>Send</ButtonPrimary>
        <ButtonSecondary full onClick={() => navigate('/app/receive')}>Receive</ButtonSecondary>
        <div className="flex w-full flex-col">
          <ListRow title="Received" sub="Today" value="+20.00" />
          <ListRow title="Sent" sub="Yesterday" value="-15.00" />
        </div>
      </div>
    </AppShell>
  );
}
