import { useState } from "react";
import { factorFill, type Factor } from "../lib/factors";
import { formatRange, type Birthday } from "../lib/gains";
import type { Range } from "../lib/points2027";

const FIRST_SHOWN = 6;

interface GainRow {
  id: string;
  factor: Factor;
  label: string;
  delta: Range;
}

function Badge({ factor, children }: { factor: Factor; children: string }) {
  return (
    <b className={`min-w-[56px] shrink-0 rounded-[5px] px-1.5 py-1.5 text-center text-[17px] leading-tight ${factorFill[factor]}`}>
      {children}
    </b>
  );
}

/** Steps that would raise the score, each of which can be tried on top of the current answers. */
export default function GainsList({
  gains,
  plan,
  birthday,
  onToggle,
}: {
  gains: GainRow[];
  plan: string[];
  birthday: Birthday | null;
  onToggle: (id: string) => void;
}) {
  const [all, setAll] = useState(false);
  // A step being tried never hides behind the button.
  const shown = all ? gains : gains.filter((g, i) => i < FIRST_SHOWN || plan.includes(g.id));
  const hidden = gains.length - shown.length;

  return (
    <>
      <ul>
        {shown.map((g) => {
          const on = plan.includes(g.id);
          return (
            <li key={g.id} className="flex items-center gap-3.5 border-t border-line py-2">
              <Badge factor={g.factor}>{`+${formatRange(g.delta)}`}</Badge>
              <span id={`gain-${g.id}`} className="leading-snug">
                {g.label}
              </span>
              <button
                type="button"
                aria-pressed={on}
                aria-describedby={`gain-${g.id}`}
                onClick={() => onToggle(g.id)}
                className={`ml-auto h-11 w-[84px] shrink-0 rounded-[7px] border-[1.5px] font-bold ${
                  on
                    ? "border-shell bg-shell text-white hover:bg-shell-deep"
                    : "border-edge bg-white text-shell hover:border-shell hover:bg-empty"
                }`}
              >
                {on ? "Added" : "Try it"}
              </button>
            </li>
          );
        })}
        {birthday && birthday.delta !== 0 && (
          <li className="flex items-center gap-3.5 border-t border-line py-3">
            <Badge factor="age">
              {birthday.delta === null ? `${birthday.age}` : birthday.delta > 0 ? `+${birthday.delta}` : `−${-birthday.delta}`}
            </Badge>
            <span className="leading-snug">
              {birthday.delta === null
                ? `From your ${birthday.age}th birthday you can't be invited`
                : `Turning ${birthday.age} ${birthday.delta > 0 ? "raises" : "lowers"} your age points`}
            </span>
          </li>
        )}
      </ul>
      {gains.length === 0 && (
        <p className="border-t border-line pt-3 leading-relaxed text-muted">
          You already have the highest points for every answer that can still change.
        </p>
      )}
      {(hidden > 0 || all) && gains.length > FIRST_SHOWN && (
        <button type="button" className="link mt-1 min-h-11" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show ${hidden} more`}
        </button>
      )}
    </>
  );
}
