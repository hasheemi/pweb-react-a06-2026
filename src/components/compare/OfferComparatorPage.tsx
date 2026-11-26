import { Scale, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { scoreOffers } from '../../utils/comparator';
import { formatRupiah } from '../../utils/format';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { ComparisonTable } from './ComparisonTable';

export function OfferComparatorPage() {
  const { applications, kaptenSkills } = useApp();
  const navigate = useNavigate();

  const offers = useMemo(
    () => applications.filter((app) => app.status === 'OFFER'),
    [applications],
  );
  const scores = useMemo(() => scoreOffers(offers, kaptenSkills), [offers, kaptenSkills]);

  const [leftId, setLeftId] = useState<string | null>(null);
  const [rightId, setRightId] = useState<string | null>(null);

  const effectiveLeftId =
    leftId && scores.some((score) => score.app.id === leftId)
      ? leftId
      : (scores[0]?.app.id ?? '');

  const effectiveRightId =
    rightId &&
    rightId !== effectiveLeftId &&
    scores.some((score) => score.app.id === rightId)
      ? rightId
      : (scores.find((score) => score.app.id !== effectiveLeftId)?.app.id ?? '');

  const left = scores.find((score) => score.app.id === effectiveLeftId);
  const right = scores.find((score) => score.app.id === effectiveRightId);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-500">
            Decision
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Offer Comparator
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Bandingkan offer dengan skor berbobot: gaji, work mode, dan kecocokan skill.
          </p>
        </div>
        <Badge tone={offers.length >= 2 ? 'green' : 'amber'}>
          {offers.length} offer tersedia
        </Badge>
      </header>

      {offers.length < 2 || !left || !right ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-amber-100 text-amber-600">
            <Trophy className="size-6" />
          </span>
          <h2 className="mt-3 text-sm font-bold text-slate-900">Butuh minimal 2 offer</h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
            Saat ini ada {offers.length} lamaran berstatus Offer. Pindahkan lamaran lain ke Offer
            lewat halaman detail agar bisa dibandingkan.
          </p>
          <Button className="mt-4" onClick={() => navigate('/applications')}>
            Buka War Room
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-end">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <Select
                label="Offer A"
                value={effectiveLeftId}
                onChange={(event) => setLeftId(event.target.value)}
              >
                {scores.map((score) => (
                  <option
                    key={score.app.id}
                    value={score.app.id}
                    disabled={score.app.id === effectiveRightId}
                  >
                    {score.app.company} — {score.app.role}
                  </option>
                ))}
              </Select>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">{formatRupiah(left.app.salaryOffer)}</span>
                <span className="font-bold text-slate-900">{left.score.toFixed(1)} poin</span>
              </div>
            </div>

            <div className="hidden justify-center pb-4 lg:flex">
              <span className="grid size-10 place-items-center rounded-full bg-slate-900 text-white shadow-lg">
                <Scale className="size-5" />
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <Select
                label="Offer B"
                value={effectiveRightId}
                onChange={(event) => setRightId(event.target.value)}
              >
                {scores.map((score) => (
                  <option
                    key={score.app.id}
                    value={score.app.id}
                    disabled={score.app.id === effectiveLeftId}
                  >
                    {score.app.company} — {score.app.role}
                  </option>
                ))}
              </Select>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">{formatRupiah(right.app.salaryOffer)}</span>
                <span className="font-bold text-slate-900">{right.score.toFixed(1)} poin</span>
              </div>
            </div>
          </div>

          <ComparisonTable
            left={left}
            right={right}
            tie={left.score === right.score}
            recommendedId={
              left.score === right.score
                ? null
                : left.score > right.score
                  ? left.app.id
                  : right.app.id
            }
          />

          <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
            <p className="text-xs font-bold text-orange-900">Cara baca skor</p>
            <p className="mt-1 text-xs leading-relaxed text-orange-800">
              Salary dinormalisasi terhadap offer dengan gaji tertinggi, lalu bobot 50%. Work mode
              memberi 25% (Remote 100, Hybrid 75, Onsite 50). Skill match dihitung dari profil
              skill kamu dengan bobot 25%. Skor lebih tinggi = kombinasi lebih menarik.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
