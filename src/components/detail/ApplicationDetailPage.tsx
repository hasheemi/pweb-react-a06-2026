import { ArrowLeft, ChevronRight, Clock, Send, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useUndoDelete } from '../../hooks/useUndoDelete';
import type {
  Application,
  ApplicationStatus,
  TransitionPayload,
  WorkMode,
} from '../../types';
import { cn } from '../../utils/cn';
import {
  formatDate,
  formatDateTime,
  formatRupiah,
  toDateInputValue,
  toDateTimeInputValue,
} from '../../utils/format';
import { isGhostingRisk } from '../../utils/ghosting';
import { calcSkillMatch } from '../../utils/skillMatch';
import { getAllowedTransitions } from '../../utils/stateMachine';
import { STATUS_LABELS } from '../../utils/status';
import { Badge, MatchBadge, StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Toast } from '../ui/Toast';
import { ActivityLog } from './ActivityLog';
import { Checklist } from './Checklist';
import { InterviewTimer } from './InterviewTimer';
import { StatusMachine } from './StatusMachine';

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

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { applications } = useApp();
  const app = applications.find((item) => item.id === id);

  if (!app) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm font-bold text-slate-900">Lamaran tidak ditemukan</p>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
          Mungkin lamaran sudah dihapus. Kembali ke War Room untuk melihat daftar terbaru.
        </p>
        <Link
          to="/applications"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
        >
          <ArrowLeft className="size-4" />
          Kembali ke War Room
        </Link>
      </div>
    );
  }

  return <ApplicationDetail app={app} />;
}

