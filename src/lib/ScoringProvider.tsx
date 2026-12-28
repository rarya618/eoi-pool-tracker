import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ScoringContext, defaultScoring, isScoring, type Scoring } from "./scoring";

export default function ScoringProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [last, setLast] = useState<Scoring>(() => defaultScoring());

  const segment = pathname.split("/")[1];
  const scoring = isScoring(segment) ? segment : last;
  if (scoring !== last) setLast(scoring);

  return <ScoringContext.Provider value={scoring}>{children}</ScoringContext.Provider>;
}
