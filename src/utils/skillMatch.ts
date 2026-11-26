function normalize(skill: string): string {
  return skill.trim().toLowerCase();
}

/**
 * Persentase skill yang cocok (case-insensitive).
 * `Math.round(cocok / total * 100)`.
 */
export function calcSkillMatch(required: string[], owned: string[]): number {
  const requiredSkills = required.map(normalize).filter(Boolean);
  if (requiredSkills.length === 0) return 0;

  const ownedSet = new Set(owned.map(normalize).filter(Boolean));
  const matched = requiredSkills.filter((skill) => ownedSet.has(skill)).length;

  return Math.round((matched / requiredSkills.length) * 100);
}

export type MatchTone = 'green' | 'yellow' | 'red';

export function matchTone(score: number): MatchTone {
  if (score >= 70) return 'green';
  if (score >= 40) return 'yellow';
  return 'red';
}

export const MATCH_TONE_CLASS: Record<MatchTone, string> = {
  green: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  yellow: 'bg-amber-100 text-amber-700 ring-amber-200',
  red: 'bg-red-100 text-red-700 ring-red-200',
};
