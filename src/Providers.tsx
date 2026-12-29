import type { ReactNode } from "react";
import { AuthProvider } from "./lib/AuthProvider";
import DataProvider from "./lib/DataProvider";
import PlannerProvider from "./lib/PlannerProvider";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <DataProvider>
        <PlannerProvider>{children}</PlannerProvider>
      </DataProvider>
    </AuthProvider>
  );
}
