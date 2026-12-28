import { Navigate, useLocation } from "react-router-dom";
import { useScoring } from "../lib/scoring";

/** Sends unprefixed URLs such as /trends?occupation=… to the matching scoring. */
export default function ScoringRedirect({ to }: { to?: string }) {
  const { pathname, search } = useLocation();
  const scoring = useScoring();
  return <Navigate to={`/${scoring}${to ?? pathname}${search}`} replace />;
}
