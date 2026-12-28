import { useEffect, useRef } from "react";
import type { CutoffPoint } from "../data/occupations";
import { formatMonth } from "../lib/cutoffs";

const MAX_BAR = 115;

/** Lowest invited score each month. Filled bars are months your score would have reached. */
export default function CutoffBars({
  points,
  score,
  height = 130,
}: {
  points: CutoffPoint[];
  /** Your score for this subclass. Leave out when there isn't one to compare. */
  score?: number;
  height?: number;
}) {
  const top = Math.max(MAX_BAR, ...points.map((p) => p.cutoff));

  // Long histories stay readable by scrolling, not by squeezing the numbers. The newest months show first.
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [points.length]);

  return (
    <figure>
      <div ref={scroller} className="relative overflow-x-auto pb-1" tabIndex={points.length > 12 ? 0 : undefined}>
        <ol className="flex items-end gap-1.5" style={{ minWidth: points.length * 34 }}>
          {points.map((p) => {
            const reached = score === undefined || p.cutoff <= score;
            return (
              <li key={p.roundId} className="flex-1 text-center">
                <span className="sr-only">
                  {formatMonth(p.date)}: {p.invited ? p.cutoff : "no invitations"}
                </span>
                {p.invited ? (
                  <div
                    aria-hidden="true"
                    style={{ height: (p.cutoff / top) * height }}
                    className={`rounded-t-[3px] pt-1.5 text-sm font-bold ${
                      reached ? "bg-ink text-white" : "border-2 border-b-0 border-ink bg-white pt-1 text-ink"
                    }`}
                  >
                    {p.cutoff}
                  </div>
                ) : (
                  <div aria-hidden="true" className="h-[3px] bg-edge" />
                )}
                <div aria-hidden="true" className="mt-1.5 h-8 text-xs leading-tight text-muted">
                  {formatMonth(p.date, "short").split(" ")[0]}
                  {(p === points[0] || p.date.slice(5, 7) === "01") && <br />}
                  {(p === points[0] || p.date.slice(5, 7) === "01") && p.date.slice(0, 4)}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {score !== undefined && (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm bg-ink" /> At or below your {score}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm border-2 border-ink bg-white" /> Above it
            </span>
          </>
        )}
        {points.some((p) => !p.invited) && (
          <span className="flex items-center gap-1.5">
            <span className="h-[3px] w-3 bg-edge" /> No invitations
          </span>
        )}
      </figcaption>
    </figure>
  );
}
