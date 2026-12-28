// Points test for visa applications made on or after 1 July 2027.
// Source: Schedule 6D as substituted by the Migration Amendment (Points Test
// Reform) Regulations 2026 (F2026L01742), Schedule 1, Part 2.
// https://www.legislation.gov.au/F2026L01742/asmade/text
//
// Only the highest-scoring item in each Part of Schedule 6D counts, so each
// Part is modelled as a single choice.

interface Option<T extends string> {
  value: T;
  label: string;
  points: number;
}

export type Age2027 = "18-20" | "21-29" | "30-33" | "34-36" | "37-39" | "40-41" | "42-43" | "44" | "45+";
export type English2027 = "competent" | "proficient" | "superior";
export type Work2027 = "none" | "skill_level_2" | "skill_level_1";
export type Education2027 = "none" | "diploma_trade" | "bachelor" | "doctorate" | "priority_skills";
export type Partner2027 =
  | "single_or_citizen"
  | "doctorate_superior"
  | "doctorate_proficient"
  | "doctorate"
  | "bachelor_superior"
  | "bachelor_proficient"
  | "bachelor"
  | "superior"
  | "proficient"
  | "none";
export type Visa2027 = "189" | "190" | "491";
export type StateGroup2027 = "unknown" | "1" | "2" | "3" | "4" | "5";

export interface Inputs2027 {
  age: Age2027;
  english: English2027;
  work: Work2027;
  education: Education2027;
  australianStudy: boolean;
  regionalStudy: boolean;
  communityLanguage: boolean;
  partner: Partner2027;
  visa: Visa2027;
  stateGroup: StateGroup2027;
}

export interface Range {
  min: number;
  max: number;
}

export interface Result2027 {
  age: number;
  english: number;
  work: number;
  education: number;
  additional: number;
  partner: number;
  /** A range until the applicant's state group is known. */
  nomination: Range;
  total: Range;
  /** Applicants must be under 45 at the time of invitation. */
  ageEligible: boolean;
}

export const defaultInputs2027: Inputs2027 = {
  age: "21-29",
  english: "proficient",
  work: "none",
  education: "bachelor",
  australianStudy: false,
  regionalStudy: false,
  communityLanguage: false,
  partner: "single_or_citizen",
  visa: "189",
  stateGroup: "unknown",
};

export const ageOptions2027: Option<Age2027>[] = [
  { value: "18-20", label: "18–20 years (35 pts)", points: 35 },
  { value: "21-29", label: "21–29 years (40 pts)", points: 40 },
  { value: "30-33", label: "30–33 years (32 pts)", points: 32 },
  { value: "34-36", label: "34–36 years (24 pts)", points: 24 },
  { value: "37-39", label: "37–39 years (16 pts)", points: 16 },
  { value: "40-41", label: "40–41 years (8 pts)", points: 8 },
  { value: "42-43", label: "42–43 years (4 pts)", points: 4 },
  { value: "44", label: "44 years (0 pts)", points: 0 },
  { value: "45+", label: "45 years and above (not eligible)", points: 0 },
];

export const englishOptions2027: Option<English2027>[] = [
  { value: "competent", label: "Competent (0 pts)", points: 0 },
  { value: "proficient", label: "Proficient (20 pts)", points: 20 },
  { value: "superior", label: "Superior (40 pts)", points: 40 },
];

export const workOptions2027: Option<Work2027>[] = [
  { value: "none", label: "Under 2 years, or Skill Level 3–5 (0 pts)", points: 0 },
  { value: "skill_level_2", label: "2+ years at ANZSCO Skill Level 2 (10 pts)", points: 10 },
  { value: "skill_level_1", label: "2+ years at ANZSCO Skill Level 1 (20 pts)", points: 20 },
];

export const educationOptions2027: Option<Education2027>[] = [
  { value: "none", label: "None (0 pts)", points: 0 },
  {
    value: "diploma_trade",
    label: "Australian diploma or trade, or award recognised by assessor (10 pts)",
    points: 10,
  },
  { value: "bachelor", label: "Bachelor degree or higher (20 pts)", points: 20 },
  { value: "doctorate", label: "Doctorate (50 pts)", points: 50 },
  { value: "priority_skills", label: "Meets the priority skills requirement (50 pts)", points: 50 },
];

export const partnerOptions2027: Option<Partner2027>[] = [
  { value: "single_or_citizen", label: "Single, or partner is a citizen/PR (20 pts)", points: 20 },
  { value: "doctorate_superior", label: "Doctorate + superior English (20 pts)", points: 20 },
  { value: "doctorate_proficient", label: "Doctorate + proficient English (15 pts)", points: 15 },
  { value: "doctorate", label: "Doctorate only (10 pts)", points: 10 },
  { value: "bachelor_superior", label: "Bachelor or higher + superior English (15 pts)", points: 15 },
  { value: "bachelor_proficient", label: "Bachelor or higher + proficient English (10 pts)", points: 10 },
  { value: "bachelor", label: "Bachelor or higher only (5 pts)", points: 5 },
  { value: "superior", label: "Superior English only (10 pts)", points: 10 },
  { value: "proficient", label: "Proficient English only (5 pts)", points: 5 },
  { value: "none", label: "None of these (0 pts)", points: 0 },
];

export const visaOptions2027: { value: Visa2027; label: string }[] = [
  { value: "189", label: "Subclass 189 (Skilled Independent)" },
  { value: "190", label: "Subclass 190 (State Nominated, +5 to +25)" },
  { value: "491", label: "Subclass 491 (Regional, +5 to +25)" },
];

export const stateGroupOptions2027: Option<StateGroup2027>[] = [
  { value: "unknown", label: "Not known yet (5–25 pts)", points: 0 },
  { value: "1", label: "Group 1 (5 pts)", points: 5 },
  { value: "2", label: "Group 2 (10 pts)", points: 10 },
  { value: "3", label: "Group 3 (15 pts)", points: 15 },
  { value: "4", label: "Group 4 (20 pts)", points: 20 },
  { value: "5", label: "Group 5 (25 pts)", points: 25 },
];

function pointsFor<T extends string>(options: Option<T>[], value: T): number {
  return options.find((o) => o.value === value)?.points ?? 0;
}

/** Regional study needs the Australian study requirement, and never counts for the 189. */
export function canClaimRegionalStudy(inputs: Inputs2027): boolean {
  return inputs.australianStudy && inputs.visa !== "189";
}

function nominationPoints({ visa, stateGroup }: Inputs2027): Range {
  if (visa === "189") return { min: 0, max: 0 };
  if (stateGroup === "unknown") return { min: 5, max: 25 };
  const points = pointsFor(stateGroupOptions2027, stateGroup);
  return { min: points, max: points };
}

export function calculatePoints2027(inputs: Inputs2027): Result2027 {
  const age = pointsFor(ageOptions2027, inputs.age);
  const english = pointsFor(englishOptions2027, inputs.english);
  const work = pointsFor(workOptions2027, inputs.work);
  const education = pointsFor(educationOptions2027, inputs.education);
  const additional =
    (inputs.australianStudy ? 5 : 0) +
    (inputs.regionalStudy && canClaimRegionalStudy(inputs) ? 5 : 0) +
    (inputs.communityLanguage ? 5 : 0);
  const partner = pointsFor(partnerOptions2027, inputs.partner);
  const nomination = nominationPoints(inputs);

  const base = age + english + work + education + additional + partner;

  return {
    age,
    english,
    work,
    education,
    additional,
    partner,
    nomination,
    total: { min: base + nomination.min, max: base + nomination.max },
    ageEligible: inputs.age !== "45+",
  };
}
