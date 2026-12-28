import type { Subclass } from "../data/occupations";

/** Subclass switch, for pages that show one subclass at a time. */
export default function SubclassSwitch({
  options,
  value,
  onChange,
}: {
  options: Subclass[];
  value: Subclass;
  onChange: (value: Subclass) => void;
}) {
  return (
    <div role="group" aria-label="Visa subclass" className="inline-flex rounded-lg bg-empty p-1">
      {options.map((sc) => (
        <button
          key={sc}
          type="button"
          aria-pressed={sc === value}
          onClick={() => onChange(sc)}
          className={`h-10 rounded-md px-4 text-sm font-bold ${
            sc === value ? "bg-shell text-white" : "text-shell hover:bg-line"
          }`}
        >
          {sc}
        </button>
      ))}
    </div>
  );
}
