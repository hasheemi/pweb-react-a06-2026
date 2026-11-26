# PRD — Mw Magang

Aplikasi web frontend untuk mengelola proses melamar magang: eksplorasi lowongan, tracking lamaran (War Room), latihan interview, dan perbandingan offer.

---

## 1. Tech Stack & Konstrain

- **Vite** (`npm create vite@latest . -- --template react-ts`)
- **React 19** + **TypeScript** (`strict: true`, **tanpa `any`**)
- **Tailwind CSS** (v4 via `@tailwindcss/vite` atau v3 setup manual)
- **React Router** (`react-router-dom`) — **opsional tapi dipakai di PRD ini**
- **lucide-react** untuk ikon
- **Dilarang**: Redux, Zustand, TanStack Query, React Hook Form, Formik.
- Semua state, fetch, form, timer, persistensi = **React Hooks bawaan + custom hooks**.

---

## 2. Desain & Design System (acuan gambar)

### 2.1 Karakter Visual
- **Sidebar gelap** (dark slate/near-black) di kiri, **konten terang** di kanan.
- Aksen utama: **oranye** (tombol primer, highlight aktif).
- Status badge berwarna:
  - `APPLIED` → orange
  - `SCREENING` → cyan/blue
  - `INTERVIEW` → yellow/amber
  - `OFFER` → green
  - `REJECTED` → red
  - `GHOSTED` / `Rawan Ghosting` → red/pink
  - `WISHLIST` → gray
- Kartu statistik ringkas dengan angka besar.
- Tabel/list lowongan: header kolom abu, baris dengan hover.
- Tombol bulat (icon button) di kolom aksi.

### 2.2 Palet Tailwind (saran)
```
bg-sidebar      : bg-slate-900
bg-sidebar-hover: bg-slate-800
text-sidebar    : text-slate-300
accent          : bg-orange-500 hover:bg-orange-600
surface         : bg-white
muted           : bg-slate-100
border          : border-slate-200
danger          : text-red-600 bg-red-100
```

### 2.3 Komponen UI Reusable
- `Sidebar` (logo, nav items, profil user bawah).
- `Topbar` (search global, tombol `+ Add Job`).
- `StatCard` (label, angka, subtitle).
- `StatusBadge` (mapping status → warna).
- `DataTable` untuk list lamaran/lowongan.
- `IconButton` bulat (trash/chevron).
- `Toast` (undo 5 detik).
- `Modal` (detail lamaran / form manual).

---

## 3. Arsitektur & Struktur Folder

```
src/
├── components/
│   ├── layout/       Sidebar.tsx, Topbar.tsx, AppLayout.tsx
│   ├── ui/           Button.tsx, Badge.tsx, StatCard.tsx, Modal.tsx, Toast.tsx, IconButton.tsx, Input.tsx
│   ├── explore/      ExplorePage.tsx, JobCard.tsx, SkillProfile.tsx, SourceToggle.tsx
│   ├── applications/ WarRoomPage.tsx, ApplicationTable.tsx, FilterBar.tsx, ConflictBanner.tsx
│   ├── detail/       ApplicationDetailPage.tsx, StatusMachine.tsx, Checklist.tsx, ActivityLog.tsx, InterviewTimer.tsx
│   ├── form/         ManualApplicationForm.tsx
│   └── compare/      OfferComparatorPage.tsx, ComparisonTable.tsx
├── context/
│   └── AppContext.tsx        (applications, kaptenSkills, actions)
├── hooks/
│   ├── useLocalStorage.ts
│   ├── useDebounce.ts
│   └── useUndoDelete.ts
├── routes.tsx
├── services/
│   └── jobService.ts
├── types/
│   └── index.ts
├── utils/
│   ├── skillMatch.ts
│   ├── stateMachine.ts
│   ├── ghosting.ts
│   ├── conflict.ts
│   ├── comparator.ts
│   └── format.ts
├── App.tsx
├── main.tsx
└── index.css
public/
└── magang-fallback.json
```

---

## 4. Tipe Data (`src/types/index.ts`)

