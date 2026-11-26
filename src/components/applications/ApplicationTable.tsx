import { Building2, Clock, Eye, Laptop, MapPin, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { Application, WorkMode } from '../../types';
import { cn } from '../../utils/cn';
import { formatDate, timeAgo } from '../../utils/format';
import { isGhostingRisk } from '../../utils/ghosting';
import { calcSkillMatch } from '../../utils/skillMatch';
import { MatchBadge, StatusBadge } from '../ui/Badge';
import { IconButton } from '../ui/IconButton';

export interface ApplicationTableProps {
  applications: Application[];
  skills: string[];
  onDelete: (app: Application) => void;
  onSimulate: (app: Application) => void;
}

const AVATAR_TONES = [
  'from-orange-400 to-rose-500',
  'from-sky-400 to-indigo-500',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-violet-400 to-fuchsia-500',
];

function toneFor(name: string): string {
  let hash = 0;
  for (const char of name) hash += char.charCodeAt(0);
  return AVATAR_TONES[hash % AVATAR_TONES.length] ?? AVATAR_TONES[0];
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

const MODE_ICON: Record<WorkMode, typeof Laptop> = {
  Remote: Laptop,
  Hybrid: MapPin,
  Onsite: Building2,
};

function ChecklistProgress({ app }: { app: Application }) {
  const total = app.checklist.length;
  const done = app.checklist.filter((item) => item.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className="w-28">
      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
        <span>
          {done}/{total}
        </span>
        <span className={percent === 100 && total > 0 ? 'text-emerald-600' : 'text-slate-400'}>
          {percent}%
        </span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={cn(
            'h-full rounded-full transition-all',
            percent === 100 && total > 0 ? 'bg-emerald-500' : 'bg-orange-500',
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function GhostingTag({ app }: { app: Application }) {
  if (!isGhostingRisk(app)) return null;
  return (
    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200">
      Rawan ghosting
    </span>
  );
}

function Actions({
  app,
  onDelete,
  onSimulate,
  onOpen,
}: {
  app: Application;
  onDelete: (app: Application) => void;
  onSimulate: (app: Application) => void;
  onOpen: () => void;
}) {
  return (
    <div className="flex items-center justify-end gap-1.5">
      <IconButton label="Lihat detail" variant="accent" onClick={onOpen}>
        <Eye className="size-4" />
      </IconButton>
      <IconButton
        label="Simulasi +15 hari"
        onClick={() => onSimulate(app)}
      >
        <Clock className="size-4" />
      </IconButton>
      <IconButton label="Hapus lamaran" variant="danger" onClick={() => onDelete(app)}>
        <Trash2 className="size-4" />
      </IconButton>
    </div>
  );
}

export function ApplicationTable({
  applications,
  skills,
  onDelete,
  onSimulate,
}: ApplicationTableProps) {
  const navigate = useNavigate();

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Work Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Skill Match</th>
                <th className="px-4 py-3">Checklist</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => {
                const ModeIcon = MODE_ICON[app.workMode];
                const match = calcSkillMatch(app.requiredSkills, skills);

                return (
                  <tr key={app.id} className="group transition-colors hover:bg-orange-50/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'grid size-9 shrink-0 place-items-center rounded-lg bg-linear-to-br text-[11px] font-black text-white',
                            toneFor(app.company),
                          )}
                          aria-hidden="true"
                        >
                          {initialsOf(app.company)}
                        </span>
                        <div className="min-w-0">
                          <Link
                            to={`/applications/${app.id}`}
                            className="block truncate font-semibold text-slate-900 hover:text-orange-600"
                          >
                            {app.company}
                          </Link>
                          <p className="truncate text-[11px] text-slate-400">
                            {app.appliedDate ? `Melamar ${formatDate(app.appliedDate)}` : 'Belum melamar'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="max-w-[220px] px-4 py-3">
                      <Link
                        to={`/applications/${app.id}`}
                        className="block truncate font-medium text-slate-800 hover:text-orange-600"
                      >
                        {app.role}
                      </Link>
                      <p className="truncate text-[11px] text-slate-400">
                        {app.requiredSkills.length > 0
                          ? app.requiredSkills.join(' · ')
                          : 'Tanpa skill spesifik'}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <ModeIcon className="size-3.5 text-slate-400" />
                        {app.workMode}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} />
                      <div>
                        <GhostingTag app={app} />
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <MatchBadge score={match} />
                    </td>

                    <td className="px-4 py-3">
                      <ChecklistProgress app={app} />
                    </td>

                    <td className="px-4 py-3">
                      <Actions
                        app={app}
                        onDelete={onDelete}
                        onSimulate={onSimulate}
                        onOpen={() => navigate(`/applications/${app.id}`)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile card stack */}
      <div className="space-y-3 md:hidden">
        {applications.map((app) => {
          const ModeIcon = MODE_ICON[app.workMode];
          const match = calcSkillMatch(app.requiredSkills, skills);

          return (
            <article key={app.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-lg bg-linear-to-br text-[11px] font-black text-white',
                      toneFor(app.company),
                    )}
                    aria-hidden="true"
                  >
                    {initialsOf(app.company)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{app.company}</p>
                    <p className="truncate text-[11px] text-slate-400">
                      diupdate {timeAgo(app.lastUpdatedAt)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={app.status} />
              </div>

              <Link
                to={`/applications/${app.id}`}
                className="mt-3 block text-sm font-semibold text-slate-800 hover:text-orange-600"
              >
                {app.role}
              </Link>

              <div className="mt-1">
                <GhostingTag app={app} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <ModeIcon className="size-3.5 text-slate-400" />
                  {app.workMode}
                </span>
                <span className="inline-flex items-center justify-end gap-1.5 text-slate-600">
                  Match <MatchBadge score={match} />
                </span>
                <span className="col-span-2 flex items-center justify-between text-slate-500">
                  <span className="font-semibold">Checklist</span>
                  <ChecklistProgress app={app} />
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-[10px] font-medium text-slate-400">
                  {app.appliedDate ? `Melamar ${formatDate(app.appliedDate)}` : 'Belum melamar'}
                </span>
                <Actions
                  app={app}
                  onDelete={onDelete}
                  onSimulate={onSimulate}
                  onOpen={() => navigate(`/applications/${app.id}`)}
                />
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
