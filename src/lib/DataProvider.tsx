import type { ReactNode } from "react";
import { DataContext, useLoadAppData } from "./data";

export default function DataProvider({ children }: { children: ReactNode }) {
  const state = useLoadAppData();
  return <DataContext.Provider value={state}>{children}</DataContext.Provider>;
}
