import type { OfferScore } from '../../utils/comparator';
import { cn } from '../../utils/cn';
import { formatRupiah } from '../../utils/format';
import { Badge } from '../ui/Badge';

export interface ComparisonTableProps {
  left: OfferScore;
  right: OfferScore;
  recommendedId: string | null;
  tie: boolean;
}

export function ComparisonTable({ left, right, recommendedId, tie }: ComparisonTableProps) {
  const leftBest = !tie && recommendedId === left.app.id;
  const rightBest = !tie && recommendedId === right.app.id;

  const rows: Array<{ label: string; left: string; right: string; emphasis?: boolean }> = [
    {
      label: 'Salary Offer',
      left: formatRupiah(left.app.salaryOffer),
      right: formatRupiah(right.app.salaryOffer),
    },
    { label: 'Work Mode', left: left.app.workMode, right: right.app.workMode },
    {
      label: 'Skill Match',
      left: `${left.skillMatch}%`,
      right: `${right.skillMatch}%`,
    },
    {
      label: 'Normalized Salary',
      left: `${Math.round(left.normalizedSalary * 100)}%`,
      right: `${Math.round(right.normalizedSalary * 100)}%`,
    },
    {
      label: 'Mode Score',
      left: String(left.modeScore),
      right: String(right.modeScore),
    },
    {
      label: 'Skill Wajib',
      left: left.app.requiredSkills.join(', ') || '—',
      right: right.app.requiredSkills.join(', ') || '—',
    },
    {
      label: 'Skor Akhir',
      left: `${left.score.toFixed(1)} poin`,
      right: `${right.score.toFixed(1)} poin`,
      emphasis: true,
    },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="w-[28%] px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Kriteria
              </th>

              <th
                className={cn(
                  'px-4 py-3 text-left align-top transition-colors',
                  leftBest && 'bg-emerald-50',
                )}
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Offer A
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{left.app.company}</p>
                <p className="text-[11px] font-medium text-slate-500">{left.app.role}</p>
                {leftBest ? (
                  <span className="mt-1.5 inline-flex rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    Rekomendasi Terbaik
                  </span>
                ) : null}
              </th>

              <th
                className={cn(
                  'px-4 py-3 text-left align-top transition-colors',
                  rightBest && 'bg-emerald-50',
                )}
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Offer B
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{right.app.company}</p>
                <p className="text-[11px] font-medium text-slate-500">{right.app.role}</p>
                {rightBest ? (
                  <span className="mt-1.5 inline-flex rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    Rekomendasi Terbaik
                  </span>
                ) : null}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.label} className={cn(row.emphasis && 'bg-slate-50/60')}>
                <td className="px-4 py-3 text-xs font-semibold text-slate-500">{row.label}</td>
                <td
                  className={cn(
                    'px-4 py-3 text-sm text-slate-700',
                    row.emphasis && 'font-bold text-slate-900',
                    leftBest && 'bg-emerald-50/50',
                  )}
                >
                  {row.left}
                </td>
                <td
                  className={cn(
                    'px-4 py-3 text-sm text-slate-700',
                    row.emphasis && 'font-bold text-slate-900',
                    rightBest && 'bg-emerald-50/50',
                  )}
                >
                  {row.right}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3">
        <p className="text-[11px] leading-relaxed text-slate-500">
          Skor = 50% salary ternormalisasi + 25% work mode (Remote 100 / Hybrid 75 / Onsite 50) +
          25% skill match.
        </p>
        {tie ? <Badge tone="amber">Skor imbang</Badge> : null}
      </div>
    </div>
  );
}
