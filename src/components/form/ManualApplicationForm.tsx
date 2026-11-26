import { Plus } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import type { WorkMode } from '../../types';
import { todayInputValue } from '../../utils/format';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Select } from '../ui/Select';

type CreateStatus = 'WISHLIST' | 'APPLIED';

interface FormState {
  company: string;
  role: string;
  workMode: WorkMode;
  status: CreateStatus;
  skills: string;
  cvVersion: string;
  appliedDate: string;
}

interface FormErrors {
  company?: string;
  role?: string;
  cvVersion?: string;
  appliedDate?: string;
}

const FORM_ID = 'manual-application-form';

function initialState(): FormState {
  return {
    company: '',
    role: '',
    workMode: 'Remote',
    status: 'WISHLIST',
    skills: '',
    cvVersion: '',
    appliedDate: todayInputValue(),
  };
}

function parseSkills(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(',')) {
    const skill = part.trim();
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(skill);
  }

  return result;
}

export interface ManualApplicationFormProps {
  open: boolean;
  onClose: () => void;
}

export function ManualApplicationForm({ open, onClose }: ManualApplicationFormProps) {
  const { addApplication, isDuplicate } = useApp();

  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});

  const companyRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLInputElement>(null);
  const cvRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setErrors({});
  }, [open]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (!form.company.trim()) {
      next.company = 'Nama perusahaan wajib diisi.';
    }
    if (!form.role.trim()) {
      next.role = 'Posisi / role wajib diisi.';
    }

    if (
      !next.company &&
      !next.role &&
      isDuplicate(form.company, form.role)
    ) {
      next.role = 'Kombinasi perusahaan + role ini sudah ada di daftar lamaran.';
    }

    if (form.status === 'APPLIED') {
      if (!form.cvVersion.trim()) {
        next.cvVersion = 'Versi CV wajib diisi untuk status Applied.';
      }
      if (!form.appliedDate) {
        next.appliedDate = 'Tanggal melamar wajib diisi untuk status Applied.';
      }
    }

    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);

      // Auto-focus error pertama: company → role → cv → date.
      if (nextErrors.company) companyRef.current?.focus();
      else if (nextErrors.role) roleRef.current?.focus();
      else if (nextErrors.cvVersion) cvRef.current?.focus();
      else if (nextErrors.appliedDate) dateRef.current?.focus();
      return;
    }

    const applied = form.status === 'APPLIED';

    addApplication({
      company: form.company,
      role: form.role,
      workMode: form.workMode,
      status: form.status,
      requiredSkills: parseSkills(form.skills),
      cvVersion: applied ? form.cvVersion.trim() : undefined,
      appliedDate: applied ? form.appliedDate : undefined,
    });

    setForm(initialState());
    setErrors({});
    onClose();
  };

  const handleStatusChange = (value: CreateStatus) => {
    setForm((prev) => ({
      ...prev,
      status: value,
      appliedDate: value === 'APPLIED' && !prev.appliedDate ? todayInputValue() : prev.appliedDate,
    }));
    setErrors((prev) => ({ ...prev, cvVersion: undefined, appliedDate: undefined }));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Catat Lamaran Baru"
      description="Masukkan lowongan yang ingin kamu pantau di War Room."
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            leftIcon={<Plus className="size-4" />}
          >
            Simpan Lamaran
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            ref={companyRef}
            label="Perusahaan"
            placeholder="cth. Tokopedia"
            value={form.company}
            onChange={(event) => update('company', event.target.value)}
            error={errors.company}
            autoComplete="organization"
            required
          />
          <Input
            ref={roleRef}
            label="Posisi / Role"
            placeholder="cth. Frontend Engineer Intern"
            value={form.role}
            onChange={(event) => update('role', event.target.value)}
            error={errors.role}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Work Mode"
            value={form.workMode}
            onChange={(event) => update('workMode', event.target.value as WorkMode)}
          >
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Onsite">Onsite</option>
          </Select>

          <Select
            label="Status Awal"
            value={form.status}
            onChange={(event) => handleStatusChange(event.target.value as CreateStatus)}
          >
            <option value="WISHLIST">Wishlist (belum melamar)</option>
            <option value="APPLIED">Applied (sudah melamar)</option>
          </Select>
        </div>

        <Input
          label="Skill wajib (pisahkan dengan koma)"
          placeholder="React, TypeScript, CSS"
          value={form.skills}
          onChange={(event) => update('skills', event.target.value)}
          hint="Dipakai untuk menghitung Skill Match terhadap profil skill kamu."
        />

        {form.status === 'APPLIED' ? (
          <div className="grid gap-4 rounded-xl border border-orange-100 bg-orange-50/50 p-3 sm:grid-cols-2">
            <Input
              ref={cvRef}
              label="Versi CV"
              placeholder="cth. CV-FE-v3"
              value={form.cvVersion}
              onChange={(event) => update('cvVersion', event.target.value)}
              error={errors.cvVersion}
              required
            />
            <Input
              ref={dateRef}
              label="Tanggal Melamar"
              type="date"
              value={form.appliedDate}
              onChange={(event) => update('appliedDate', event.target.value)}
              error={errors.appliedDate}
              required
            />
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-500">
            Status Wishlist tidak memerlukan CV & tanggal melamar. Kamu bisa melengkapinya saat
            pindah ke Applied di halaman detail.
          </p>
        )}
      </form>
    </Modal>
  );
}
