import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

const NAV = [
  { to: '/app', label: 'Home' },
  { to: '/app/send', label: 'Send' },
  { to: '/app/receive', label: 'Receive' },
  { to: '/app/activity', label: 'Activity' },
  { to: '/app/recovery', label: 'Recovery' },
  { to: '/app/settings', label: 'Settings' },
];

// "04 Home" Sidebar frame, reused across every signed-in screen.
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-start bg-white">
      <aside className="flex h-screen w-[248px] shrink-0 flex-col gap-1.5 bg-foam px-6 py-8">
        <div className="mb-4 flex items-center gap-2.5">
          <img src="/app-icons/logo-mark.svg" alt="" className="size-9" />
          <span className="font-heading text-[28px] font-bold text-deep">Qeel</span>
        </div>
        {NAV.map((item) => (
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
      </aside>
      <main className="flex-1 px-14 py-12">{children}</main>
    </div>
  );
}
