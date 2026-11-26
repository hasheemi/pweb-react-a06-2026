import type { Application } from '../types';

export const GHOSTING_THRESHOLD_DAYS = 14;
export const GHOSTING_SIMULATION_DAYS = 15;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Rawan ghosting: status APPLIED/SCREENING dan lebih dari 14 hari
 * sejak `lastUpdatedAt`.
 */
export function isGhostingRisk(app: Application, now: number = Date.now()): boolean {
  if (app.status !== 'APPLIED' && app.status !== 'SCREENING') return false;
  const updated = new Date(app.lastUpdatedAt).getTime();
  if (Number.isNaN(updated)) return false;
  return now - updated > GHOSTING_THRESHOLD_DAYS * DAY_MS;
}

/** Sisa hari sebelum dianggap rawan ghosting (bisa negatif). */
export function daysUntilGhosting(app: Application, now: number = Date.now()): number {
  const updated = new Date(app.lastUpdatedAt).getTime();
  if (Number.isNaN(updated)) return 0;
  return GHOSTING_THRESHOLD_DAYS - Math.floor((now - updated) / DAY_MS);
}

/**
 * Simulasi ghosting: mundurkan `lastUpdatedAt` 15 hari (immutable).
 * Mengembalikan objek Application baru, tidak memutasi input.
 */
export function simulateGhostingApp(app: Application, now: number = Date.now()): Application {
  const base = new Date(app.lastUpdatedAt).getTime();
  const anchor = Number.isNaN(base) ? now : base;
  return {
    ...app,
    lastUpdatedAt: new Date(anchor - GHOSTING_SIMULATION_DAYS * DAY_MS).toISOString(),
  };
}
