import { useLocation } from "react-router-dom";

// "old" is the points test for visa applications made before 1 July 2027,
// "new" the one that replaces it (see points2027.ts).
export type Scoring = "old" | "new";

// First SkillSelect snapshot month treated as new-test scores. This is an
// assumption: EOIs can be updated for the new test from April 2027, and an
// invitation stays open for 60 days, so months either side of July may mix both.
// Revisit once Home Affairs shows how it reports those rounds.
const FIRST_NEW_ROUND = "2027-07-01";

export function isScoring(value: string | undefined): value is Scoring {
  return value === "old" || value === "new";
}

/** Which test's scores a round holds, from its ISO date. */
export function scoringForRound(isoDate: string): Scoring {
  return isoDate >= FIRST_NEW_ROUND ? "new" : "old";
}

/** Everything under /old is the old test's section. The rest of the site uses the new one. */
export function useScoring(): Scoring {
  return useLocation().pathname.split("/")[1] === "old" ? "old" : "new";
}
