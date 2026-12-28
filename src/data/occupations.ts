export type Subclass = "189" | "190" | "491";

export interface CutoffPoint {
  roundId: string;
  date: string; // ISO date
  subclass: Subclass;
  cutoff: number;
  invited: boolean;
  invitedCount: number;
}

export interface Occupation {
  id: string;
  anzsco: string;
  name: string;
  proRata: boolean;
  history: CutoffPoint[];
}

export function findOccupation(list: Occupation[], idOrAnzsco: string): Occupation | undefined {
  return list.find((o) => o.id === idOrAnzsco || o.anzsco === idOrAnzsco);
}

export function searchOccupations(list: Occupation[], query: string): Occupation[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((o) => o.name.toLowerCase().includes(q) || o.anzsco.includes(q));
}
