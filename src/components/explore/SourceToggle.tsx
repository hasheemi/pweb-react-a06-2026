import { Cloud, Database } from 'lucide-react';
import type { JobSource } from '../../types';
import { cn } from '../../utils/cn';

export interface SourceToggleProps {
  source: JobSource;
  onChange: (source: JobSource) => void;
  disabled?: boolean;
}

const OPTIONS: Array<{ value: JobSource; label: string; icon: typeof Cloud }> = [
  { value: 'api', label: 'API Remotive', icon: Cloud },
  { value: 'local', label: 'Fallback Lokal', icon: Database },
];

export function SourceToggle({ source, onChange, disabled = false }: SourceToggleProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Sumber Data</p>

      <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const active = source === option.value;

          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors disabled:opacity-50',
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800',
              )}
            >
              <Icon className={cn('size-3.5', active ? 'text-orange-500' : 'text-slate-400')} />
              {option.label}
            </button>
          );
        })}
      </div>

      <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
        {source === 'api'
          ? 'Mengambil lowongan software-dev dari Remotive API (butuh koneksi internet).'
          : 'Memakai data contoh lokal di /magang-fallback.json — selalu tersedia offline.'}
      </p>
    </section>
  );
}
