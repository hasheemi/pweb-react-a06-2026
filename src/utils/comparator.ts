import type { Application, WorkMode } from '../types';
import { calcSkillMatch } from './skillMatch';

export const MODE_SCORE: Record<WorkMode, number> = {
  Remote: 100,
  Hybrid: 75,
  Onsite: 50,
};

export interface OfferScore {
  app: Application;
  skillMatch: number;
  modeScore: number;
  normalizedSalary: number;
  score: number;
}

/**
 * Skor offer:
 * normalizedSalary = salaryOffer / maxSalaryAmongOffers
 * score = normalizedSalary*0.5 + modeScore*0.25 + skillMatch*0.25
 */
export function scoreOffers(offers: Application[], ownedSkills: string[]): OfferScore[] {
  const maxSalary = offers.reduce((max, offer) => {
    const salary = offer.salaryOffer ?? 0;
    return salary > max ? salary : max;
  }, 0);

  return offers.map((offer) => {
    const salary = offer.salaryOffer ?? 0;
    const normalizedSalary = maxSalary > 0 ? salary / maxSalary : 0;
    const modeScore = MODE_SCORE[offer.workMode];
    const skillMatch = calcSkillMatch(offer.requiredSkills, ownedSkills);
    const score = normalizedSalary * 0.5 + modeScore * 0.25 + skillMatch * 0.25;

    return {
      app: offer,
      skillMatch,
      modeScore,
      normalizedSalary,
      score: Math.round(score * 10) / 10,
    };
  });
}

export function bestOffer(scores: OfferScore[]): OfferScore | null {
  return scores.reduce<OfferScore | null>((best, current) => {
    if (!best) return current;
    return current.score > best.score ? current : best;
  }, null);
}
