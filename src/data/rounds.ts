import { occupations, type Subclass } from "./occupations";

export interface RoundResultRow {
  occupationId: string;
  anzsco: string;
  name: string;
  cutoff: number;
  invited: boolean;
}

export interface Round {
  id: string;
  date: string;
  subclass: Subclass;
  totalInvitations: number;
  results: RoundResultRow[];
}

const totalInvitationsByRound: Record<string, number> = {
  "r1-189": 1100,
  "r2-189": 1200,
  "r3-189": 1050,
  "r4-189": 1300,
  "r5-189": 900,
  "r6-189": 950,
  "r7-189": 800,
  "r8-189": 780,
};

const roundIds = Array.from(
  new Set(occupations.flatMap((o) => o.history.map((h) => h.roundId))),
).sort();

export const rounds: Round[] = roundIds.map((roundId) => {
  const results: RoundResultRow[] = [];
  let date = "";
  let subclass: Subclass = "189";

  for (const occ of occupations) {
    const point = occ.history.find((h) => h.roundId === roundId);
    if (!point) continue;
    date = point.date;
    subclass = point.subclass;
    results.push({
      occupationId: occ.id,
      anzsco: occ.anzsco,
      name: occ.name,
      cutoff: point.cutoff,
      invited: point.invited,
    });
  }

  return {
    id: roundId,
    date,
    subclass,
    totalInvitations: totalInvitationsByRound[roundId] ?? 1000,
    results: results.sort((a, b) => b.cutoff - a.cutoff),
  };
});

export const latestRound = rounds[rounds.length - 1];

export function findRound(id: string): Round | undefined {
  return rounds.find((r) => r.id === id);
}

export const lastUpdated = latestRound?.date ?? new Date().toISOString();
