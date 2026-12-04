import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell.js';
import { ListRow } from '../components/ListRow.js';

// "29 Activity" (node 4:1365), pulled from Figma. Sample data until
// GET /data/activity/:chain/:address is wired in.
export function Activity() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Activity</p>
        <div className="flex w-full flex-col">
          <ListRow title="Received" sub="Today · Elysium" value="+$20.00" />
          <button type="button" className="text-left" onClick={() => navigate('/app/activity/detail')}>
            <ListRow title="Sent" sub="Yesterday · BNB Smart Chain" value="-$15.00" />
          </button>
          <ListRow title="Guardian added" sub="Monday" value="Done" />
          <ListRow title="Sent" sub="Last week · Failed" value="$0.00" />
        </div>
        <p className="w-full text-[15px] text-mute">Sample data</p>
      </div>
    </AppShell>
  );
}
