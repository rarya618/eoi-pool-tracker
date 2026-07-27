// Points test logic modelled on the Australian General Skilled Migration
// points table (Department of Home Affairs). Simplified for a self-service
// estimate — always confirm against the official SkillSelect points table.

export type AgeBracket = "" | "18-24" | "25-32" | "33-39" | "40-44" | "45+";
export type EnglishLevel = "competent" | "proficient" | "superior";
export type EmploymentOverseas = "lt3" | "3-4" | "5-7" | "8-10";
export type EmploymentAustralian = "lt1" | "1-2" | "3-4" | "5-7" | "8-10";
export type Qualification = "none" | "diploma_trade" | "bachelor_master" | "doctorate";
export type PartnerStatus = "single_or_citizen" | "skilled_and_english" | "english_only" | "unskilled";
export type Nomination = "subclass_189" | "subclass_190" | "subclass_491";

export interface CalculatorInputs {
  ageBracket: AgeBracket;
  english: EnglishLevel;
  employmentOverseas: EmploymentOverseas;
  employmentAustralian: EmploymentAustralian;
  qualification: Qualification;
  stemQualification: boolean;
  australianStudy: boolean;
  regionalStudy: boolean;
  communityLanguage: boolean;
  professionalYear: boolean;
  partnerStatus: PartnerStatus;
  nomination: Nomination;
}

export interface PointsResult {
  age: number;
  english: number;
  employment: number;
  education: number;
  additional: number;
  partner: number;
  nomination: number;
  total: number;
}

export const defaultInputs: CalculatorInputs = {
  ageBracket: "25-32",
  english: "proficient",
  employmentOverseas: "3-4",
  employmentAustralian: "1-2",
  qualification: "bachelor_master",
  stemQualification: false,
  australianStudy: false,
  regionalStudy: false,
  communityLanguage: false,
  professionalYear: false,
  partnerStatus: "single_or_citizen",
  nomination: "subclass_189",
};

export const ageOptions: { value: AgeBracket; label: string; points: number }[] = [
  { value: "", label: "Select age range", points: 0 },
  { value: "18-24", label: "18–24 years (25 pts)", points: 25 },
  { value: "25-32", label: "25–32 years (30 pts)", points: 30 },
  { value: "33-39", label: "33–39 years (25 pts)", points: 25 },
  { value: "40-44", label: "40–44 years (15 pts)", points: 15 },
  { value: "45+", label: "45 years and above (0 pts)", points: 0 },
];

export const englishOptions: { value: EnglishLevel; label: string; points: number }[] = [
  { value: "competent", label: "Competent (0 pts)", points: 0 },
  { value: "proficient", label: "Proficient (10 pts)", points: 10 },
  { value: "superior", label: "Superior (20 pts)", points: 20 },
];

export const employmentOverseasOptions: { value: EmploymentOverseas; label: string; points: number }[] = [
  { value: "lt3", label: "Less than 3 years (0 pts)", points: 0 },
  { value: "3-4", label: "3–4 years (5 pts)", points: 5 },
  { value: "5-7", label: "5–7 years (10 pts)", points: 10 },
  { value: "8-10", label: "8–10 years (15 pts)", points: 15 },
];

export const employmentAustralianOptions: { value: EmploymentAustralian; label: string; points: number }[] = [
  { value: "lt1", label: "Less than 1 year (0 pts)", points: 0 },
  { value: "1-2", label: "1–2 years (5 pts)", points: 5 },
  { value: "3-4", label: "3–4 years (10 pts)", points: 10 },
  { value: "5-7", label: "5–7 years (15 pts)", points: 15 },
  { value: "8-10", label: "8–10 years (20 pts)", points: 20 },
];

export const qualificationOptions: { value: Qualification; label: string; points: number }[] = [
  { value: "none", label: "None (0 pts)", points: 0 },
  { value: "diploma_trade", label: "Diploma / Trade (10 pts)", points: 10 },
  { value: "bachelor_master", label: "Bachelor / Master Degree (15 pts)", points: 15 },
  { value: "doctorate", label: "Doctorate Degree (20 pts)", points: 20 },
];

export const partnerOptions: { value: PartnerStatus; label: string; points: number }[] = [
  { value: "single_or_citizen", label: "Single or Partner is Citizen/PR (10 pts)", points: 10 },
  { value: "skilled_and_english", label: "Partner has Skills + English (10 pts)", points: 10 },
  { value: "english_only", label: "Partner has English only (5 pts)", points: 5 },
  { value: "unskilled", label: "Unskilled Partner (0 pts)", points: 0 },
];

export const nominationOptions: { value: Nomination; label: string; points: number }[] = [
  { value: "subclass_189", label: "Subclass 189 (Skilled Independent)", points: 0 },
  { value: "subclass_190", label: "Subclass 190 (State Nominated +5)", points: 5 },
  { value: "subclass_491", label: "Subclass 491 (Regional Nominated +15)", points: 15 },
];

export const additionalPointsOptions: {
  key: "stemQualification" | "australianStudy" | "regionalStudy" | "communityLanguage" | "professionalYear";
  label: string;
  hint: string;
  points: number;
}[] = [
  {
    key: "stemQualification",
    label: "Specialist education qualification (STEM)",
    hint: "Masters (by research) or Doctorate in a STEM field, awarded by an Australian institution, with at least 2 academic years of study including a substantial research component",
    points: 10,
  },
  {
    key: "australianStudy",
    label: "Australian study requirement",
    hint: "At least 2 academic years of study in Australia, in English",
    points: 5,
  },
  {
    key: "regionalStudy",
    label: "Study in regional Australia",
    hint: "Meets the Australian study requirement in a regional area",
    points: 5,
  },
  {
    key: "communityLanguage",
    label: "Credentialled community language (NAATI)",
    hint: "NAATI accreditation as a translator or interpreter",
    points: 5,
  },
  {
    key: "professionalYear",
    label: "Professional Year in Australia",
    hint: "Completed in your nominated field within the last 4 years",
    points: 5,
  },
];

function pointsFor<T extends string>(options: { value: T; points: number }[], value: T): number {
  return options.find((o) => o.value === value)?.points ?? 0;
}

export function calculatePoints(inputs: CalculatorInputs): PointsResult {
  const age = pointsFor(ageOptions, inputs.ageBracket);
  const english = pointsFor(englishOptions, inputs.english);
  const overseas = pointsFor(employmentOverseasOptions, inputs.employmentOverseas);
  const australian = pointsFor(employmentAustralianOptions, inputs.employmentAustralian);
  const employment = Math.min(20, overseas + australian);
  const education = pointsFor(qualificationOptions, inputs.qualification);
  const additional = additionalPointsOptions.reduce(
    (sum, o) => sum + (inputs[o.key] ? o.points : 0),
    0,
  );
  const partner = pointsFor(partnerOptions, inputs.partnerStatus);
  const nomination = pointsFor(nominationOptions, inputs.nomination);

  const total = age + english + employment + education + additional + partner + nomination;

  return { age, english, employment, education, additional, partner, nomination, total };
}

export const PASS_MARK = 65;
