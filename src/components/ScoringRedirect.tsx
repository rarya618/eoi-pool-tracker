import { Navigate, useLocation } from "react-router-dom";
import type { Scoring } from "../lib/scoring";

/** Sends unprefixed URLs such as /trends?occupation=… to the test that has them. */
export default function ScoringRedirect({ to }: { to: Scoring }) {
  const { pathname, search } = useLocation();
  return <Navigate to={`/${to}${pathname}${search}`} replace />;
}
