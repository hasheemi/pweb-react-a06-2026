import type { JobListing, JobSource } from '../types';

const API_URL = 'https://remotive.com/api/remote-jobs?category=software-dev&limit=30';
const LOCAL_URL = '/magang-fallback.json';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function readString(source: UnknownRecord, key: string): string {
  const value = source[key];
  return typeof value === 'string' ? value : '';
}

function readNumber(source: UnknownRecord, key: string, fallback: number): number {
  const value = source[key];
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function readStringArray(source: UnknownRecord, key: string): string[] {
  const value = source[key];
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
}

function toJobListing(value: unknown, index: number): JobListing | null {
  if (!isRecord(value)) return null;

  const title = readString(value, 'title');
  const company = readString(value, 'company_name');
  if (!title || !company) return null;

  const tags = readStringArray(value, 'tags');
  const requiredSkills = readStringArray(value, 'requiredSkills');

  return {
    id: readNumber(value, 'id', index + 1),
    title,
    company_name: company,
    category: readString(value, 'category') || 'Umum',
    candidate_required_location: readString(value, 'candidate_required_location') || 'Remote',
    salary: readString(value, 'salary') || 'Tidak disebutkan',
    tags: tags.length > 0 ? tags : requiredSkills,
  };
}

function extractJobs(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (isRecord(payload) && Array.isArray(payload.jobs)) return payload.jobs;
  return [];
}

/**
 * Ambil lowongan dari Remotive API atau file fallback lokal.
 * `signal` dipakai untuk membatalkan request saat unmount / ganti sumber.
 */
export async function fetchJobs(source: JobSource, signal: AbortSignal): Promise<JobListing[]> {
  const url = source === 'api' ? API_URL : LOCAL_URL;

  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat lowongan (HTTP ${response.status}).`);
  }

  const payload: unknown = await response.json();
  const jobs = extractJobs(payload)
    .map(toJobListing)
    .filter((job): job is JobListing => job !== null);

  if (jobs.length === 0) {
    throw new Error('Sumber lowongan tidak mengembalikan data yang valid.');
  }

  return jobs;
}
