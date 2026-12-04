import { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell.js';
import { ButtonPrimary, ButtonSecondary } from '../components/Button.js';
import { Toast } from '../components/Toast.js';
import { copyText } from '../copyText.js';
import { ACTIVE_CHAIN, useAccountAddress } from '../useWalletData.js';
import { CHAINS } from '../chains.js';

// "07 Receive" (node 4:1285) + "28 Receive copied" (4:1324), pulled from Figma.
// QR rendering isn't built yet (no QR library wired in — a real one would
// need a new dependency, not added without asking first); the address
// itself is real.
export function Receive() {
  const { address, loading } = useAccountAddress();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 3000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    if (address && (await copyText(address))) setCopied(true);
  };
  const share = () => {
    if (address && navigator.share) void navigator.share({ text: address }).catch(() => {});
    else void copy();
  };

  return (
    <AppShell>
      <div className="flex w-full max-w-[560px] flex-col gap-4">
        <p className="font-heading w-full text-[28px] font-bold text-deep">Receive</p>
        <p className="w-full text-[15px] text-mute">Your address on {CHAINS[ACTIVE_CHAIN].displayName}.</p>
        <div className="flex w-full flex-col items-center gap-2 rounded-[22px] bg-foam p-5">
          <div className="flex size-[220px] items-center justify-center rounded-xl bg-white p-4 text-center">
            <p className="text-[12px] text-mute">QR code not built yet — copy the address below.</p>
          </div>
          <p className="whitespace-nowrap break-all text-center text-[15px] font-semibold text-deep">
            {loading ? 'Loading your address...' : address ?? 'Unlock your wallet to see your address.'}
          </p>
        </div>
        <ButtonPrimary full disabled={!address} onClick={copy}>
          Copy address
        </ButtonPrimary>
        <ButtonSecondary full disabled={!address} onClick={share}>
          Share
        </ButtonSecondary>
      </div>
      {copied ? <Toast title="Address copied" sub="Paste it where you need it." dot="#4f6b2f" /> : null}
    </AppShell>
  );
}
