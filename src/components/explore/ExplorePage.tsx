import {
  ArrowUpDown,
  Briefcase,
  CloudOff,
  Database,
  Ghost,
  Inbox,
  RefreshCw,
  Search,
  SlidersHorizontal,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useDebounce } from '../../hooks/useDebounce';
import { fetchJobs } from '../../services/jobService';
import type { JobListing, JobSource, WorkMode } from '../../types';
import { isGhostingRisk } from '../../utils/ghosting';
import { calcSkillMatch } from '../../utils/skillMatch';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { StatCard } from '../ui/StatCard';
import { Toast } from '../ui/Toast';
import { JobCard } from './JobCard';
import { SkillProfile } from './SkillProfile';
import { SourceToggle } from './SourceToggle';

type SortBy = 'match-desc' | 'match-asc' | 'title-asc';

function inferWorkMode(job: JobListing): WorkMode {
  const location = job.candidate_required_location.toLowerCase();
  if (location.includes('hybrid')) return 'Hybrid';
  if (location.includes('onsite') || location.includes('on-site')) return 'Onsite';
  return 'Remote';
}

export function ExplorePage() {
  const { applications, kaptenSkills, addApplication, addSkill, removeSkill, isDuplicate } =
    useApp();

  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<JobSource>('api');
  const [reloadKey, setReloadKey] = useState(0);

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortBy>('match-desc');
  const [notice, setNotice] = useState<string | null>(null);

  const debouncedKeyword = useDebounce(keyword, 400);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchJobs(source, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setJobs(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setJobs([]);
        setError(err instanceof Error ? err.message : 'Gagal memuat lowongan.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [source, reloadKey]);

  const stats = useMemo(() => {
    const total = applications.length;
    const responded = applications.filter((app) => app.status !== 'WISHLIST').length;
    const interviews = applications.filter((app) => app.status === 'INTERVIEW').length;
    const offers = applications.filter((app) => app.status === 'OFFER').length;
    const ghosting = applications.filter((app) => isGhostingRisk(app)).length;

    return {
      total,
      responded,
      interviews,
      offers,
      ghosting,
      responseRate: total > 0 ? Math.round((responded / total) * 100) : 0,
      interviewRate: total > 0 ? Math.round((interviews / total) * 100) : 0,
    };
  }, [applications]);

  const enrichedJobs = useMemo(
    () =>
      jobs.map((job) => ({
        job,
        match: calcSkillMatch(job.tags, kaptenSkills),
      })),
    [jobs, kaptenSkills],
  );

  const categories = useMemo(
    () => Array.from(new Set(jobs.map((job) => job.category).filter(Boolean))).sort(),
    [jobs],
  );

  const visibleJobs = useMemo(() => {
    const query = debouncedKeyword.trim().toLowerCase();

    const filtered = enrichedJobs.filter(({ job }) => {
      const haystack = [
        job.title,
        job.company_name,
        job.category,
        job.candidate_required_location,
        ...job.tags,
      ]
        .join(' ')
        .toLowerCase();

      const matchesKeyword = query.length === 0 || haystack.includes(query);
      const matchesCategory = category === 'all' || job.category === category;

      return matchesKeyword && matchesCategory;
    });

    return filtered.sort((left, right) => {
      if (sortBy === 'match-desc') return right.match - left.match || left.job.title.localeCompare(right.job.title);
      if (sortBy === 'match-asc') return left.match - right.match || left.job.title.localeCompare(right.job.title);
      return left.job.title.localeCompare(right.job.title);
    });
  }, [enrichedJobs, debouncedKeyword, category, sortBy]);

  const closeNotice = useCallback(() => setNotice(null), []);

  const handleSave = (job: JobListing) => {
    if (isDuplicate(job.company_name, job.title)) return;

    addApplication({
      company: job.company_name,
      role: job.title,
      workMode: inferWorkMode(job),
      status: 'WISHLIST',
      requiredSkills: job.tags,
    });

    setNotice(`${job.title} di ${job.company_name} masuk ke Wishlist.`);
  };

  const resetFilters = () => {
    setKeyword('');
    setCategory('all');
    setSortBy('match-desc');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-500">
            Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Pantau pipeline lamaran dan temukan lowongan yang paling cocok dengan skill kamu.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500 shadow-sm">
          <span className="text-base font-bold text-slate-900">{applications.length}</span>{' '}
          lamaran tercatat
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Total Lamaran"
          value={stats.total}
          subtitle={`${stats.responded} sudah diproses`}
          icon={<Briefcase className="size-4" />}
          tone="orange"
        />
        <StatCard
          label="Response Rate"
          value={`${stats.responseRate}%`}
          subtitle="status ≥ Applied"
          icon={<TrendingUp className="size-4" />}
          tone="sky"
        />
        <StatCard
          label="Interview Rate"
          value={`${stats.interviewRate}%`}
          subtitle={`${stats.interviews} di tahap interview`}
          icon={<Users className="size-4" />}
          tone="amber"
        />
        <StatCard
          label="Rawan Ghosting"
          value={stats.ghosting}
          subtitle="> 14 hari tanpa update"
          icon={<Ghost className="size-4" />}
          tone="rose"
        />
        <StatCard
          label="Total Offer"
          value={stats.offers}
          subtitle="siap dibandingkan"
          icon={<Trophy className="size-4" />}
          tone="emerald"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <SkillProfile skills={kaptenSkills} onAdd={addSkill} onRemove={removeSkill} />
          <SourceToggle source={source} onChange={setSource} />
        </aside>

        <section className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
              <Input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Cari posisi, perusahaan, atau skill…"
                leftIcon={<Search className="size-4" />}
                aria-label="Cari lowongan"
                containerClassName="flex-1"
              />

              <Select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                aria-label="Filter kategori"
                containerClassName="md:w-48"
              >
                <option value="all">Semua kategori</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>

              <Select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortBy)}
                aria-label="Urutkan lowongan"
                containerClassName="md:w-48"
              >
                <option value="match-desc">Match tertinggi</option>
                <option value="match-asc">Match terendah</option>
                <option value="title-asc">Judul A–Z</option>
              </Select>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="size-3.5 text-slate-400" />
                {loading ? 'Memuat lowongan…' : `${visibleJobs.length} lowongan ditampilkan`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ArrowUpDown className="size-3.5 text-slate-400" />
                Match dari {kaptenSkills.length} skill kamu
              </span>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="size-11 rounded-xl bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-4/5 rounded bg-slate-200" />
                      <div className="h-3 w-2/5 rounded bg-slate-100" />
                    </div>
                    <div className="h-6 w-12 rounded-full bg-slate-100" />
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="h-3 w-3/5 rounded bg-slate-100" />
                    <div className="h-3 w-2/5 rounded bg-slate-100" />
                  </div>
                  <div className="mt-4 h-8 w-full rounded-xl bg-slate-100" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-red-100 text-red-500">
                <CloudOff className="size-6" />
              </span>
              <h3 className="mt-3 text-sm font-bold text-slate-900">Gagal memuat lowongan</h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">{error}</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <Button
                  onClick={() => setReloadKey((key) => key + 1)}
                  leftIcon={<RefreshCw className="size-4" />}
                >
                  Coba Lagi
                </Button>
                {source === 'api' ? (
                  <Button
                    variant="outline"
                    onClick={() => setSource('local')}
                    leftIcon={<Database className="size-4" />}
                  >
                    Fallback Lokal
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => setSource('api')}>
                    Coba API Kembali
                  </Button>
                )}
              </div>
            </div>
          ) : visibleJobs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-slate-100 text-slate-400">
                <Inbox className="size-6" />
              </span>
              <h3 className="mt-3 text-sm font-bold text-slate-900">Tidak ada lowongan yang cocok</h3>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                Coba ubah kata kunci atau kategori. Kalau sumber data bermasalah, pindah ke
                fallback lokal.
              </p>
              <Button variant="outline" className="mt-4" onClick={resetFilters}>
                Reset filter
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {visibleJobs.map(({ job, match }) => (
                <JobCard
                  key={`${job.id}-${job.company_name}`}
                  job={job}
                  match={match}
                  saved={isDuplicate(job.company_name, job.title)}
                  onSave={() => handleSave(job)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {notice ? (
        <Toast
          message={notice}
          tone="success"
          autoCloseMs={3500}
          onClose={closeNotice}
        />
      ) : null}
    </div>
  );
}
