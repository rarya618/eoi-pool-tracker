import { useMemo, useState } from "react";
import type { CutoffPoint } from "../data/occupations";

interface Props {
  points: CutoffPoint[];
}

const WIDTH = 720;
const HEIGHT = 300;
const PAD_L = 42;
const PAD_R = 20;
const PAD_T = 20;
const PAD_B = 34;

const PRIMARY = "#003f87";
const GRID = "#e1e3e4";
const MUTED = "#727784";
const ERROR = "#ba1a1a";

export default function CutoffLineChart({ points }: Props) {
  const [hover, setHover] = useState<number | null>(null);

  const { path, coords, yTicks } = useMemo(() => {
    const scores = points.map((p) => p.cutoff);
    const rawMin = Math.min(...scores);
    const rawMax = Math.max(...scores, rawMin + 5);
    const minY = Math.max(0, Math.floor((rawMin - 3) / 5) * 5);
    const maxY = Math.ceil((rawMax + 3) / 5) * 5;

    const innerW = WIDTH - PAD_L - PAD_R;
    const innerH = HEIGHT - PAD_T - PAD_B;

    const coords = points.map((p, i) => {
      const x = PAD_L + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
      const y = PAD_T + innerH - ((p.cutoff - minY) / (maxY - minY)) * innerH;
      return { x, y, point: p };
    });

    const path = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");

    const tickCount = 5;
    const yTicks = Array.from({ length: tickCount }, (_, i) => {
      const value = minY + ((maxY - minY) * i) / (tickCount - 1);
      const y = PAD_T + (HEIGHT - PAD_T - PAD_B) * (1 - i / (tickCount - 1));
      return { value: Math.round(value), y };
    });

    return { path, coords, yTicks };
  }, [points]);

  const active = hover !== null ? coords[hover] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Line chart of invitation cutoff score across recent rounds"
      >
        {yTicks.map((t) => (
          <g key={t.value}>
            <line x1={PAD_L} x2={WIDTH - PAD_R} y1={t.y} y2={t.y} stroke={GRID} strokeWidth={1} />
            <text x={PAD_L - 10} y={t.y + 4} textAnchor="end" fontSize="11" fill={MUTED} fontFamily="Public Sans">
              {t.value}
            </text>
          </g>
        ))}

        {coords.map((c, i) =>
          i % Math.max(1, Math.ceil(coords.length / 8)) === 0 || i === coords.length - 1 ? (
            <text
              key={c.point.roundId}
              x={c.x}
              y={HEIGHT - 10}
              textAnchor="middle"
              fontSize="10.5"
              fill={MUTED}
              fontFamily="Public Sans"
            >
              {new Date(c.point.date).toLocaleDateString("en-AU", { month: "short" })}
            </text>
          ) : null,
        )}

        <path d={path} fill="none" stroke={PRIMARY} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />

        {coords.map((c, i) => (
          <circle
            key={c.point.roundId}
            cx={c.x}
            cy={c.y}
            r={hover === i ? 6 : 4}
            fill={c.point.invited ? PRIMARY : ERROR}
            stroke="#fff"
            strokeWidth={1.5}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{ cursor: "pointer", transition: "r 0.15s ease" }}
          />
        ))}
      </svg>

      {active && (
        <div
          className="absolute px-3 py-2 rounded text-xs whitespace-nowrap pointer-events-none shadow-lg"
          style={{
            left: `${(active.x / WIDTH) * 100}%`,
            top: `${(active.y / HEIGHT) * 100}%`,
            transform: "translate(-50%, -130%)",
            background: "#191c1d",
            color: "#f0f1f2",
            zIndex: 5,
          }}
        >
          <div className="font-bold">{active.point.cutoff} pts</div>
          <div className="opacity-80">
            {new Date(active.point.date).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}
            {!active.point.invited && " · no invitations"}
          </div>
        </div>
      )}
    </div>
  );
}