function ApplicationDetail({ app }: { app: Application }) {
  const {
    kaptenSkills,
    transitionStatus,
    addChecklist,
    toggleChecklist,
    removeChecklist,
    addLog,
    simulateGhosting,
  } = useApp();
  const { removeWithUndo } = useUndoDelete();
  const navigate = useNavigate();

  const allowed = getAllowedTransitions(app.status);
  const [target, setTarget] = useState<ApplicationStatus | ''>(allowed[0] ?? '');
  const [cvVersion, setCvVersion] = useState(app.cvVersion ?? '');
  const [appliedDate, setAppliedDate] = useState(toDateInputValue(app.appliedDate));
  const [interviewDateTime, setInterviewDateTime] = useState(
    toDateTimeInputValue(app.interviewDateTime),
  );
  const [salaryOffer, setSalaryOffer] = useState(
    app.salaryOffer !== undefined ? String(app.salaryOffer) : '',
  );
  const [workMode, setWorkMode] = useState<WorkMode>(app.workMode);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const nextAllowed = getAllowedTransitions(app.status);
    setTarget(nextAllowed[0] ?? '');
    setCvVersion(app.cvVersion ?? '');
    setAppliedDate(toDateInputValue(app.appliedDate));
    setInterviewDateTime(toDateTimeInputValue(app.interviewDateTime));
    setSalaryOffer(app.salaryOffer !== undefined ? String(app.salaryOffer) : '');
    setWorkMode(app.workMode);
    setErrors([]);
  }, [
    app.id,
    app.status,
    app.cvVersion,
    app.appliedDate,
    app.interviewDateTime,
    app.salaryOffer,
    app.workMode,
  ]);

  const closeNotice = useCallback(() => setNotice(null), []);

  const match = calcSkillMatch(app.requiredSkills, kaptenSkills);
  const ghosting = isGhostingRisk(app);

  const handleDelete = () => {
    removeWithUndo(app);
    navigate('/applications');
  };

  const handleSimulate = () => {
    simulateGhosting(app.id);
    setNotice('Simulasi ghosting: lastUpdatedAt dimundurkan 15 hari.');
  };

  const handleTransition = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target) return;

    const payload: TransitionPayload = {};

    if (target === 'APPLIED') {
      payload.cvVersion = cvVersion.trim();
      payload.appliedDate = appliedDate;
    }
    if (target === 'INTERVIEW') {
      payload.interviewDateTime = interviewDateTime;
    }
    if (target === 'OFFER') {
      payload.salaryOffer = Number(salaryOffer);
      payload.workMode = workMode;
    }

    const result = transitionStatus(app.id, target, payload);
    setErrors(result.errors);

    if (result.ok) {
      setNotice(`Status berhasil diubah ke ${STATUS_LABELS[target]}.`);
    }
  };

  return (
    <div className="space-y-5">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 font-semibold transition-colors hover:bg-slate-100 hover:text-slate-800"
        >
          <ArrowLeft className="size-3.5" />
          War Room
        </Link>
        <ChevronRight className="size-3.5 text-slate-300" />
        <span className="truncate font-medium text-slate-600">{app.company}</span>
      </nav>

      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={cn(
                'grid size-12 shrink-0 place-items-center rounded-xl bg-linear-to-br text-sm font-black text-white shadow-sm',
                toneFor(app.company),
              )}
              aria-hidden="true"
            >
              {initialsOf(app.company)}
            </span>

            <div className="min-w-0">
              <h1 className="text-xl font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl">
                {app.role}
              </h1>
              <p className="mt-0.5 text-sm font-medium text-slate-500">
                {app.company} · {app.workMode}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <StatusBadge status={app.status} />
                <MatchBadge score={match} />
                {ghosting ? <Badge tone="red">Rawan Ghosting</Badge> : null}
                <Badge tone="slate">{app.requiredSkills.length} skill wajib</Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSimulate}
              leftIcon={<Clock className="size-3.5" />}
            >
              Simulasi +15 Hari
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleDelete}
              leftIcon={<Trash2 className="size-3.5" />}
            >
              Hapus
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <InfoItem label="Versi CV" value={app.cvVersion ?? '—'} />
          <InfoItem label="Tanggal Melamar" value={formatDate(app.appliedDate)} />
          <InfoItem label="Jadwal Interview" value={formatDateTime(app.interviewDateTime)} />
          <InfoItem label="Salary Offer" value={formatRupiah(app.salaryOffer)} />
        </div>

        {app.requiredSkills.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {app.requiredSkills.map((skill) => {
              const owned = kaptenSkills.some(
                (item) => item.toLowerCase() === skill.toLowerCase(),
              );
              return (
                <span
                  key={skill}
                  className={cn(
                    'rounded-md px-2 py-1 text-[11px] font-semibold ring-1 ring-inset',
                    owned
                      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                      : 'bg-slate-50 text-slate-500 ring-slate-200',
                  )}
                >
                  {skill}
                  {owned ? ' ✓' : ''}
                </span>
              );
            })}
          </div>
        ) : null}
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <StatusMachine status={app.status} />

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">Transisi Status</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Pilih status berikutnya. Syarat wajib divalidasi sebelum transisi diterapkan.
            </p>

            {allowed.length === 0 ? (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs font-medium text-slate-500">
                Status {STATUS_LABELS[app.status]} bersifat final. Tidak ada transisi lanjutan.
              </div>
            ) : (
              <form onSubmit={handleTransition} className="mt-4 space-y-3" noValidate>
                <Select
                  label="Pindah ke"
                  value={target}
                  onChange={(event) => {
                    setTarget(event.target.value as ApplicationStatus);
                    setErrors([]);
                  }}
                >
                  {allowed.map((item) => (
                    <option key={item} value={item}>
                      {STATUS_LABELS[item]}
                    </option>
                  ))}
                </Select>

                {target === 'APPLIED' ? (
                  <div className="grid gap-3 rounded-xl border border-orange-100 bg-orange-50/50 p-3 sm:grid-cols-2">
                    <Input
                      label="Versi CV"
                      value={cvVersion}
                      onChange={(event) => setCvVersion(event.target.value)}
                      placeholder="cth. CV-FE-v3"
                      required
                    />
                    <Input
                      label="Tanggal Melamar"
                      type="date"
                      value={appliedDate}
                      onChange={(event) => setAppliedDate(event.target.value)}
                      required
                    />
                  </div>
                ) : null}

                {target === 'INTERVIEW' ? (
                  <Input
                    label="Jadwal Interview"
                    type="datetime-local"
                    value={interviewDateTime}
                    onChange={(event) => setInterviewDateTime(event.target.value)}
                    hint="Wajib diisi. Jadwal < 60 menit dari interview lain akan memicu banner bentrok."
                    required
                  />
                ) : null}

                {target === 'OFFER' ? (
                  <div className="grid gap-3 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 sm:grid-cols-2">
                    <Input
                      label="Salary Offer (Rp)"
                      type="number"
                      min={0}
                      step={100000}
                      value={salaryOffer}
                      onChange={(event) => setSalaryOffer(event.target.value)}
                      placeholder="cth. 6500000"
                      required
                    />
                    <Select
                      label="Work Mode"
                      value={workMode}
                      onChange={(event) => setWorkMode(event.target.value as WorkMode)}
                    >
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Onsite">Onsite</option>
                    </Select>
                  </div>
                ) : null}

                {errors.length > 0 ? (
                  <ul className="list-disc space-y-1 rounded-xl border border-red-200 bg-red-50 py-2 pl-8 pr-3 text-xs font-medium text-red-700">
                    {errors.map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                ) : null}

                <Button type="submit" leftIcon={<Send className="size-4" />}>
                  Terapkan Transisi
                </Button>
              </form>
            )}
          </section>

          <Checklist
            app={app}
            onAdd={(text) => addChecklist(app.id, text)}
            onToggle={(itemId) => toggleChecklist(app.id, itemId)}
            onRemove={(itemId) => removeChecklist(app.id, itemId)}
          />
        </div>

        <div className="space-y-5">
          <InterviewTimer />
          <ActivityLog logs={app.activityLogs} onAdd={(message) => addLog(app.id, message)} />
        </div>
      </div>

      {notice ? (
        <Toast message={notice} tone="success" autoCloseMs={4000} onClose={closeNotice} />
      ) : null}
    </div>
  );
}
