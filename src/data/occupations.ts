// Illustrative sample dataset — structured to mirror the shape of published
// SkillSelect round results. Replace with live department data before
// relying on this for real invitation decisions.

export type Subclass = "189" | "190";

export interface CutoffPoint {
  roundId: string;
  date: string; // ISO date
  subclass: Subclass;
  cutoff: number;
  invited: boolean;
}

export interface Occupation {
  id: string;
  anzsco: string;
  name: string;
  proRata: boolean;
  history: CutoffPoint[];
}

const dates = [
  "2026-01-14",
  "2026-02-11",
  "2026-02-25",
  "2026-03-25",
  "2026-04-22",
  "2026-05-20",
  "2026-06-17",
  "2026-07-15",
];

function buildHistory(
  subclass: Subclass,
  scores: number[],
  invited: boolean[] = [],
): CutoffPoint[] {
  return scores.map((cutoff, i) => ({
    roundId: `r${i + 1}-${subclass}`,
    date: dates[i],
    subclass,
    cutoff,
    invited: invited[i] ?? true,
  }));
}

export const occupations: Occupation[] = [
  {
    id: "software-engineer",
    anzsco: "261313",
    name: "Software Engineer",
    proRata: true,
    history: buildHistory("189", [92, 92, 93, 93, 90, 90, 88, 88]),
  },
  {
    id: "ict-business-analyst",
    anzsco: "261111",
    name: "ICT Business Analyst",
    proRata: true,
    history: buildHistory("189", [95, 95, 95, 93, 90, 90, 90, 88]),
  },
  {
    id: "developer-programmer",
    anzsco: "261312",
    name: "Developer Programmer",
    proRata: true,
    history: buildHistory("189", [91, 91, 91, 90, 88, 88, 87, 85]),
  },
  {
    id: "accountant-general",
    anzsco: "221111",
    name: "Accountant (General)",
    proRata: true,
    history: buildHistory("189", [95, 95, 95, 95, 93, 93, 90, 90]),
  },
  {
    id: "external-auditor",
    anzsco: "221213",
    name: "External Auditor",
    proRata: true,
    history: buildHistory("189", [90, 90, 88, 88, 85, 85, 85, 85]),
  },
  {
    id: "civil-engineer",
    anzsco: "233211",
    name: "Civil Engineer",
    proRata: false,
    history: buildHistory("189", [75, 75, 75, 75, 70, 70, 70, 70]),
  },
  {
    id: "mechanical-engineer",
    anzsco: "233512",
    name: "Mechanical Engineer",
    proRata: false,
    history: buildHistory("189", [70, 70, 70, 70, 65, 65, 65, 65]),
  },
  {
    id: "registered-nurse-aged-care",
    anzsco: "254412",
    name: "Registered Nurse (Aged Care)",
    proRata: false,
    history: buildHistory("189", [65, 65, 65, 65, 65, 65, 65, 65]),
  },
  {
    id: "registered-nurse-medical",
    anzsco: "254425",
    name: "Registered Nurse (Medical)",
    proRata: false,
    history: buildHistory("189", [65, 65, 65, 65, 65, 65, 65, 65]),
  },
  {
    id: "electrician-general",
    anzsco: "341111",
    name: "Electrician (General)",
    proRata: false,
    history: buildHistory("189", [65, 65, 65, 65, 65, 65, 65, 65]),
  },
  {
    id: "chef",
    anzsco: "351311",
    name: "Chef",
    proRata: false,
    history: buildHistory(
      "189",
      [65, 65, 65, 65, 0, 0, 0, 0],
      [true, true, true, true, false, false, false, false],
    ),
  },
  {
    id: "secondary-school-teacher",
    anzsco: "241411",
    name: "Secondary School Teacher",
    proRata: false,
    history: buildHistory("189", [70, 70, 65, 65, 65, 65, 65, 65]),
  },
  {
    id: "quantity-surveyor",
    anzsco: "233213",
    name: "Quantity Surveyor",
    proRata: false,
    history: buildHistory("189", [70, 70, 65, 65, 65, 65, 65, 65]),
  },
  {
    id: "solicitor",
    anzsco: "271199",
    name: "Solicitor",
    proRata: false,
    history: buildHistory(
      "189",
      [75, 75, 70, 0, 0, 0, 0, 0],
      [true, true, true, false, false, false, false, false],
    ),
  },
];

export function findOccupation(idOrAnzsco: string): Occupation | undefined {
  return occupations.find(
    (o) => o.id === idOrAnzsco || o.anzsco === idOrAnzsco,
  );
}

export function searchOccupations(query: string): Occupation[] {
  const q = query.trim().toLowerCase();
  if (!q) return occupations;
  return occupations.filter(
    (o) => o.name.toLowerCase().includes(q) || o.anzsco.includes(q),
  );
}
