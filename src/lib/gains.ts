// Steps that would raise a score, worked out by re-running the points test
// with one answer changed. No points are written here: they all come from
// points.ts and points2027.ts.
import type { Factor } from "./factors";
import {
  ageOptions,
  calculatePoints,
  employmentAustralianOptions,
  employmentOverseasOptions,
  type AgeBracket,
  type CalculatorInputs,
  type PointsResult,
} from "./points";
import {
  ageOptions2027,
  calculatePoints2027,
  type Age2027,
  type Inputs2027,
  type Range,
  type Result2027,
} from "./points2027";

interface Step<I> {
  id: string;
  /** Steps with the same key change the same answer, so only one can be tried at a time. */
  key: keyof I;
  factor: Factor;
  label: string;
  patch: Partial<I>;
}

export interface Gain<I> extends Step<I> {
  delta: Range;
}

/** Points for one factor, plus any part that depends on something unpublished. */
export type FactorPoints = Record<Factor, Range>;

const exact = (n: number): Range => ({ min: n, max: n });

export function oldFactorPoints(r: PointsResult): FactorPoints {
  return {
    age: exact(r.age),
    english: exact(r.english),
    work: exact(r.employment),
    education: exact(r.education),
    extra: exact(r.additional),
    partner: exact(r.partner),
    nomination: exact(r.nomination),
  };
}

export function newFactorPoints(r: Result2027): FactorPoints {
  return {
    age: exact(r.age),
    english: exact(r.english),
    work: exact(r.work),
    education: exact(r.education),
    extra: exact(r.additional),
    partner: exact(r.partner),
    nomination: r.nomination,
  };
}

export function applyPlan<I>(inputs: I, gains: Gain<I>[], plan: string[]): I {
  return gains
    .filter((g) => plan.includes(g.id))
    .reduce((acc, g) => ({ ...acc, ...g.patch }), inputs);
}

export function togglePlan<I>(gains: Gain<I>[], plan: string[], id: string): string[] {
  if (plan.includes(id)) return plan.filter((p) => p !== id);
  const key = gains.find((g) => g.id === id)?.key;
  const sameAnswer = gains.filter((g) => g.key === key).map((g) => g.id);
  return [...plan.filter((p) => !sameAnswer.includes(p)), id];
}

function rank<I>(steps: Step<I>[], inputs: I, total: (i: I) => Range): Gain<I>[] {
  const now = total(inputs);
  return steps
    .map((s) => {
      const then = total({ ...inputs, ...s.patch });
      return { ...s, delta: { min: then.min - now.min, max: then.max - now.max } };
    })
    .filter((g) => g.delta.max > 0)
    .sort((a, b) => b.delta.max - a.delta.max);
}

function after<T extends string>(options: { value: T }[], value: T): T | undefined {
  return options[options.findIndex((o) => o.value === value) + 1]?.value;
}

const years = (value: string) => value.replace("-", "–");

export function oldGains(inputs: CalculatorInputs, plan: string[]): Gain<CalculatorInputs>[] {
  const steps: Step<CalculatorInputs>[] = [
    { id: "english-proficient", key: "english", factor: "english", label: "Reach Proficient English", patch: { english: "proficient" } },
    { id: "english-superior", key: "english", factor: "english", label: "Reach Superior English", patch: { english: "superior" } },
    { id: "study-diploma", key: "qualification", factor: "education", label: "Gain a diploma or trade qualification", patch: { qualification: "diploma_trade" } },
    { id: "study-bachelor", key: "qualification", factor: "education", label: "Gain a bachelor or master degree", patch: { qualification: "bachelor_master" } },
    { id: "study-doctorate", key: "qualification", factor: "education", label: "Complete a doctorate", patch: { qualification: "doctorate" } },
    { id: "extra-stem", key: "stemQualification", factor: "extra", label: "Complete an Australian research masters or doctorate in STEM", patch: { stemQualification: true } },
    { id: "extra-study", key: "australianStudy", factor: "extra", label: "Study in Australia for 2 academic years", patch: { australianStudy: true } },
    { id: "extra-language", key: "communityLanguage", factor: "extra", label: "Gain a NAATI community language credential", patch: { communityLanguage: true } },
    { id: "extra-year", key: "professionalYear", factor: "extra", label: "Complete a Professional Year", patch: { professionalYear: true } },
    { id: "nomination-190", key: "nomination", factor: "nomination", label: "Get state or territory nomination (subclass 190)", patch: { nomination: "subclass_190" } },
    { id: "nomination-491", key: "nomination", factor: "nomination", label: "Get regional nomination (subclass 491)", patch: { nomination: "subclass_491" } },
  ];

  const overseas = after(employmentOverseasOptions, inputs.employmentOverseas);
  if (overseas) {
    steps.push({ id: "work-overseas", key: "employmentOverseas", factor: "work", label: `Reach ${years(overseas)} years of work outside Australia`, patch: { employmentOverseas: overseas } });
  }
  const australian = after(employmentAustralianOptions, inputs.employmentAustralian);
  if (australian) {
    steps.push({ id: "work-australian", key: "employmentAustralian", factor: "work", label: `Reach ${years(australian)} years of work in Australia`, patch: { employmentAustralian: australian } });
  }
  // Regional study only counts on top of the Australian study requirement.
  if (inputs.australianStudy || plan.includes("extra-study")) {
    steps.push({ id: "extra-regional", key: "regionalStudy", factor: "extra", label: "Do that study in regional Australia", patch: { regionalStudy: true } });
  }
  if (inputs.partnerStatus !== "single_or_citizen") {
    steps.push(
      { id: "partner-english", key: "partnerStatus", factor: "partner", label: "Partner meets the English requirement", patch: { partnerStatus: "english_only" } },
      { id: "partner-skilled", key: "partnerStatus", factor: "partner", label: "Partner meets the skills and English requirements", patch: { partnerStatus: "skilled_and_english" } },
    );
  }

  return rank(steps, inputs, (i) => exact(calculatePoints(i).total));
}

