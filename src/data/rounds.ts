import type { Subclass } from "./occupations";

export interface RoundResultRow {
  occupationId: string;
  anzsco: string;
  name: string;
  cutoff: number;
  invited: boolean;
}

export interface Round {
  id: string;
  date: string; // ISO date
  subclass: Subclass;
  totalInvitations: number;
  results: RoundResultRow[];
}

export function findRound(list: Round[], id: string): Round | undefined {
  return list.find((r) => r.id === id);
}
