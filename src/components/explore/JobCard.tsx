import { BookmarkPlus, Check, MapPin, Wallet } from 'lucide-react';
import type { JobListing } from '../../types';
import { cn } from '../../utils/cn';
import { Badge, MatchBadge } from '../ui/Badge';
import { Button } from '../ui/Button';

export interface JobCardProps {
  job: JobListing;
  match: number;
  saved: boolean;
  onSave: () => void;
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

export function JobCard({ job, match, saved, onSave }: JobCardProps) {
  const visibleTags = job.tags.slice(0, 4);
  const remaining = job.tags.length - visibleTags.length;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-br text-sm font-black text-white shadow-sm',
            toneFor(job.company_name),
          )}
          aria-hidden="true"
        >
          {initialsOf(job.company_name)}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900">
            {job.title}
          </h3>
          <p className="mt-0.5 truncate text-xs font-medium text-slate-500">{job.company_name}</p>
        </div>

        <MatchBadge score={match} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{job.candidate_required_location}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Wallet className="size-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{job.salary}</span>
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Badge tone="slate">{job.category}</Badge>
        {visibleTags.map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-inset ring-slate-200"
          >
            {tag}
          </span>
        ))}
        {remaining > 0 ? (
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
            +{remaining}
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex-1" />

      <Button
        variant={saved ? 'outline' : 'primary'}
        size="sm"
        fullWidth
        disabled={saved}
        onClick={onSave}
        leftIcon={saved ? <Check className="size-3.5" /> : <BookmarkPlus className="size-3.5" />}
      >
        {saved ? 'Sudah Dilamar' : 'Simpan ke Wishlist'}
      </Button>
    </article>
  );
}
