import { useEffect, useRef } from "react";
import type { CutoffPoint } from "../data/occupations";
import { formatMonth } from "../lib/cutoffs";
import { useWidth } from "../lib/useWidth";

const MAX_BAR = 115;
const GAP = 4;
/** Narrowest a bar gets, with its gap, before a history longer than a year scrolls. */
const MIN_PITCH = 38;

/** Lowest invited score each month. Filled bars are months your score would have reached. */
export default function CutoffBars({
  points,
  score,
  withSteps = false,
  height = 130,
}: {
  points: CutoffPoint[];
  /** Your score for this subclass. Leave out when there isn't one to compare. */
  score?: number;
  /** The score counts steps being tried in the planner. */
  withSteps?: boolean;
  height?: number;
}) {
  const top = Math.max(MAX_BAR, ...points.map((p) => p.cutoff));

  // A year always fits. Longer histories scroll instead of squeezing the
  // numbers, with a whole number of bars in view and the newest showing first.
  const scroller = useRef<HTMLDivElement>(null);
  const visible = useWidth(scroller);
  const inView = Math.max(1, Math.floor((visible + GAP) / MIN_PITCH));
  const scrolls = visible > 0 && points.length > Math.max(12, inView);
  const listWidth = scrolls ? (points.length * (visible + GAP)) / inView - GAP : undefined;
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [listWidth]);

  return (
    <figure>
      {scrolls && <p className="mb-3 text-sm text-muted">Scroll left for earlier months.</p>}
      <div
        ref={scroller}
        className="relative overflow-x-auto pb-1"
        {...(scrolls && { tabIndex: 0, role: "region", "aria-label": "Lowest invited score by month" })}
      >
        <ol className="flex items-end pt-5 sm:pt-0" style={{ width: listWidth, gap: GAP }}>
          {points.map((p) => {
            const reached = score === undefined || p.cutoff <= score;
            return (
              <li key={p.roundId} className="min-w-0 flex-1 text-center">
                <span className="sr-only">
                  {formatMonth(p.date)}: {p.invited ? p.cutoff : "no invitations"}
                </span>
                {p.invited ? (
                  <div
                    aria-hidden="true"
                    style={{ height: (p.cutoff / top) * height }}
                    className={`relative rounded-t-[3px] ${
                      reached ? "bg-ink sm:text-white" : "border-2 border-b-0 border-ink bg-white"
                    }`}
                  >
                    {/* Phone bars are narrower than a three-digit score, so it sits above them. */}
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-0.5 text-[11px] font-bold min-[360px]:text-xs sm:bottom-auto sm:top-1 sm:pb-0 sm:text-sm">
                      {p.cutoff}
                    </span>
                  </div>
                ) : (
                  <div aria-hidden="true" className="h-[3px] bg-edge" />
                )}
                <div aria-hidden="true" className="mt-1.5 h-8 text-[11px] leading-tight text-muted sm:text-xs">
                  {formatMonth(p.date, "short").slice(0, 3)}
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
              <span className="h-3 w-3 rounded-sm bg-ink" /> At or below your {withSteps ? "plan's " : ""}
              {score}
            </span>
            {points.some((p) => p.invited && p.cutoff > score) && (
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm border-2 border-ink bg-white" /> Above it
              </span>
            )}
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
