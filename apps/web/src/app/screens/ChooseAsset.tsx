import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ListRow } from '../components/ListRow.js';

const ASSETS = [
  { title: 'BNB', sub: 'BNB Smart Chain', value: '$214.60' },
  { title: 'HYPE', sub: 'Elysium', value: '$168.20' },
  { title: 'USDT', sub: 'BNB Smart Chain', value: '$100.00' },
];

// "23 Choose asset" (node 4:1130), pulled from Figma. Sample balances.
export function ChooseAsset() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">What do you want to send?</p>
        <div className="flex w-full flex-col">
          {ASSETS.map((a) => (
            <button key={a.title} type="button" className="text-left" onClick={() => navigate('/app/send')}>
              <ListRow {...a} />
            </button>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
