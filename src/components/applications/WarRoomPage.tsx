import { Briefcase, Plus, SearchX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useUndoDelete } from '../../hooks/useUndoDelete';
import type { Application } from '../../types';
import { isGhostingRisk } from '../../utils/ghosting';
import { calcSkillMatch } from '../../utils/skillMatch';
import { STATUS_OPTIONS } from '../../utils/status';
import { Button } from '../ui/Button';
import { Toast } from '../ui/Toast';
import { ApplicationTable } from './ApplicationTable';
import { FilterBar, type AppSortBy, type StatusFilter } from './FilterBar';

export function WarRoomPage() {
  const { applications, kaptenSkills, simulateGhosting, openForm } = useApp();
  const { removeWithUndo } = useUndoDelete();
  const [searchParams, setSearchParams] = useSearchParams();

  const queryFromUrl = searchParams.get('q') ?? '';
  const [search, setSearch] = useState(queryFromUrl);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [ghostingOnly, setGhostingOnly] = useState(false);
  const [sortBy, setSortBy] = useState<AppSortBy>('updated-desc');
  const [notice, setNotice] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    setSearch(queryFromUrl);
  }, [queryFromUrl]);

  const ghostingCount = useMemo(
    () => applications.filter((app) => isGhostingRisk(app)).length,
    [applications],
  );

  const visibleApps = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    const filtered = applications.filter((app) => {
      const haystack = [app.company, app.role, ...app.requiredSkills].join(' ').toLowerCase();

      if (query.length > 0 && !haystack.includes(query)) return false;
      if (status !== 'all' && app.status !== status) return false;
      if (ghostingOnly && !isGhostingRisk(app)) return false;

      return true;
    });

    return filtered.sort((left, right) => {
      switch (sortBy) {
        case 'company-asc':
          return left.company.localeCompare(right.company);
        case 'match-desc':
          return (
            calcSkillMatch(right.requiredSkills, kaptenSkills) -
            calcSkillMatch(left.requiredSkills, kaptenSkills)
          );
        case 'status-flow':
          return (
            STATUS_OPTIONS.indexOf(left.status) - STATUS_OPTIONS.indexOf(right.status)
          );
        case 'updated-desc':
        default:
          return (
            new Date(right.lastUpdatedAt).getTime() - new Date(left.lastUpdatedAt).getTime()
          );
      }
    });
  }, [applications, debouncedSearch, status, ghostingOnly, sortBy, kaptenSkills]);

  const closeNotice = useCallback(() => setNotice(null), []);

  const handleDelete = (app: Application) => {
    removeWithUndo(app);
  };

  const handleSimulate = (app: Application) => {
    simulateGhosting(app.id);
    setNotice(
      `Simulasi ghosting diterapkan: ${app.company} dimundurkan 15 hari. Cek badge Rawan Ghosting.`,
    );
  };

  const resetFilters = () => {
    setSearch('');
    setStatus('all');
    setGhostingOnly(false);
    setSortBy('updated-desc');
    if (searchParams.has('q')) setSearchParams({}, { replace: true });
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-500">
            Pipeline
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            War Room
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Satu tempat untuk semua lamaran: pantau status, checklist, dan risiko ghosting.
          </p>
        </div>
        <Button onClick={openForm} leftIcon={<Plus className="size-4" />}>
          Catat Lamaran
        </Button>
      </header>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        ghostingOnly={ghostingOnly}
        onGhostingChange={setGhostingOnly}
        ghostingCount={ghostingCount}
        sortBy={sortBy}
        onSortChange={setSortBy}
        visible={visibleApps.length}
        total={applications.length}
        onReset={resetFilters}
      />

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-orange-100 text-orange-500">
            <Briefcase className="size-6" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">Belum ada lamaran</h3>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
            Mulai dari halaman Overview atau catat lamaran manual di sini.
          </p>
          <Button className="mt-4" onClick={openForm} leftIcon={<Plus className="size-4" />}>
            Catat Lamaran Pertama
          </Button>
        </div>
      ) : visibleApps.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-slate-100 text-slate-400">
            <SearchX className="size-6" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">Tidak ada lamaran yang cocok</h3>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
            Filter yang aktif menyembunyikan semua baris. Reset filter untuk melihat semuanya.
          </p>
          <Button variant="outline" className="mt-4" onClick={resetFilters}>
            Reset filter
          </Button>
        </div>
      ) : (
        <ApplicationTable
          applications={visibleApps}
          skills={kaptenSkills}
          onDelete={handleDelete}
          onSimulate={handleSimulate}
        />
      )}

      {notice ? (
        <Toast message={notice} tone="success" autoCloseMs={4000} onClose={closeNotice} />
      ) : null}
    </div>
  );
}
