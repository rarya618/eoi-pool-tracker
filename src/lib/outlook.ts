import type { Occupation } from "../data/occupations";

export function occupationOutlook(occ: Occupation): string {
  if (occ.history.length === 0) {
    return `No round history is available yet for ${occ.name}.`;
  }
  const latest = occ.history[occ.history.length - 1];
  const first = occ.history[0];
  const delta = latest.cutoff - first.cutoff;
  const trendWord = delta > 0 ? "tightened" : delta < 0 ? "eased" : "held steady";

  if (occ.proRata) {
    return `${occ.name} is managed against an annual pro-rata ceiling. Cutoffs have ${trendWord} over recent rounds as the allocation is worked through the program year, so timing an EOI submission can matter as much as the points total itself.`;
  }
  return `${occ.name} is invited whenever an EOI clears the minimum points threshold, subject to the occupation ceiling. Cutoffs have ${trendWord} over recent rounds, and candidates at or near the minimum can still see reasonably frequent invitations.`;
}

export function occupationVolatility(occ: Occupation): "Low" | "Medium" | "High" {
  const scores = occ.history.map((h) => h.cutoff).filter((c) => c > 0);
  if (scores.length < 2) return "Low";
  const range = Math.max(...scores) - Math.min(...scores);
  if (range <= 5) return "Low";
  if (range <= 15) return "Medium";
  return "High";
}

export function averageCutoff(occ: Occupation): number {
  const scores = occ.history.map((h) => h.cutoff).filter((c) => c > 0);
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}
