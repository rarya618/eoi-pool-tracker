import { useEffect, useState, type ReactNode } from "react";
import { PlannerContext, loadPlanner, savePlanner } from "./planner";

/** Holds the planner's answers above the router and saves them in this browser. */
export default function PlannerProvider({ children }: { children: ReactNode }) {
  const [planner, setPlanner] = useState(loadPlanner);

  useEffect(() => savePlanner(planner), [planner]);

  return <PlannerContext.Provider value={{ planner, setPlanner }}>{children}</PlannerContext.Provider>;
}
