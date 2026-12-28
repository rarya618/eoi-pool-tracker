import type { ReactNode } from "react";

/** White band that opens every page except the planner. */
export default function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-white">
      <div className="page py-8 md:py-10">
        <h1 className="page-title">{title}</h1>
        {children}
      </div>
    </div>
  );
}
