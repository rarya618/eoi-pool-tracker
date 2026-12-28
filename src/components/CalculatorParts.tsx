import type { ReactNode } from "react";
import Icon from "./Icon";

export function Section({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <section className="bg-surface-container-lowest border border-outline-variant p-8 rounded-lg shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <Icon name={icon} className="text-primary" />
        <h2 className="font-headline-sm text-headline-sm">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="font-label-md text-label-md text-on-surface-variant block">{label}</span>
      {children}
    </label>
  );
}

export const selectClass =
  "w-full h-11 px-4 border border-outline rounded-lg bg-surface-container-lowest form-focus-ring";

export function ScorePanel({
  total,
  breakdown,
  verdict,
}: {
  total: ReactNode;
  breakdown: { label: string; value: ReactNode }[];
  verdict: string;
}) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col">
      <div className="bg-primary p-6 text-on-primary">
        <p className="font-label-sm text-label-sm uppercase tracking-wider opacity-80">Estimated Score</p>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="font-display text-display leading-none">{total}</span>
          <span className="font-headline-sm text-headline-sm opacity-80">pts</span>
        </div>
      </div>
      <div className="p-6 space-y-4">
        <h3 className="font-label-md text-label-md text-on-surface border-b border-outline-variant pb-2">Breakdown</h3>
        <div className="space-y-3">
          {breakdown.map((line) => (
            <div key={line.label} className="flex justify-between items-center text-body-md">
              <span className="text-on-surface-variant">{line.label}</span>
              <span className="font-bold text-primary">{line.value} pts</span>
            </div>
          ))}
        </div>
        <div className="pt-4 mt-4 border-t border-dashed border-outline">
          <p className="text-center text-label-sm text-on-surface-variant">
            {verdict}
          </p>
        </div>
      </div>
    </div>
  );
}
