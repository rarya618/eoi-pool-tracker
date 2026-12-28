import { Navigate, Outlet, useParams } from "react-router-dom";
import { isScoring } from "../lib/scoring";

/** Sends anything that isn't /old/… or /new/… home. */
export default function ScoringLayout() {
  const { scoring } = useParams();
  return isScoring(scoring) ? <Outlet /> : <Navigate to="/" replace />;
}
