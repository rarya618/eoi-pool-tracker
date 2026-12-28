import { useId, type ReactNode } from "react";
import { factorText, type Factor } from "../lib/factors";

/** One line of the answers list: label, control, points. */
export function Row({
  id,
  label,
  hint,
  factor,
  points,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  factor?: Factor;
  points?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 border-t border-line py-2.5 md:grid-cols-[210px_1fr_64px] lg:grid-cols-[1fr_auto] xl:grid-cols-[210px_1fr_64px]">
      <label htmlFor={id} className="font-semibold leading-snug">
        {label}
      </label>
      <div className="order-last col-span-2 min-w-0 md:order-none md:col-span-1 lg:order-last lg:col-span-2 xl:order-none xl:col-span-1">
        {children}
        {hint && (
          <p id={`${id}-hint`} className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-muted">
            {hint}
          </p>
        )}
      </div>
      <span
        className={`text-right text-[21px] font-extrabold leading-tight ${factor ? factorText[factor] : ""}`}
        aria-hidden={points === undefined}
      >
        {points}
        {points !== undefined && <span className="sr-only"> points</span>}
      </span>
    </div>
  );
}

export function SelectRow<T extends string>({
  label,
  hint,
  factor,
  points,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: ReactNode;
  factor: Factor;
  points: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <Row id={id} label={label} hint={hint} factor={factor} points={points}>
      <select
        id={id}
        className="field"
        aria-describedby={hint ? `${id}-hint` : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Row>
  );
}

export function CheckRow({
  label,
  hint,
  points,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  hint: string;
  points: number;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={`grid grid-cols-[auto_1fr_auto] items-start gap-x-3.5 border-t border-line py-3 md:grid-cols-[auto_1fr_64px] ${
        disabled ? "cursor-not-allowed text-muted" : "cursor-pointer"
      }`}
    >
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 h-5 w-5"
        checked={checked}
        disabled={disabled}
        aria-describedby={`${id}-hint`}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        <span className="block font-semibold leading-snug">{label}</span>
        <span id={`${id}-hint`} className="mt-0.5 block max-w-[65ch] text-sm leading-relaxed text-muted">
          {hint}
        </span>
      </span>
      <span className={`text-right text-[21px] font-extrabold leading-tight ${checked ? factorText.extra : "text-muted"}`}>
        {checked ? points : 0}
        <span className="sr-only"> points</span>
      </span>
    </label>
  );
}
