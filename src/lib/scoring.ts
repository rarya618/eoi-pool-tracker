import { createContext, useContext } from "react";

// "old" is the points test for visa applications made before 1 July 2027,
// "new" the one that replaces it (see points2027.ts).
export type Scoring = "old" | "new";

const NEW_TEST_START = new Date("2027-07-01T00:00:00+10:00");

// First SkillSelect snapshot month treated as new-test scores. This is an
// assumption: EOIs can be updated for the new test from April 2027, and an
// invitation stays open for 60 days, so months either side of July may mix both.
// Revisit once Home Affairs shows how it reports those rounds.
const FIRST_NEW_ROUND = "2027-07-01";

export const scoringOptions: { value: Scoring; label: string; hint: string }[] = [
  { value: "old", label: "Old scoring", hint: "Visa lodged by 30 June 2027" },
  { value: "new", label: "New scoring", hint: "Visa lodged from 1 July 2027" },
];

export function isScoring(value: string | undefined): value is Scoring {
  return value === "old" || value === "new";
}

export function defaultScoring(now = new Date()): Scoring {
  return now >= NEW_TEST_START ? "new" : "old";
}

/** Which test's scores a round holds, from its ISO date. */
export function scoringForRound(isoDate: string): Scoring {
  return isoDate >= FIRST_NEW_ROUND ? "new" : "old";
}

export const ScoringContext = createContext<Scoring>("old");

/** The scoring in the URL, or the last one viewed on pages that belong to neither. */
export function useScoring(): Scoring {
  return useContext(ScoringContext);
}