export function newGains(inputs: Inputs2027, plan: string[]): Gain<Inputs2027>[] {
  const steps: Step<Inputs2027>[] = [
    { id: "english-proficient", key: "english", factor: "english", label: "Reach Proficient English", patch: { english: "proficient" } },
    { id: "english-superior", key: "english", factor: "english", label: "Reach Superior English", patch: { english: "superior" } },
    { id: "work-2", key: "work", factor: "work", label: "Reach 2 years of work in a Skill Level 2 occupation", patch: { work: "skill_level_2" } },
    { id: "work-1", key: "work", factor: "work", label: "Reach 2 years of work in a Skill Level 1 occupation", patch: { work: "skill_level_1" } },
    { id: "study-diploma", key: "education", factor: "education", label: "Gain an Australian diploma or trade qualification", patch: { education: "diploma_trade" } },
    { id: "study-bachelor", key: "education", factor: "education", label: "Gain a bachelor degree or higher", patch: { education: "bachelor" } },
    { id: "study-doctorate", key: "education", factor: "education", label: "Complete a doctorate", patch: { education: "doctorate" } },
    { id: "study-priority", key: "education", factor: "education", label: "Meet the priority skills requirement (list not published yet)", patch: { education: "priority_skills" } },
    { id: "extra-study", key: "australianStudy", factor: "extra", label: "Study in Australia for 2 academic years", patch: { australianStudy: true } },
    { id: "extra-language", key: "communityLanguage", factor: "extra", label: "Gain a NAATI community language credential", patch: { communityLanguage: true } },
  ];

  if (inputs.visa === "189") {
    steps.push(
      { id: "nomination-190", key: "visa", factor: "nomination", label: "Get state or territory nomination (subclass 190)", patch: { visa: "190" } },
      { id: "nomination-491", key: "visa", factor: "nomination", label: "Get regional nomination (subclass 491)", patch: { visa: "491" } },
    );
  }

  const visa = inputs.visa !== "189" || plan.includes("nomination-190") || plan.includes("nomination-491");
  const gains = rank(steps, inputs, (i) => calculatePoints2027(i).total);

  // Regional study needs both the study requirement and a nominated visa,
  // either of which may only be in the plan.
  if (visa && !inputs.regionalStudy && (inputs.australianStudy || plan.includes("extra-study"))) {
    const base: Inputs2027 = { ...inputs, australianStudy: true, visa: inputs.visa === "189" ? "190" : inputs.visa };
    const [regional] = rank<Inputs2027>(
      [{ id: "extra-regional", key: "regionalStudy", factor: "extra", label: "Do that study in regional Australia", patch: { regionalStudy: true } }],
      base,
      (i) => calculatePoints2027(i).total,
    );
    if (regional) gains.push(regional);
  }
  return gains;
}

export interface Birthday {
  age: number;
  /** Null when that birthday ends eligibility. */
  delta: number | null;
}

/** What the next age bracket does to the score. */
function nextBirthday<T extends string>(options: { value: T; points: number }[], value: T): Birthday | null {
  const i = options.findIndex((o) => o.value === value);
  const next = options[i + 1];
  if (!value || !next) return null;
  const age = parseInt(next.value, 10);
  return { age, delta: age >= 45 ? null : next.points - options[i].points };
}

export const oldBirthday = (age: AgeBracket) => nextBirthday(ageOptions, age);
export const newBirthday = (age: Age2027) => nextBirthday(ageOptions2027, age);

export function formatRange({ min, max }: Range): string {
  return min === max ? String(min) : `${min}–${max}`;
}
