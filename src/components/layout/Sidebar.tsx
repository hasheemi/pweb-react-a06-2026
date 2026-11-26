import {
  Briefcase,
  CircleAlert,
  Compass,
  Inbox,
  LifeBuoy,
  Scale,
  Sparkles,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../utils/cn';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Compass;
  end?: boolean;
}

const MAIN_NAV: NavItem[] = [
  { to: '/', label: 'Overview', icon: Compass, end: true },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/compare', label: 'Compare', icon: Scale },
];

const OTHERS_NAV: Array<{ label: string; icon: typeof Inbox }> = [
  { label: 'Requests', icon: Inbox },
  { label: 'Issues', icon: CircleAlert },
  { label: 'Support', icon: LifeBuoy },
];

export interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-300 transition-transform duration-300 ease-out lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Navigasi utama"
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-white/5 px-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-orange-500 text-sm font-black text-white shadow-lg shadow-orange-500/30">
              A
            </span>
            <div className="leading-tight">
              <p className="text-base font-bold tracking-tight text-white">AWM</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
                Magang War Room
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup sidebar"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Menu
          </p>
          <ul className="space-y-1">
            {MAIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                        isActive
                          ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={cn(
                            'size-[18px] shrink-0',
                            isActive ? 'text-white' : 'text-slate-400 group-hover:text-white',
                          )}
                        />
                        {item.label}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <p className="mt-7 px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Others
          </p>
          <ul className="space-y-1">
            {OTHERS_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    disabled
                    title="Segera hadir"
                    className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 opacity-60"
                  >
                    <Icon className="size-[18px] shrink-0" />
                    {item.label}
                    <span className="ml-auto rounded-full bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-400">
                      Soon
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-7 rounded-2xl border border-white/5 bg-linear-to-br from-slate-800 to-slate-900 p-4">
            <Sparkles className="size-5 text-orange-400" />
            <p className="mt-2 text-xs font-semibold text-white">Jaga momentum</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Follow up lamaran yang sudah lewat 14 hari sebelum rawan ghosting.
            </p>
          </div>
        </nav>

        <div className="border-t border-white/5 p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <span className="grid size-9 place-items-center rounded-full bg-linear-to-br from-orange-400 to-orange-600 text-sm font-bold text-white">
              K
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-white">Kapten</p>
              <p className="truncate text-[11px] text-slate-400">Magang Hunter</p>
            </div>
            <span className="ml-auto size-2 rounded-full bg-emerald-400 ring-4 ring-emerald-400/10" />
          </div>
        </div>
      </aside>
    </>
  );
}