```ts
export type WorkMode = 'Remote' | 'Hybrid' | 'Onsite';

export type ApplicationStatus =
  | 'WISHLIST' | 'APPLIED' | 'SCREENING' | 'INTERVIEW'
  | 'OFFER' | 'REJECTED' | 'GHOSTED';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ActivityLog {
  id: string;
  timestamp: string; // ISO
  message: string;
}

export interface Application {
  id: string;
  company: string;
  role: string;
  workMode: WorkMode;
  status: ApplicationStatus;
  requiredSkills: string[];
  cvVersion?: string;
  appliedDate?: string;
  interviewDateTime?: string; // YYYY-MM-DDTHH:mm
  salaryOffer?: number;
  lastUpdatedAt: string; // ISO
  checklist: ChecklistItem[];
  activityLogs: ActivityLog[];
}

export interface JobListing {
  id: number;
  title: string;
  company_name: string;
  category: string;
  candidate_required_location: string;
  salary: string;
  tags: string[];
}
```

---

## 5. Routing (`src/routes.tsx`)

```tsx
/                          → ExplorePage
/applications              → WarRoomPage
/applications/:id          → ApplicationDetailPage
/applications/new          → ManualApplicationForm (modal/route)
/compare                   → OfferComparatorPage
*                          → NotFoundPage
```

- `AppLayout` membungkus semua route (Sidebar + Topbar + `<Outlet />`).
- `ConflictBanner` **global di AppLayout** (di bawah Topbar), agar tetap tampil meski filter aktif.

---

## 6. Fitur & Spesifikasi Teknis

### 6.1 Fitur 1 — Profil Skill & Eksplorasi Lowongan

**State (`AppContext` + lokal):**
- `kaptenSkills: string[]` → `useLocalStorage('kaptenSkills', ['React','TypeScript','CSS'])`
- Lokal: `jobs`, `loading`, `error`, `source: 'api'|'local'`, `keyword`, `category`, `sortBy`
- `debouncedKeyword = useDebounce(keyword, 400)`

**Service (`jobService.ts`):**
```ts
fetchJobs(source: 'api'|'local', signal: AbortSignal): Promise<JobListing[]>
```
- API: `https://remotive.com/api/remote-jobs?category=software-dev&limit=30` (map `tags` → `requiredSkills`).
- Fallback: `/magang-fallback.json`.

**Alur UI:**
- `useEffect` fetch dengan `AbortController`; cleanup abort.
- Tampilkan **Loading skeleton**, **Error + tombol "Coba Lagi" + "Fallback Lokal"**, **Empty state**.
- Skill profile: input tambah skill, validasi duplikat case-insensitive, tombol hapus per tag.
- Search + filter kategori + sort by Match desc.
- Match badge: hijau ≥70, kuning 40–69, merah <40.
- Tombol "Simpan ke Wishlist" → buat `Application` status `WISHLIST`; jika company+role sudah ada → disabled "Sudah Dilamar".

**Utils:**
```ts
calcSkillMatch(required: string[], owned: string[]): number
```

---

### 6.2 Fitur 2 — Form Tambah Lamaran Manual

- Controlled form: `company`, `role`, `workMode`, `status` (`WISHLIST`|`APPLIED`), `requiredSkills` (string dipisah koma), plus `cvVersion`, `appliedDate` jika APPLIED.
- Validasi: field wajib, anti-duplikat company+role (case-insensitive).
- **Auto-focus error pertama** via `useRef` (company → role → cv → date).
- Submit → push `Application` + activity log awal.

---

### 6.3 Fitur 3 — War Room Pipeline, Ghosting & Bentrok

**Derived state (jangan `useState`):**
- `isGhostingRisk(app)` — APPLIED/SCREENING & `now - lastUpdatedAt > 14 days`.
- `conflicts` — pasangan INTERVIEW dengan selisih `< 60 menit` **dari seluruh `applications`** (bukan hasil filter).
- `visibleApps` — search (debounce) + filter status + toggle ghosting + sort.

**Aksi:**
- `simulateGhosting(id)` → kurangi `lastUpdatedAt` 15 hari (immutable).
- Tombol hapus per baris → `useUndoDelete` (Fitur 6).

**Conflict Banner** di layout, format: `Jadwal Interview Bentrok: {A} vs {B} — selisih {n} menit`.

---

### 6.4 Fitur 4 — Detail Lamaran (State Machine, Checklist, Log)

