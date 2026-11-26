import type { Application } from '../types';

export interface ConflictPair {
  a: Application;
  b: Application;
  diffMinutes: number;
}

export const CONFLICT_THRESHOLD_MINUTES = 60;

/**
 * Cari pasangan interview yang bentrok: selisih jadwal < 60 menit.
 * Selalu dihitung dari SELURUH applications, bukan hasil filter.
 */
export function findConflicts(
  applications: Application[],
  thresholdMinutes: number = CONFLICT_THRESHOLD_MINUTES,
): ConflictPair[] {
  const interviews = applications
    .filter(
      (app): app is Application & { interviewDateTime: string } =>
        app.status === 'INTERVIEW' &&
        typeof app.interviewDateTime === 'string' &&
        app.interviewDateTime.length > 0,
    )
    .map((app) => ({ app, time: new Date(app.interviewDateTime).getTime() }))
    .filter((entry) => !Number.isNaN(entry.time))
    .sort((left, right) => left.time - right.time);

  const conflicts: ConflictPair[] = [];

  for (let i = 0; i < interviews.length; i += 1) {
    for (let j = i + 1; j < interviews.length; j += 1) {
      const first = interviews[i];
      const second = interviews[j];
      if (!first || !second) continue;

      const diffMinutes = Math.round(Math.abs(second.time - first.time) / 60000);
      if (diffMinutes < thresholdMinutes) {
        conflicts.push({ a: first.app, b: second.app, diffMinutes });
      }
    }
  }

  return conflicts;
}

export function conflictLabel(app: Application): string {
  return `${app.role} — ${app.company}`;
}
