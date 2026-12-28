import { useId, useRef, useState, type KeyboardEvent } from "react";
import Icon from "./Icon";
import { searchOccupations, type Occupation } from "../data/occupations";

const MAX_RESULTS = 50;

/** Search box that picks one occupation. */
export default function OccupationPicker({
  id,
  occupations,
  selected,
  loading,
  onChange,
}: {
  id: string;
  occupations: Occupation[];
  selected: Occupation | undefined;
  loading: boolean;
  onChange: (occupation: Occupation | null) => void;
}) {
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  const open = query !== null;
  const matches = open ? searchOccupations(occupations, query).slice(0, MAX_RESULTS) : [];

  function pick(occupation: Occupation) {
    onChange(occupation);
    setQuery(null);
  }

  function move(to: number) {
    const next = Math.max(0, Math.min(matches.length - 1, to));
    setActive(next);
    listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
  }

  function handleKey(e: KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setQuery("");
      else move(active + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter" && open && matches[active]) {
      e.preventDefault();
      pick(matches[active]);
    } else if (e.key === "Escape") {
      setQuery(null);
    }
  }

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined}
        className="field pr-11"
        disabled={loading}
        placeholder={loading ? "Loading occupations…" : "Search by name or ANZSCO code"}
        value={query ?? selected?.name ?? ""}
        onFocus={(e) => e.target.select()}
        onClick={() => !open && setQuery("")}
        onBlur={() => setQuery(null)}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={handleKey}
      />
      {selected && !open ? (
        <button
          type="button"
          aria-label="Clear occupation"
          onClick={() => onChange(null)}
          className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-md text-muted hover:text-ink"
        >
          <Icon name="close" className="h-4 w-4" />
        </button>
      ) : (
        <Icon name="search" className="pointer-events-none absolute right-3 top-3 h-5 w-5 text-muted" />
      )}
      {open && (
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          aria-label="Occupations"
          className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-72 overflow-y-auto rounded-[7px] border-[1.5px] border-edge bg-white py-1 shadow-[0_12px_28px_-8px_rgb(42_16_51/0.35)]"
        >
          {matches.map((o, i) => (
            <li
              key={o.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(o)}
              className={`flex cursor-pointer justify-between gap-4 px-3.5 py-2.5 ${i === active ? "bg-empty" : ""}`}
            >
              <span>{o.name}</span>
              <span className="text-muted">{o.anzsco}</span>
            </li>
          ))}
          {matches.length === 0 && (
            <li className="px-3.5 py-2.5 text-muted">No occupations match “{query}”. Try an ANZSCO code.</li>
          )}
        </ul>
      )}
    </div>
  );
}