**State machine (`utils/stateMachine.ts`):**
```ts
const TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  WISHLIST: ['APPLIED'],
  APPLIED: ['SCREENING', 'GHOSTED'],
  SCREENING: ['INTERVIEW', 'GHOSTED'],
  INTERVIEW: ['OFFER', 'REJECTED'],
  OFFER: [],
  REJECTED: [],
  GHOSTED: ['SCREENING'],
};
getAllowedTransitions(current): ApplicationStatus[]
validateTransition(app, next, payload): { ok: boolean; errors: string[] }
```

**Syarat pindah status:**
- → APPLIED: `cvVersion` & `appliedDate` wajib.
- → INTERVIEW: `interviewDateTime` wajib.
- → OFFER: `salaryOffer > 0` & `workMode`.

**Checklist (immutable):**
- `addChecklist(id, text)`, `toggleChecklist(id, itemId)`, `removeChecklist(id, itemId)` — semua via `map` + spread, bukan `.push`/mutasi.

**Activity Log:**
- Auto log setiap perubahan status & pembuatan lamaran.
- Input catatan manual → push `{id, timestamp, message}`.

---

### 6.5 Fitur 5 — Interview Prep Timer

- 5+ pertanyaan statis (array di komponen).
- `secondsLeft` state, `intervalRef = useRef<number | null>`.
- Tombol Start/Pause, Reset, Next Question (reset ke 120s).
- `useEffect(() => () => clearInterval(intervalRef.current), [])` untuk cleanup saat unmount.

---

### 6.6 Fitur 6 — Undo Delete & Persistensi

**Custom hook `useUndoDelete`:**
```ts
const timerRef = useRef<number | null>(null);
const removeWithUndo(app): void
const undo(): void
```
- Durasi 5 detik, toast bottom-right "Lamaran dihapus — Undo (5)".
- Hapus 2x berturut → `clearTimeout(timerRef.current)` sebelum set baru.
- Undo mengembalikan item **utuh** (termasuk checklist & logs).

**Persistensi:**
- `applications` & `kaptenSkills` **wajib** via `useLocalStorage<T>`.
- Refresh (F5) → data tetap.

---

### 6.7 Fitur 7 — Dashboard Statistik & Offer Comparator

**StatCard (derived dari `applications`):**
- Total Lamaran
- Response Rate % = (jumlah status ≥ APPLIED yang pernah di-APPLY) / total applied × 100 — definisi: `count(status !== 'WISHLIST') / total × 100`.
- Interview Rate % = `count(INTERVIEW)/total × 100`.
- Rawan Ghosting = jumlah yang `isGhostingRisk`.
- Total Offer = `count(OFFER)`.

**Offer Comparator (`utils/comparator.ts`):**
```ts
normalizedSalary = salaryOffer / maxSalaryAmongOffers
score = normalizedSalary*0.5 + modeScore*0.25 + skillMatch*0.25
modeScore: Remote=100, Hybrid=75, Onsite=50
```
- Jika < 2 offer → empty state jelas.
- Dua dropdown Offer A/B → tampilkan perbandingan + badge "Rekomendasi Terbaik".

---

## 7. Halaman & Layout (mengikuti gambar)

### 7.1 AppLayout
```
┌──────────┬───────────────────────────────────────────┐
│ Sidebar  │ Topbar (search global | + Add Job)        │
│ (dark)   ├───────────────────────────────────────────┤
│          │ ConflictBanner (jika ada)                 │
│          │ <Outlet />                                │
└──────────┴───────────────────────────────────────────┘
```

### 7.2 Sidebar
- Logo "AWM" + burger (mobile).
- Nav: Overview (`/`), Applications (`/applications`), Compare (`/compare`).
- **Others**: Requests, Issues, Support (placeholder, disabled).
- Profil bawah: nama "Kapten".

### 7.3 ExplorePage (`/`)
- Header "Overview" + StatCards (5 kartu).
- Grid 2 kolom: kiri **Skill Profile** + **Source Toggle**; kanan **Search + Filter + JobCard grid**.

### 7.4 WarRoomPage (`/applications`)
- FilterBar: search, status, toggle ghosting, sort.
- Tabel: Company, Role, WorkMode, Status Badge, Skill Match, Checklist progress, tombol aksi (detail/delete/`Simulasi +15 Hari`).

