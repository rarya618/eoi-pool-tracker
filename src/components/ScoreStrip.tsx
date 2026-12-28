import { factorFill, factorLabels, factorOrder, factorText, type Factor } from "../lib/factors";
import { formatRange, type FactorPoints } from "../lib/gains";
import type { Range } from "../lib/points2027";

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

// The narrowest segment each label fits in. The classes are in index.css.
function pointsFit(label: string): string {
  if (label.length === 1) return "fits-34";
  if (label.length === 2) return "fits-46";
  if (label.length === 3) return "fits-66";
  return label.length <= 5 ? "fits-104" : "fits-120";
}

function nameFit(name: string): string {
  if (name.length <= 3) return "fits-46";
  if (name.length <= 5) return "fits-66";
  return name.length <= 7 ? "fits-76" : "fits-104";
}

/** The score drawn to scale: one engraved segment per factor. */
export default function ScoreStrip({
  points,
  planned,
  scale,
  marker,
  range,
}: {
  points: FactorPoints;
  planned: FactorPoints;
  /** Points across the full width. */
  scale: number;
  marker?: Marker;
  range?: Range;
}) {
  const segments = segmentsFor(points, planned);
  const total = segments.reduce((sum, s) => sum + s.points, 0);
  const full = Math.max(scale, total);
  const width = (n: number) => `${(n / full) * 100}%`;
  const shown = segments.filter((s) => s.points > 0);

  return (
    <div>
      <div className="relative mt-11" aria-hidden="true">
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

        {marker && (
          <div
            className="absolute -bottom-2 -top-7 w-[3px] -translate-x-1/2 bg-ink shadow-[0_0_0_1.5px_#fff]"
            style={{ left: width(marker.at) }}
          />
        )}

        <div className="absolute inset-0 flex">
          {segments.map((s) => {
            const plate = s.extra ? `${extraFill[s.factor]} text-ink` : factorFill[s.factor];
            const name = factorLabels[s.factor];
            return (
              <div
                key={s.id}
                style={{ width: width(s.points) }}
                className="segment segment-label relative shrink-0 overflow-hidden"
              >
                <span
                  className={`${pointsFit(s.label)} absolute left-0 top-1.5 whitespace-nowrap rounded-r-sm pl-2.5 pr-1.5 text-lg font-extrabold leading-tight md:text-[25px] ${plate}`}
                >
                  {s.label}
                </span>
                <span
                  className={`${nameFit(name)} absolute bottom-1.5 left-0 whitespace-nowrap rounded-r-sm pl-2.5 pr-1.5 text-[13px] font-bold leading-tight md:text-[15px] ${plate}`}
                >
                  {name}
                </span>
              </div>
            );
          })}
        </div>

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

      {/* Narrow screens can't label every segment, so this lists them. Screen readers always get it. */}
      <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-1.5 text-sm lg:sr-only">
        {shown.map((s) => (
          <li key={s.id} className="flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-sm ${s.extra ? extraFill[s.factor] : factorFill[s.factor]}`} />
            {factorLabels[s.factor]} <b>{s.label}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
