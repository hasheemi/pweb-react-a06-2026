import type { Application, ApplicationStatus, TransitionPayload } from '../types';
import { STATUS_LABELS } from './status';

/** Transisi status yang diizinkan. OFFER & REJECTED bersifat final. */
export const TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  WISHLIST: ['APPLIED'],
  APPLIED: ['SCREENING', 'GHOSTED'],
  SCREENING: ['INTERVIEW', 'GHOSTED'],
  INTERVIEW: ['OFFER', 'REJECTED'],
  OFFER: [],
  REJECTED: [],
  GHOSTED: ['SCREENING'],
};

export interface TransitionResult {
  ok: boolean;
  errors: string[];
}

export function getAllowedTransitions(current: ApplicationStatus): ApplicationStatus[] {
  return TRANSITIONS[current];
}

export function canTransition(current: ApplicationStatus, next: ApplicationStatus): boolean {
  return TRANSITIONS[current].includes(next);
}

function isBlank(value: string | undefined): boolean {
  return value === undefined || value.trim().length === 0;
}

/**
 * Validasi transisi beserta syarat payload-nya.
 * - → APPLIED: cvVersion & appliedDate wajib.
 * - → INTERVIEW: interviewDateTime wajib & valid.
 * - → OFFER: salaryOffer > 0 & workMode wajib.
 */
export function validateTransition(
  app: Application,
  next: ApplicationStatus,
  payload: TransitionPayload,
): TransitionResult {
  if (!canTransition(app.status, next)) {
    return {
      ok: false,
      errors: [
        `Transisi ${STATUS_LABELS[app.status]} → ${STATUS_LABELS[next]} tidak diizinkan.`,
      ],
    };
  }

  const errors: string[] = [];

  if (next === 'APPLIED') {
    const cvVersion = payload.cvVersion ?? app.cvVersion;
    const appliedDate = payload.appliedDate ?? app.appliedDate;

    if (isBlank(cvVersion)) {
      errors.push('Versi CV wajib diisi sebelum pindah ke Applied.');
    }
    if (isBlank(appliedDate)) {
      errors.push('Tanggal melamar wajib diisi sebelum pindah ke Applied.');
    } else {
      const date = new Date(appliedDate ?? '');
      if (Number.isNaN(date.getTime())) {
        errors.push('Tanggal melamar tidak valid.');
      }
    }
  }

  if (next === 'INTERVIEW') {
    const interviewDateTime = payload.interviewDateTime ?? app.interviewDateTime;
    if (isBlank(interviewDateTime)) {
      errors.push('Jadwal interview wajib diisi sebelum pindah ke Interview.');
    } else {
      const date = new Date(interviewDateTime ?? '');
      if (Number.isNaN(date.getTime())) {
        errors.push('Jadwal interview tidak valid.');
      }
    }
  }

  if (next === 'OFFER') {
    const salaryOffer = payload.salaryOffer ?? app.salaryOffer;
    const workMode = payload.workMode ?? app.workMode;

    if (salaryOffer === undefined || !Number.isFinite(salaryOffer) || salaryOffer <= 0) {
      errors.push('Salary offer harus berupa angka lebih besar dari 0.');
    }
    if (workMode === undefined) {
      errors.push('Work mode wajib dipilih sebelum pindah ke Offer.');
    }
  }

  return { ok: errors.length === 0, errors };
}
