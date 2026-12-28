import { createContext, useContext } from "react";
import {
  ageOptions,
  defaultInputs,
  employmentAustralianOptions,
  employmentOverseasOptions,
  englishOptions,
  nominationOptions,
  partnerOptions,
  qualificationOptions,
  type CalculatorInputs,
} from "./points";
import {
  ageOptions2027,
  defaultInputs2027,
  educationOptions2027,
  englishOptions2027,
  partnerOptions2027,
  stateGroupOptions2027,
  visaOptions2027,
  workOptions2027,
  type Inputs2027,
} from "./points2027";

/** One test's answers, plus the ids of the steps being tried on top of them. */
export interface Answers<I> {
  inputs: I;
  plan: string[];
  /** False while the form still holds the example answers. */
  edited: boolean;
}

export interface PlannerState {
  old: Answers<CalculatorInputs>;
  new: Answers<Inputs2027>;
  occupationId: string | null;
}

export const initialPlanner: PlannerState = {
  old: { inputs: defaultInputs, plan: [], edited: false },
  new: { inputs: defaultInputs2027, plan: [], edited: false },
  occupationId: null,
};

const STORAGE_KEY = "eoi-planner";

type Allowed = Record<string, { value: string }[]>;

const oldAllowed: Allowed = {
  ageBracket: ageOptions,
  english: englishOptions,
  employmentOverseas: employmentOverseasOptions,
  employmentAustralian: employmentAustralianOptions,
  qualification: qualificationOptions,
  partnerStatus: partnerOptions,
  nomination: nominationOptions,
};

const newAllowed: Allowed = {
  age: ageOptions2027,
  english: englishOptions2027,
  work: workOptions2027,
  education: educationOptions2027,
  partner: partnerOptions2027,
  visa: visaOptions2027,
  stateGroup: stateGroupOptions2027,
};

/** Keeps only saved answers the current form still offers. */
function restore<I extends object>(saved: unknown, defaults: I, allowed: Allowed): Answers<I> {
  const s = (saved ?? {}) as Partial<Answers<Record<string, unknown>>>;
  const inputs = Object.fromEntries(
    Object.entries(defaults).map(([key, fallback]) => {
      const value = s.inputs?.[key];
      const valid = allowed[key] ? allowed[key].some((o) => o.value === value) : typeof value === "boolean";
      return [key, valid ? value : fallback];
    }),
  ) as I;
  const plan = Array.isArray(s.plan) ? s.plan.filter((p) => typeof p === "string") : [];
  return { inputs, plan, edited: s.edited === true };
}

export function loadPlanner(): PlannerState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved) return initialPlanner;
    return {
      old: restore(saved.old, defaultInputs, oldAllowed),
      new: restore(saved.new, defaultInputs2027, newAllowed),
      occupationId: typeof saved.occupationId === "string" ? saved.occupationId : null,
    };
  } catch {
    return initialPlanner;
  }
}

export function savePlanner(state: PlannerState) {
  try {
    if (state === initialPlanner) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked or full. The planner still works for this visit.
  }
}

interface PlannerContextValue {
  planner: PlannerState;
  setPlanner: (update: (prev: PlannerState) => PlannerState) => void;
}

export const PlannerContext = createContext<PlannerContextValue>({
  planner: initialPlanner,
  setPlanner: () => {},
});

export function usePlanner() {
  return useContext(PlannerContext);
}
