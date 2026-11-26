import { Ghost, RotateCcw, Search } from 'lucide-react';
import type { ApplicationStatus } from '../../types';
import { cn } from '../../utils/cn';
import { STATUS_LABELS, STATUS_OPTIONS } from '../../utils/status';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

export type AppSortBy = 'updated-desc' | 'company-asc' | 'match-desc' | 'status-flow';
export type StatusFilter = ApplicationStatus | 'all';

export interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  ghostingOnly: boolean;
  onGhostingChange: (value: boolean) => void;
  ghostingCount: number;
  sortBy: AppSortBy;
  onSortChange: (value: AppSortBy) => void;
  visible: number;
  total: number;
  onReset: () => void;
}

export function FilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  ghostingOnly,
  onGhostingChange,
  ghostingCount,
  sortBy,
  onSortChange,
  visible,
  total,
  onReset,
}: FilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari perusahaan, role, atau skill…"
          leftIcon={<Search className="size-4" />}
          aria-label="Cari lamaran"
          containerClassName="flex-1"
        />

        <Select
          value={status}
          onChange={(event) => onStatusChange(event.target.value as StatusFilter)}
          aria-label="Filter status"
          containerClassName="lg:w-44"
        >
          <option value="all">Semua status</option>
          {STATUS_OPTIONS.map((item) => (
            <option key={item} value={item}>
              {STATUS_LABELS[item]}
            </option>
          ))}
        </Select>

        <Select
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value as AppSortBy)}
          aria-label="Urutkan lamaran"
          containerClassName="lg:w-52"
        >
          <option value="updated-desc">Terakhir diupdate</option>
          <option value="company-asc">Perusahaan A–Z</option>
          <option value="match-desc">Skill match tertinggi</option>
          <option value="status-flow">Urut pipeline</option>
        </Select>

        <button
          type="button"
          onClick={() => onGhostingChange(!ghostingOnly)}
          aria-pressed={ghostingOnly}
          className={cn(
            'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold transition-colors',
            ghostingOnly
              ? 'border-rose-200 bg-rose-100 text-rose-700'
              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50',
          )}
        >
          <Ghost className="size-4" />
          Rawan Ghosting
          <span
            className={cn(
              'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
              ghostingOnly ? 'bg-rose-200 text-rose-800' : 'bg-slate-100 text-slate-500',
            )}
          >
            {ghostingCount}
          </span>
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          Menampilkan <span className="font-semibold text-slate-700">{visible}</span> dari{' '}
          <span className="font-semibold text-slate-700">{total}</span> lamaran
        </span>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
        >
          <RotateCcw className="size-3.5" />
          Reset filter
        </button>
      </div>
    </div>
  );
}
