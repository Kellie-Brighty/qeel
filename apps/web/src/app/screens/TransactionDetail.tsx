import { AppShell } from '../components/AppShell.js';
import { ButtonSecondary } from '../components/Button.js';
import { ListRow } from '../components/ListRow.js';

// "30 Transaction detail" (node 4:1401), pulled from Figma. Sample data.
export function TransactionDetail() {
  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Sent</p>
        <p className="font-heading w-full text-[40px] font-bold text-deep sm:text-[56px]">-15.00 USDT</p>
        <div className="flex w-full flex-col">
          <ListRow title="To" sub="0x7a3F…91cE (sample)" value="" />
          <ListRow title="Network" sub="BNB Smart Chain" value="" />
          <ListRow title="Network fee" sub="Sample" value="$0.12" />
          <ListRow title="Status" sub="Confirmed" value="" />
        </div>
        {/* TODO: link to the chain explorer once real tx hashes exist. */}
        <ButtonSecondary full>View on explorer</ButtonSecondary>
      </div>
    </AppShell>
  );
}
