import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useWallet } from '../walletState.js';
import { useSignedIn } from '../signedInState.js';
import { ConfirmModal } from './ConfirmModal.js';

const SIDEBAR_NAV = [
  { to: '/app', label: 'Home' },
  { to: '/app/send', label: 'Send' },
  { to: '/app/receive', label: 'Receive' },
  // { to: '/app/activity', label: 'Activity' }, // Activity history isn't working right now — hidden until it is.
  { to: '/app/recovery', label: 'Recovery' },
  { to: '/app/settings', label: 'Settings' },
];

// Mobile "Nav/Tab bar" (node 4:139): 4 primary tabs inside a 60px foam pill.
const MOBILE_TABS = [
  { to: '/app', label: 'Home' },
  // { to: '/app/activity', label: 'Activity' }, // Activity history isn't working right now — hidden until it is.
  { to: '/app/recovery', label: 'Recovery' },
  { to: '/app/settings', label: 'Settings' },
];

// Desktop "04 Home" Sidebar + Mobile "Nav/Tab bar" (node 4:139).
export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { reset } = useWallet();
  const { lock, isUnlocked } = useSignedIn();
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  const logout = () => {
    lock();
    reset();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row lg:items-start">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col gap-1.5 bg-foam px-6 py-8 lg:flex">
        <div className="mb-4 flex items-center gap-2.5">
          <img src="/app-icons/logo-mark.svg" alt="" className="size-9" />
          <span className="font-heading text-[28px] font-bold text-deep">Qeel</span>
        </div>
        {SIDEBAR_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/app'}
            className={({ isActive }) =>
              `w-full rounded-xl px-4 py-3 text-[15px] font-semibold ${isActive ? 'bg-chip text-kelp' : 'text-mute'}`
            }
          >
            {item.label}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setConfirmingLogout(true)}
          className="mt-auto w-full cursor-pointer rounded-xl px-4 py-3 text-left text-[15px] font-semibold text-mute transition-colors hover:bg-chip hover:text-deep"
        >
          Log out
        </button>
      </aside>

      <main className="w-full flex-1 px-6 pt-10 pb-28 lg:px-14 lg:py-12">
        <div className="mb-5 flex items-center justify-between lg:hidden">
          <div className="flex items-center gap-2.5">
            <img src="/app-icons/logo-mark.svg" alt="" className="size-9" />
            <span className="font-heading text-[28px] font-bold text-deep">Qeel</span>
          </div>
          <button
            type="button"
            onClick={() => setConfirmingLogout(true)}
            className="cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-semibold text-mute transition-colors hover:bg-foam hover:text-deep"
          >
            Log out
          </button>
        </div>
        {!isUnlocked ? (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl bg-foam px-5 py-3.5">
            <p className="text-[14px] font-semibold text-deep">Wallet locked</p>
            <button
              type="button"
              onClick={() => navigate('/onboarding/unlock')}
              className="cursor-pointer rounded-full bg-chip px-4 py-1.5 text-[13px] font-semibold text-kelp"
            >
              Unlock
            </button>
          </div>
        ) : null}
        {children}
      </main>

      <nav
        aria-label="Primary"
        className="fixed inset-x-6 bottom-5 z-20 mx-auto flex h-[60px] max-w-[420px] items-center justify-between rounded-[30px] bg-foam px-5 text-[15px] font-semibold shadow-[0_8px_20px_rgba(14,42,43,0.08)] lg:hidden"
      >
        {MOBILE_TABS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/app'}
            className={({ isActive }) =>
              `whitespace-nowrap transition-colors ${isActive ? 'text-kelp' : 'text-deep/75'}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {confirmingLogout ? (
        <ConfirmModal
          title="Log out?"
          body="You'll need your passphrase to unlock again."
          confirmLabel="Log out"
          onConfirm={logout}
          onCancel={() => setConfirmingLogout(false)}
        />
      ) : null}
    </div>
  );
}
