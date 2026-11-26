import { Check, Ghost, XCircle } from 'lucide-react';
import type { ApplicationStatus } from '../../types';
import { cn } from '../../utils/cn';
import { getAllowedTransitions } from '../../utils/stateMachine';
import { PIPELINE, STATUS_LABELS } from '../../utils/status';

export function StatusMachine({ status }: { status: ApplicationStatus }) {
  const currentIndex = PIPELINE.indexOf(status);
  const allowed = getAllowedTransitions(status);
  const isFinal = allowed.length === 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Status Machine</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Transisi dijaga ketat — hanya jalur yang diizinkan yang bisa dipilih.
          </p>
        </div>
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset',
            isFinal
              ? 'bg-slate-100 text-slate-600 ring-slate-200'
              : 'bg-emerald-50 text-emerald-700 ring-emerald-200',
          )}
        >
          {isFinal ? 'Status final' : `${allowed.length} transisi tersedia`}
        </span>
      </div>

      <ol className="mt-5 flex items-start overflow-x-auto pb-1">
        {PIPELINE.map((step, index) => {
          const done = currentIndex >= 0 && index < currentIndex;
          const active = index === currentIndex;

          return (
            <li key={step} className="flex min-w-[86px] flex-1 items-start">
              <div className="flex flex-1 flex-col items-center gap-1.5">
                <span
                  className={cn(
                    'grid size-8 place-items-center rounded-full text-xs font-bold ring-2 transition-colors',
                    active
                      ? 'bg-orange-500 text-white ring-orange-200'
                      : done
                        ? 'bg-emerald-500 text-white ring-emerald-200'
                        : 'bg-white text-slate-400 ring-slate-200',
                  )}
                >
                  {done ? <Check className="size-4" /> : index + 1}
                </span>
                <span
                  className={cn(
                    'text-center text-[10px] font-bold uppercase tracking-wide',
                    active
                      ? 'text-orange-600'
                      : done
                        ? 'text-emerald-600'
                        : 'text-slate-400',
                  )}
                >
                  {STATUS_LABELS[step]}
                </span>
              </div>

              {index < PIPELINE.length - 1 ? (
                <span
                  className={cn(
                    'mt-4 h-0.5 min-w-3 flex-1 rounded-full',
                    index < currentIndex ? 'bg-emerald-400' : 'bg-slate-200',
                  )}
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      {status === 'REJECTED' ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          <XCircle className="size-4" />
          Lamaran berakhir di tahap Rejected. Tidak ada transisi lanjutan.
        </div>
      ) : null}

      {status === 'GHOSTED' ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          <Ghost className="size-4" />
          Status Ghosted — masih bisa dihidupkan kembali ke Screening.
        </div>
      ) : null}
    </section>
  );
}
