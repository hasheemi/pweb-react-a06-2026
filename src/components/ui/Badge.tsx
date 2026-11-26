import type { ReactNode } from 'react';
import type { ApplicationStatus } from '../../types';
import { cn } from '../../utils/cn';
import { MATCH_TONE_CLASS, matchTone } from '../../utils/skillMatch';
import { STATUS_LABELS } from '../../utils/status';

export const STATUS_STYLES: Record<ApplicationStatus, string> = {
  WISHLIST: 'bg-slate-100 text-slate-600 ring-slate-200',
  APPLIED: 'bg-orange-100 text-orange-700 ring-orange-200',
  SCREENING: 'bg-cyan-100 text-cyan-700 ring-cyan-200',
  INTERVIEW: 'bg-amber-100 text-amber-800 ring-amber-200',
  OFFER: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  REJECTED: 'bg-red-100 text-red-700 ring-red-200',
  GHOSTED: 'bg-rose-100 text-rose-700 ring-rose-200',
};

const STATUS_DOT: Record<ApplicationStatus, string> = {
  WISHLIST: 'bg-slate-400',
  APPLIED: 'bg-orange-500',
  SCREENING: 'bg-cyan-500',
  INTERVIEW: 'bg-amber-500',
  OFFER: 'bg-emerald-500',
  REJECTED: 'bg-red-500',
  GHOSTED: 'bg-rose-500',
};

export function StatusBadge({
  status,
  withDot = true,
  className,
}: {
  status: ApplicationStatus;
  withDot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset',
        STATUS_STYLES[status],
        className,
      )}
    >
      {withDot ? <span className={cn('size-1.5 rounded-full', STATUS_DOT[status])} /> : null}
      {STATUS_LABELS[status]}
    </span>
  );
}

export function MatchBadge({ score, className }: { score: number; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold ring-1 ring-inset',
        MATCH_TONE_CLASS[matchTone(score)],
        className,
      )}
      title={`Skill match ${score}%`}
    >
      {score}%
    </span>
  );
}

export type BadgeTone = 'slate' | 'orange' | 'green' | 'red' | 'amber' | 'cyan';

const TONES: Record<BadgeTone, string> = {
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  orange: 'bg-orange-100 text-orange-700 ring-orange-200',
  green: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  red: 'bg-red-100 text-red-700 ring-red-200',
  amber: 'bg-amber-100 text-amber-800 ring-amber-200',
  cyan: 'bg-cyan-100 text-cyan-700 ring-cyan-200',
};

export function Badge({
  children,
  tone = 'slate',
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
