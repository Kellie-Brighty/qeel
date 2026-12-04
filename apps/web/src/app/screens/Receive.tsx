import { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { Toast } from '../components/Toast.js';

// Sample address shown in the Figma design; replace with the real wallet address.
const ADDRESS_LABEL = '0x4Bd2…A0f9';

// "07 Receive" (node 4:1285) + "28 Receive copied" (4:1324), pulled from Figma.
// The QR is a placeholder in the design too.
export function Receive() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 3000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS_LABEL);
    } catch {
      /* clipboard unavailable: still show feedback in this sample build */
    }
    setCopied(true);
  };
  const share = () => {
    if (navigator.share) void navigator.share({ text: ADDRESS_LABEL }).catch(() => {});
    else void copy();
  };

  return (
    <AppShell>
      <div className="flex w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Receive</p>
        <p className="w-full text-[15px] text-mute">Same address on BNB Smart Chain and Elysium.</p>
        <div className="flex w-full flex-col items-center gap-2 rounded-[22px] bg-foam p-5">
          <div className="size-[220px] rounded-xl bg-white" />
          <p className="whitespace-nowrap text-[12px] text-mute">QR code placeholder</p>
          <p className="whitespace-nowrap text-[15px] font-semibold text-deep">{ADDRESS_LABEL} (sample)</p>
        </div>
        <ButtonPrimary full onClick={copy}>Copy address</ButtonPrimary>
        <ButtonSecondary full onClick={share}>Share</ButtonSecondary>
      </div>
      {copied ? <Toast title="Address copied" sub="Paste it where you need it." dot="#4f6b2f" /> : null}
    </AppShell>
  );
}
