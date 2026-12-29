import type { ReactNode } from "react";

/** A titled block on a reading page: heading on the left, text on the right. */
export default function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-14 gap-y-3 border-t border-line py-9 first:border-0 md:grid-cols-[260px_minmax(0,68ch)]">
      <h2 className="text-[22px] font-bold leading-tight">{title}</h2>
      <div className="space-y-4 leading-relaxed">{children}</div>
    </section>
  );
}
