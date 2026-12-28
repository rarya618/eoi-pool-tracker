import type { CutoffPoint, Subclass } from "../data/occupations";
import type { Round } from "../data/rounds";

export const SUBCLASSES: Subclass[] = ["189", "190", "491"];

/** The lowest invited score in the most recent month that had invitations. */
export function latestInvited(points: CutoffPoint[]): CutoffPoint | undefined {
  return points.findLast((p) => p.invited);
}

export interface CutoffSummary {
  months: number;
  invitedMonths: number;
  min: number;
  max: number;
  average: number;
}

/** Null when no month in the list had invitations. */
export function summarise(points: CutoffPoint[]): CutoffSummary | null {
  const scores = points.filter((p) => p.invited).map((p) => p.cutoff);
  if (scores.length === 0) return null;
  return {
    months: points.length,
    invitedMonths: scores.length,
    min: Math.min(...scores),
    max: Math.max(...scores),
    average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
  };
}

export interface LatestCutoff {
  cutoff: number;
  date: string;
}

/** For each occupation and subclass, the last month with invitations. Rounds must be oldest first. */
export function latestByOccupation(rounds: Round[]): Map<string, Partial<Record<Subclass, LatestCutoff>>> {
  const map = new Map<string, Partial<Record<Subclass, LatestCutoff>>>();
  for (const round of rounds) {
    for (const row of round.results) {
      if (!row.invited) continue;
      map.set(row.anzsco, { ...map.get(row.anzsco), [round.subclass]: { cutoff: row.cutoff, date: round.date } });
    }
  }
  return map;
}

// Dates are plain calendar months, so format them in UTC to avoid slipping a day.
export function formatMonth(isoDate: string, month: "long" | "short" = "long"): string {
  return new Date(isoDate).toLocaleDateString("en-AU", { month, year: "numeric", timeZone: "UTC" });
}