### 7.5 ApplicationDetailPage (`/applications/:id`)
- Layout 2 kolom:
  - Kiri: header (role — company, status badge, tombol Simulasi/Hapus), **Stepper status machine**, **form transisi kondisional**, **Checklist** dengan progress bar.
  - Kanan: **InterviewTimer** + **ActivityLog**.

### 7.6 OfferComparatorPage (`/compare`)
- Empty state jika <2 offer.
- Dropdown A/B + tabel perbandingan + badge rekomendasi.

### 7.7 Mobile
- Sidebar drawer (toggle via burger).
- Tabel → card stack.
- Grid 2 kolom → 1 kolom.

---

## 8. Urutan Implementasi (Checklist)

1. Init Vite + Tailwind + Router + lucide-react.
2. `types/index.ts`, `utils/*` (fungsi murni) + unit sanity check di console.
3. `hooks/useLocalStorage`, `useDebounce`, `useUndoDelete`.
4. `services/jobService.ts` + taruh `magang-fallback.json`.
5. `context/AppContext.tsx` (state global + actions).
6. `components/layout/*` (Sidebar, Topbar, AppLayout + ConflictBanner global).
7. Fitur 1 (ExplorePage + SkillProfile + JobCard + SourceToggle).
8. Fitur 2 (ManualApplicationForm modal/route).
9. Fitur 3 (WarRoomPage + FilterBar + ApplicationTable + simulate ghosting).
10. Fitur 4 (ApplicationDetailPage + StatusMachine + Checklist + ActivityLog).
11. Fitur 5 (InterviewTimer) di dalam detail.
12. Fitur 6 (Undo toast + persist).
13. Fitur 7 (StatCards + OfferComparatorPage).
14. `npx tsc --noEmit` + `npm run build` lolos.
15. Uji 10 testcase PDF.

---

## 9. Acceptance Criteria (dari PDF)

- [ ] Anti-duplikat company+role (case-insensitive).
- [ ] State machine ketat, OFFER & REJECTED final, GHOSTED → SCREENING boleh.
- [ ] Syarat pindah status terpenuhi (CV/tanggal, interviewDateTime, salary>0 + workMode).
- [ ] Rawan Ghosting > 14 hari (derived).
- [ ] Bentrok interview ≥2 & selisih <60 menit, **banner di atas halaman** meski filter aktif.
- [ ] Skill Match % = `Math.round(cocok/total*100)`, case-insensitive.
- [ ] Undo delete 5 detik, timer pakai `useRef`, `clearTimeout` saat hapus ganda.
- [ ] Offer comparator skor berbobot 50/25/25, Mode Remote=100/Hybrid=75/Onsite=50.
- [ ] Loading / Error + Fallback / Empty state pada eksplorasi.
- [ ] Auto-focus error pertama via `useRef`.
- [ ] Immutability bertingkat (checklist & logs).
- [ ] Timer cleanup saat unmount.
- [ ] Persistensi `applications` & `kaptenSkills`.
- [ ] `tsc --noEmit` & `npm run build` lolos.

---

## 10. Bonus (Opsional)
- Export/Import backup JSON.
- Dark mode via `useLocalStorage`.
- Keyboard shortcut `/` fokus search bar via `useRef`.

---

## 11. Setup Perintah

```bash
npm install
npm install react-router-dom lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

`tsconfig.json` → pastikan `"strict": true`, `"noImplicitAny": true`.
```

---

## Catatan penting saat implementasi

1. **Banner bentrok** diletakkan di `AppLayout`, bukan di `WarRoomPage`, agar tetap tampil saat filter aktif (testcase 7).
2. **Detail lamaran pakai route** (`/applications/:id`) lebih aman untuk cleanup timer otomatis lewat unmount.
3. **Semua statistik & badge** = derived state via `useMemo`, jangan disimpan di `useState` terpisah.
4. **Tailwind v4** sekarang setup-nya via `@tailwindcss/vite` (tanpa `tailwind.config.js` wajib); kalau kamu lebih familiar v3, pakai setup v3 manual seperti di atas.
5. **Form manual** paling aman dibuat **modal** dari navbar (`+ Catat Lamaran`), route `/applications/new` opsional.
6. Style visual mengikuti gambar: sidebar dark, konten terang, tombol oranye, badge status warna, tabel rapi. Jangan lupa responsif (sidebar jadi drawer di mobile).
