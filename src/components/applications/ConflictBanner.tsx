import { AlertTriangle } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { conflictLabel, findConflicts } from '../../utils/conflict';

/**
 * Banner bentrok interview. Ditempatkan global di AppLayout agar tetap
 * tampil meskipun filter di War Room sedang aktif.
 */
export function ConflictBanner() {
  const { applications } = useApp();
  const conflicts = useMemo(() => findConflicts(applications), [applications]);

  if (conflicts.length === 0) return null;

  return (
    <div
      role="alert"
      className="border-b border-amber-200 bg-amber-50/90 px-4 py-3 sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex w-full max-w-7xl items-start gap-3">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-600">
          <AlertTriangle className="size-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-amber-900">
            Jadwal Interview Bentrok
            <span className="ml-2 rounded-full bg-amber-200/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
              {conflicts.length} pasang
            </span>
          </p>

          <ul className="mt-1 space-y-1">
            {conflicts.map((conflict) => (
              <li key={`${conflict.a.id}-${conflict.b.id}`} className="text-xs text-amber-800">
                <Link
                  to={`/applications/${conflict.a.id}`}
                  className="font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-950"
                >
                  {conflictLabel(conflict.a)}
                </Link>
                <span className="px-1">vs</span>
                <Link
                  to={`/applications/${conflict.b.id}`}
                  className="font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-950"
                >
                  {conflictLabel(conflict.b)}
                </Link>
                <span className="ml-1 font-medium text-amber-700">
                  — selisih {conflict.diffMinutes} menit
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
