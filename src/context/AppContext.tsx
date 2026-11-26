import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type {
  Application,
  ApplicationStatus,
  NewApplicationInput,
  TransitionPayload,
} from '../types';
import { createId, daysAgoIso, nowIso } from '../utils/format';
import { simulateGhostingApp } from '../utils/ghosting';
import { validateTransition, type TransitionResult } from '../utils/stateMachine';
import { STATUS_LABELS } from '../utils/status';

export interface SkillResult {
  ok: boolean;
  error?: string;
}

export interface AppContextValue {
  applications: Application[];
  kaptenSkills: string[];
  isFormOpen: boolean;
  openForm: () => void;
  closeForm: () => void;
  addApplication: (input: NewApplicationInput) => Application;
  updateApplication: (id: string, patch: Partial<Application>) => void;
  removeApplication: (id: string) => void;
  restoreApplication: (app: Application) => void;
  addChecklist: (id: string, text: string) => void;
  toggleChecklist: (id: string, itemId: string) => void;
  removeChecklist: (id: string, itemId: string) => void;
  addLog: (id: string, message: string) => void;
  transitionStatus: (
    id: string,
    next: ApplicationStatus,
    payload: TransitionPayload,
  ) => TransitionResult;
  simulateGhosting: (id: string) => void;
  addSkill: (skill: string) => SkillResult;
  removeSkill: (skill: string) => void;
  isDuplicate: (company: string, role: string, excludeId?: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const APPLICATIONS_KEY = 'applications';
const SKILLS_KEY = 'kaptenSkills';

function localDate(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function localDateTime(daysFromNow: number, time: string): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T${time}`;
}

function normalizeSkills(skills: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of skills) {
    const skill = raw.trim();
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(skill);
  }

  return result;
}

const SEED_APPLICATIONS: Application[] = [
  {
    id: 'seed-tokopedia',
    company: 'Tokopedia',
    role: 'Frontend Engineer Intern',
    workMode: 'Hybrid',
    status: 'INTERVIEW',
    requiredSkills: ['React', 'TypeScript', 'CSS', 'Tailwind CSS'],
    cvVersion: 'CV-FE-v3',
    appliedDate: localDate(21),
    interviewDateTime: localDateTime(1, '10:00'),
    lastUpdatedAt: daysAgoIso(2),
    checklist: [
      { id: 'chk-tokped-1', text: 'Pelajari profil perusahaan & produk', done: true },
      { id: 'chk-tokped-2', text: 'Latihan live coding React', done: true },
      { id: 'chk-tokped-3', text: 'Siapkan cerita proyek portfolio', done: false },
      { id: 'chk-tokped-4', text: 'Tes kamera & koneksi sebelum interview', done: false },
    ],
    activityLogs: [
      {
        id: 'log-tokped-1',
        timestamp: daysAgoIso(21),
        message: 'Lamaran dibuat untuk Frontend Engineer Intern di Tokopedia (status Applied).',
      },
      {
        id: 'log-tokped-2',
        timestamp: daysAgoIso(9),
        message: 'Status berubah: Applied → Screening.',
      },
      {
        id: 'log-tokped-3',
        timestamp: daysAgoIso(2),
        message: 'Status berubah: Screening → Interview.',
      },
    ],
  },
  {
    id: 'seed-gojek',
    company: 'Gojek',
    role: 'UI Engineer Intern',
    workMode: 'Onsite',
    status: 'INTERVIEW',
    requiredSkills: ['React', 'JavaScript', 'CSS', 'Design System'],
    cvVersion: 'CV-FE-v3',
    appliedDate: localDate(18),
    interviewDateTime: localDateTime(1, '10:30'),
    lastUpdatedAt: daysAgoIso(1),
    checklist: [
      { id: 'chk-gojek-1', text: 'Review design system Gojek', done: true },
      { id: 'chk-gojek-2', text: 'Siapkan pertanyaan untuk interviewer', done: false },
      { id: 'chk-gojek-3', text: 'Latihan studi kasus UI', done: false },
    ],
    activityLogs: [
      {
        id: 'log-gojek-1',
        timestamp: daysAgoIso(18),
        message: 'Lamaran dibuat untuk UI Engineer Intern di Gojek (status Applied).',
      },
      {
        id: 'log-gojek-2',
        timestamp: daysAgoIso(1),
        message: 'Status berubah: Applied → Screening.',
      },
      {
        id: 'log-gojek-3',
        timestamp: daysAgoIso(1),
        message: 'Status berubah: Screening → Interview.',
      },
    ],
  },
  {
    id: 'seed-traveloka',
    company: 'Traveloka',
    role: 'React Developer Intern',
    workMode: 'Remote',
    status: 'APPLIED',
    requiredSkills: ['React', 'TypeScript', 'Redux', 'Tailwind CSS'],
    cvVersion: 'CV-FE-v3',
    appliedDate: localDate(20),
    lastUpdatedAt: daysAgoIso(20),
    checklist: [
      { id: 'chk-traveloka-1', text: 'Follow up recruiter via email', done: false },
      { id: 'chk-traveloka-2', text: 'Siapkan demo project React', done: true },
    ],
    activityLogs: [
      {
        id: 'log-traveloka-1',
        timestamp: daysAgoIso(20),
        message: 'Lamaran dibuat untuk React Developer Intern di Traveloka (status Applied).',
      },
    ],
  },
  {
    id: 'seed-bukalapak',
    company: 'Bukalapak',
    role: 'Web Developer Intern',
    workMode: 'Hybrid',
    status: 'SCREENING',
    requiredSkills: ['JavaScript', 'Node.js', 'HTML', 'CSS', 'MySQL'],
    cvVersion: 'CV-FE-v2',
    appliedDate: localDate(11),
    lastUpdatedAt: daysAgoIso(6),
    checklist: [
      { id: 'chk-bukalapak-1', text: 'Kerjakan take-home test', done: true },
      { id: 'chk-bukalapak-2', text: 'Kumpulkan take-home sebelum deadline', done: true },
      { id: 'chk-bukalapak-3', text: 'Siapkan penjelasan arsitektur', done: false },
    ],
    activityLogs: [
      {
        id: 'log-bukalapak-1',
        timestamp: daysAgoIso(11),
        message: 'Lamaran dibuat untuk Web Developer Intern di Bukalapak (status Applied).',
      },
      {
        id: 'log-bukalapak-2',
        timestamp: daysAgoIso(6),
        message: 'Status berubah: Applied → Screening.',
      },
    ],
  },
  {
    id: 'seed-shopee',
    company: 'Shopee',
    role: 'Frontend Intern',
    workMode: 'Hybrid',
    status: 'OFFER',
    requiredSkills: ['React', 'TypeScript', 'CSS', 'Webpack', 'Performance'],
    cvVersion: 'CV-FE-v3',
    appliedDate: localDate(30),
    interviewDateTime: localDateTime(-4, '14:00'),
    salaryOffer: 6_500_000,
    lastUpdatedAt: daysAgoIso(1),
    checklist: [
      { id: 'chk-shopee-1', text: 'Negosiasi komponen gaji', done: true },
      { id: 'chk-shopee-2', text: 'Bandingkan dengan offer lain', done: false },
      { id: 'chk-shopee-3', text: 'Konfirmasi tanggal mulai magang', done: false },
    ],
    activityLogs: [
      {
        id: 'log-shopee-1',
        timestamp: daysAgoIso(30),
        message: 'Lamaran dibuat untuk Frontend Intern di Shopee (status Applied).',
      },
      {
        id: 'log-shopee-2',
        timestamp: daysAgoIso(10),
        message: 'Status berubah: Applied → Screening.',
      },
      {
        id: 'log-shopee-3',
        timestamp: daysAgoIso(6),
        message: 'Status berubah: Screening → Interview.',
      },
      {
        id: 'log-shopee-4',
        timestamp: daysAgoIso(1),
        message: 'Status berubah: Interview → Offer.',
      },
    ],
  },
  {
    id: 'seed-blibli',
    company: 'Blibli',
    role: 'Software Engineer Intern',
    workMode: 'Remote',
    status: 'OFFER',
    requiredSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
    cvVersion: 'CV-FE-v3',
    appliedDate: localDate(26),
    interviewDateTime: localDateTime(-7, '09:00'),
    salaryOffer: 7_500_000,
    lastUpdatedAt: daysAgoIso(3),
    checklist: [
      { id: 'chk-blibli-1', text: 'Baca benefit & tunjangan', done: true },
      { id: 'chk-blibli-2', text: 'Tanyakan konversi ke full-time', done: false },
    ],
    activityLogs: [
      {
        id: 'log-blibli-1',
        timestamp: daysAgoIso(26),
        message: 'Lamaran dibuat untuk Software Engineer Intern di Blibli (status Applied).',
      },
      {
        id: 'log-blibli-2',
        timestamp: daysAgoIso(9),
        message: 'Status berubah: Applied → Screening.',
      },
      {
        id: 'log-blibli-3',
        timestamp: daysAgoIso(7),
        message: 'Status berubah: Screening → Interview.',
      },
      {
        id: 'log-blibli-4',
        timestamp: daysAgoIso(3),
        message: 'Status berubah: Interview → Offer.',
      },
    ],
  },
];

const SEED_SKILLS = ['React', 'TypeScript', 'CSS'];

export function AppProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useLocalStorage<Application[]>(
    APPLICATIONS_KEY,
    SEED_APPLICATIONS,
  );
  const [kaptenSkills, setKaptenSkills] = useLocalStorage<string[]>(SKILLS_KEY, SEED_SKILLS);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const openForm = useCallback(() => setIsFormOpen(true), []);
  const closeForm = useCallback(() => setIsFormOpen(false), []);

  const isDuplicate = useCallback(
    (company: string, role: string, excludeId?: string): boolean => {
      const normalizedCompany = company.trim().toLowerCase();
      const normalizedRole = role.trim().toLowerCase();

      return applications.some(
        (app) =>
          app.id !== excludeId &&
          app.company.trim().toLowerCase() === normalizedCompany &&
          app.role.trim().toLowerCase() === normalizedRole,
      );
    },
    [applications],
  );

  const addApplication = useCallback(
    (input: NewApplicationInput): Application => {
      const timestamp = nowIso();
      const company = input.company.trim();
      const role = input.role.trim();

      const app: Application = {
        id: createId('app'),
        company,
        role,
        workMode: input.workMode,
        status: input.status,
        requiredSkills: normalizeSkills(input.requiredSkills),
        cvVersion: input.cvVersion?.trim() || undefined,
        appliedDate: input.appliedDate || undefined,
        interviewDateTime: input.interviewDateTime || undefined,
        salaryOffer: input.salaryOffer,
        lastUpdatedAt: timestamp,
        checklist: [],
        activityLogs: [
          {
            id: createId('log'),
            timestamp,
            message: `Lamaran dibuat untuk ${role} di ${company} (status ${STATUS_LABELS[input.status]}).`,
          },
        ],
      };

      setApplications((prev) => [app, ...prev]);
      return app;
    },
    [setApplications],
  );

  const updateApplication = useCallback(
    (id: string, patch: Partial<Application>) => {
      const timestamp = nowIso();
      setApplications((prev) =>
        prev.map((app) =>
          app.id === id
            ? { ...app, ...patch, lastUpdatedAt: patch.lastUpdatedAt ?? timestamp }
            : app,
        ),
      );
    },
    [setApplications],
  );

  const removeApplication = useCallback(
    (id: string) => {
      setApplications((prev) => prev.filter((app) => app.id !== id));
    },
    [setApplications],
  );

  const restoreApplication = useCallback(
    (app: Application) => {
      setApplications((prev) => {
        if (prev.some((item) => item.id === app.id)) return prev;
        return [app, ...prev];
      });
    },
    [setApplications],
  );

  const addChecklist = useCallback(
    (id: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const timestamp = nowIso();

      setApplications((prev) =>
        prev.map((app) =>
          app.id === id
            ? {
                ...app,
                lastUpdatedAt: timestamp,
                checklist: [
                  ...app.checklist,
                  { id: createId('chk'), text: trimmed, done: false },
                ],
              }
            : app,
        ),
      );
    },
    [setApplications],
  );

  const toggleChecklist = useCallback(
    (id: string, itemId: string) => {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === id
            ? {
                ...app,
                checklist: app.checklist.map((item) =>
                  item.id === itemId ? { ...item, done: !item.done } : item,
                ),
              }
            : app,
        ),
      );
    },
    [setApplications],
  );

  const removeChecklist = useCallback(
    (id: string, itemId: string) => {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === id
            ? { ...app, checklist: app.checklist.filter((item) => item.id !== itemId) }
            : app,
        ),
      );
    },
    [setApplications],
  );

  const addLog = useCallback(
    (id: string, message: string) => {
      const trimmed = message.trim();
      if (!trimmed) return;
      const timestamp = nowIso();

      setApplications((prev) =>
        prev.map((app) =>
          app.id === id
            ? {
                ...app,
                lastUpdatedAt: timestamp,
                activityLogs: [
                  ...app.activityLogs,
                  { id: createId('log'), timestamp, message: trimmed },
                ],
              }
            : app,
        ),
      );
    },
    [setApplications],
  );

  const transitionStatus = useCallback(
    (
      id: string,
      next: ApplicationStatus,
      payload: TransitionPayload,
    ): TransitionResult => {
      const app = applications.find((item) => item.id === id);
      if (!app) {
        return { ok: false, errors: ['Lamaran tidak ditemukan.'] };
      }

      const result = validateTransition(app, next, payload);
      if (!result.ok) return result;

      const timestamp = nowIso();

      setApplications((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            status: next,
            cvVersion: payload.cvVersion ?? item.cvVersion,
            appliedDate: payload.appliedDate ?? item.appliedDate,
            interviewDateTime: payload.interviewDateTime ?? item.interviewDateTime,
            salaryOffer: payload.salaryOffer ?? item.salaryOffer,
            workMode: payload.workMode ?? item.workMode,
            lastUpdatedAt: timestamp,
            activityLogs: [
              ...item.activityLogs,
              {
                id: createId('log'),
                timestamp,
                message: `Status berubah: ${STATUS_LABELS[item.status]} → ${STATUS_LABELS[next]}.`,
              },
            ],
          };
        }),
      );

      return { ok: true, errors: [] };
    },
    [applications, setApplications],
  );

  const simulateGhosting = useCallback(
    (id: string) => {
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== id) return app;
          const simulated = simulateGhostingApp(app);
          return {
            ...simulated,
            activityLogs: [
              ...simulated.activityLogs,
              {
                id: createId('log'),
                timestamp: nowIso(),
                message: 'Simulasi ghosting: lastUpdatedAt dimundurkan 15 hari.',
              },
            ],
          };
        }),
      );
    },
    [setApplications],
  );

  const addSkill = useCallback(
    (raw: string): SkillResult => {
      const skill = raw.trim();
      if (!skill) return { ok: false, error: 'Nama skill tidak boleh kosong.' };

      const exists = kaptenSkills.some((item) => item.toLowerCase() === skill.toLowerCase());
      if (exists) {
        return { ok: false, error: `Skill "${skill}" sudah ada di profil.` };
      }

      setKaptenSkills((prev) => [...prev, skill]);
      return { ok: true };
    },
    [kaptenSkills, setKaptenSkills],
  );

  const removeSkill = useCallback(
    (skill: string) => {
      setKaptenSkills((prev) =>
        prev.filter((item) => item.toLowerCase() !== skill.toLowerCase()),
      );
    },
    [setKaptenSkills],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      applications,
      kaptenSkills,
      isFormOpen,
      openForm,
      closeForm,
      addApplication,
      updateApplication,
      removeApplication,
      restoreApplication,
      addChecklist,
      toggleChecklist,
      removeChecklist,
      addLog,
      transitionStatus,
      simulateGhosting,
      addSkill,
      removeSkill,
      isDuplicate,
    }),
    [
      applications,
      kaptenSkills,
      isFormOpen,
      openForm,
      closeForm,
      addApplication,
      updateApplication,
      removeApplication,
      restoreApplication,
      addChecklist,
      toggleChecklist,
      removeChecklist,
      addLog,
      transitionStatus,
      simulateGhosting,
      addSkill,
      removeSkill,
      isDuplicate,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp harus dipakai di dalam <AppProvider>.');
  }
  return context;
}
