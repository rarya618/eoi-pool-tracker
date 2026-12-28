import { useRef } from "react";
import { factorFill, factorLabels, factorOrder, factorText, type Factor } from "../lib/factors";
import { formatRange, type FactorPoints } from "../lib/gains";
import type { Range } from "../lib/points2027";
import { useWidth } from "../lib/useWidth";

interface Segment {
  id: string;
  factor: Factor;
  points: number;
  label: string;
  /** Points that aren't in the score yet: steps being tried, or an unknown state group. */
  extra: boolean;
}

export interface Marker {
  at: number;
  label: string;
}

const extraFill: Record<Factor, string> = {
  age: "bg-[#e3d5e7]",
  english: "bg-[#d3e0f1]",
  work: "bg-[#f5d8d1]",
  education: "bg-[#cde5da]",
  extra: "bg-[#fcecc4]",
  partner: "bg-[#f1d6e8]",
  nomination: "bg-[#cbe2e7]",
};

function segmentsFor(points: FactorPoints, planned: FactorPoints): Segment[] {
  const base: Segment[] = factorOrder.map((f) => ({
    id: f,
    factor: f,
    points: points[f].min,
    label: String(points[f].min),
    extra: false,
  }));
  // When a step changes a factor, show the whole change. Otherwise show only
  // the part of it that is still unknown.
  const extra: Segment[] = factorOrder.map((f) => {
    const gain = { min: planned[f].min - points[f].min, max: planned[f].max - points[f].min };
    return {
      id: `${f}-extra`,
      factor: f,
      points: gain.max,
      label: gain.min === 0 ? `up to ${gain.max}` : `+${formatRange(gain)}`,
      extra: true,
    };
  });
  return [...base, ...extra];
}

// Room each label needs, in pixels.
function pointsRoom(label: string): number {
  if (label.length <= 3) return [34, 46, 66][label.length - 1];
  return label.length <= 5 ? 104 : 120;
}

function nameRoom(name: string): number {
  if (name.length <= 3) return 46;
  if (name.length <= 5) return 66;
  if (name.length <= 7) return 70;
  return name.length <= 9 ? 94 : 104;
}

/**
 * Where a segment's labels start and which of them fit. They start at the
 * segment's edge, or just after the marker when it would cross them there.
 */
function placeLabels(room: { points: number; name: number }, width: number, markerAt: number) {
  const place = (left: number) => {
    const end = left === 0 && markerAt > 4 ? Math.min(width, markerAt) : width;
    return { left, points: left + room.points <= end, name: left + room.name <= end };
  };
  const count = (p: ReturnType<typeof place>) => Number(p.points) + Number(p.name);
  const atEdge = place(0);
  if (markerAt <= 4 || markerAt >= width) return atEdge;
  const afterMarker = place(markerAt);
  return count(afterMarker) > count(atEdge) ? afterMarker : atEdge;
}

/** The score drawn to scale: one engraved segment per factor. */
export default function ScoreStrip({
  points,
  planned,
  scale,
  marker,
  range,
  note,
}: {
  points: FactorPoints;
  planned: FactorPoints;
  /** Points across the full width. */
  scale: number;
  marker?: Marker;
  range?: Range;
  /** Explains the range bar. */
  note?: string;
}) {
  const segments = segmentsFor(points, planned);
  const total = segments.reduce((sum, s) => sum + s.points, 0);
  const full = Math.max(scale, total);
  const width = (n: number) => `${(n / full) * 100}%`;
  const shown = segments.filter((s) => s.points > 0);

  const strip = useRef<HTMLDivElement>(null);
  const stripWidth = useWidth(strip);
  const px = (n: number) => (n / full) * stripWidth;
  const labels = segments.map((s, i) => {
    const start = segments.slice(0, i).reduce((sum, before) => sum + before.points, 0);
    return placeLabels(
      { points: pointsRoom(s.label), name: nameRoom(factorLabels[s.factor]) },
      px(s.points),
      marker ? px(marker.at - start) : 0,
    );
  });
  const allLabelled = segments.every((s, i) => s.points === 0 || (labels[i].points && labels[i].name));

  return (
    <div>
      <div ref={strip} className="relative mt-11" aria-hidden="true">
        <div className="flex h-[72px] overflow-hidden rounded-md bg-empty md:h-[92px]">
          {segments.map((s) => (
            <div
              key={s.id}
              style={{ width: width(s.points) }}
              className={`segment engraved relative shrink-0 overflow-hidden ${
                s.extra ? `${extraFill[s.factor]} ${factorText[s.factor]}` : factorFill[s.factor]
              }`}
            />
          ))}
        </div>

        <div className="absolute inset-0 flex">
          {segments.map((s, i) => {
            const fill = s.extra ? extraFill[s.factor] : factorFill[s.factor];
            const { left, points: showPoints, name: showName } = labels[i];
            return (
              <div
                key={s.id}
                style={{ width: width(s.points) }}
                className={`segment relative shrink-0 overflow-hidden ${s.extra ? "text-ink" : factorFill[s.factor]} !bg-transparent`}
              >
                {showPoints && (
                  <span
                    style={{ left }}
                    className="absolute isolate top-1.5 whitespace-nowrap pl-2.5 pr-1.5 text-lg font-extrabold leading-tight md:text-[25px]"
                  >
                    <Fade fill={fill} />
                    {s.label}
                  </span>
                )}
                {showName && (
                  <span
                    style={{ left }}
                    className="absolute isolate bottom-1.5 whitespace-nowrap pl-2.5 pr-1.5 text-[13px] font-bold leading-tight md:text-[15px]"
                  >
                    <Fade fill={fill} />
                    {factorLabels[s.factor]}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {marker && (
          <div
            className="absolute -bottom-2 -top-7 w-[3px] -translate-x-1/2 bg-ink shadow-[0_0_0_1.5px_#fff]"
            style={{ left: width(marker.at) }}
          />
        )}

        {marker && (
          <span
            className={`absolute -top-8 whitespace-nowrap text-[15px] font-bold ${
              marker.at / full > 0.6 ? "-translate-x-full pr-2.5" : "pl-2.5"
            }`}
            style={{ left: width(marker.at) }}
          >
            {marker.label}
          </span>
        )}

        {range && (
          <div
            className="absolute -bottom-[18px] h-1.5 min-w-1.5 rounded-full bg-ink"
            style={{ left: width(range.min), width: width(range.max - range.min) }}
          />
        )}
      </div>

      {/* Shown when a segment is too narrow for its label. Screen readers always get it. */}
      <div className={`flex flex-col gap-x-8 gap-y-4 text-sm lg:flex-row lg:items-baseline ${allLabelled && !note ? "" : "mt-8"}`}>
        <ul className={allLabelled ? "sr-only" : "flex flex-wrap gap-x-5 gap-y-1.5"}>
          {shown.map((s) => (
            <li key={s.id} className="flex items-center gap-1.5">
              <span className={`h-3 w-3 rounded-sm ${s.extra ? extraFill[s.factor] : factorFill[s.factor]}`} />
              {factorLabels[s.factor]} <b>{s.label}</b>
            </li>
          ))}
        </ul>
        {note && <p className="text-balance lg:ml-auto lg:max-w-[45%] lg:text-right">{note}</p>}
      </div>
    </div>
  );
}

/** Softens the engraving behind a label so it stays easy to read. */
function Fade({ fill }: { fill: string }) {
  return <span className={`absolute -inset-y-0.5 left-1 right-0 -z-10 blur-[4px] ${fill}`} />;
}
