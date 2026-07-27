import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import CutoffLineChart from "../components/CutoffLineChart";
import { occupations, searchOccupations, type Occupation } from "../data/occupations";
import { occupationOutlook, occupationVolatility, averageCutoff } from "../lib/outlook";

const volatilityColor: Record<string, string> = {
  Low: "text-secondary",
  Medium: "text-tertiary",
  High: "text-error",
};

function relatedOccupations(current: Occupation): Occupation[] {
  const majorGroup = current.anzsco.slice(0, 2);
  return occupations
    .filter((o) => o.id !== current.id && o.anzsco.slice(0, 2) === majorGroup)
    .slice(0, 3)
    .concat(occupations.filter((o) => o.id !== current.id && o.anzsco.slice(0, 2) !== majorGroup))
    .slice(0, 3);
}

export default function Trends() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const selectedId = params.get("occupation") ?? occupations[0].id;
  const selected = occupations.find((o) => o.id === selectedId) ?? occupations[0];

  const matches = useMemo(() => searchOccupations(query), [query]);
  const related = useMemo(() => relatedOccupations(selected), [selected]);

  const avg = averageCutoff(selected);
  const volatility = occupationVolatility(selected);
  const outlook = occupationOutlook(selected);

  return (
    <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12">
      <div className="mb-12">
        <div className="relative w-full max-w-3xl">
          <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
          <input
            className="w-full pl-12 pr-4 py-4 bg-surface-container-lowest border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all font-body-md text-on-surface shadow-sm"
            placeholder="Search by occupation name or ANZSCO code (e.g., Software Engineer)"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <div className="absolute top-[calc(100%+6px)] left-0 right-0 z-10 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg max-h-64 overflow-y-auto">
              {matches.length === 0 && (
                <div className="px-4 py-3 font-body-sm text-body-sm text-on-surface-variant">
                  No occupations match "{query}"
                </div>
              )}
              {matches.map((occ) => (
                <button
                  key={occ.id}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setParams({ occupation: occ.id });
                    setQuery("");
                  }}
                  className="flex justify-between w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors font-body-sm text-body-sm"
                >
                  <span>{occ.name}</span>
                  <span className="text-on-surface-variant">{occ.anzsco}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 shadow-sm">
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">Invitation Cutoff Scores</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Points required for Subclass {selected.history[0]?.subclass ?? "189"} invitation
                </p>
              </div>
              <span className="flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant">
                <span className="w-3 h-3 rounded-full bg-primary" /> {selected.history[0]?.subclass ?? "189"} Points
              </span>
            </div>

            <CutoffLineChart points={selected.history} />

            <div className="mt-8 pt-6 border-t border-outline-variant">
              <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                <Icon name="info" className="text-[18px]" />
                <span>Source: Department of Home Affairs SkillSelect — figures shown are an illustrative sample dataset</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-surface-container-low p-6 rounded-lg border border-outline-variant">
              <h4 className="font-label-md text-label-md text-outline mb-2">Average Points</h4>
              <div className="flex items-baseline gap-2">
                <span className="text-display font-display text-primary">{avg}</span>
                <span className="font-label-md text-label-md text-on-surface-variant">Points</span>
              </div>
            </div>
            <div className="bg-surface-container-low p-6 rounded-lg border border-outline-variant">
              <h4 className="font-label-md text-label-md text-outline mb-2">Volatility Index</h4>
              <div className="flex items-baseline gap-2">
                <span className={`text-display font-display ${volatilityColor[volatility]}`}>{volatility}</span>
                <span className="font-label-md text-label-md text-on-surface-variant">
                  {volatility === "Low" ? "Stable" : volatility === "Medium" ? "Moving" : "Volatile"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <div className="mb-6">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h1 className="font-headline-sm text-headline-sm text-on-surface">{selected.name}</h1>
                <span
                  className={
                    "px-3 py-1 rounded-full font-label-sm text-label-sm whitespace-nowrap " +
                    (selected.proRata
                      ? "bg-secondary-container text-on-secondary-container"
                      : "bg-surface-container-highest text-on-surface-variant")
                  }
                >
                  {selected.proRata ? "Pro-rata Occupation" : "Standard Occupation"}
                </span>
              </div>
              <span className="font-label-md text-label-md text-outline block mb-4">ANZSCO {selected.anzsco}</span>
            </div>
            <div className="space-y-4">
              <h3 className="font-label-md text-label-md text-on-surface uppercase tracking-wider">Occupation Outlook</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{outlook}</p>
            </div>
            <div className="mt-8 space-y-3">
              <button
                onClick={() => navigate("/calculator")}
                className="w-full py-3 bg-primary text-on-primary rounded font-label-md text-label-md hover:bg-primary-container transition-colors active:opacity-80"
              >
                Calculate Your Points
              </button>
              <button
                onClick={() => navigate("/rounds")}
                className="w-full py-3 border border-outline text-on-surface rounded font-label-md text-label-md hover:bg-surface-container transition-colors"
              >
                See Round Results
              </button>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <h3 className="font-label-md text-label-md text-on-surface mb-4">Related Occupations</h3>
            <ul className="space-y-4">
              {related.map((occ) => (
                <li key={occ.id}>
                  <button
                    onClick={() => setParams({ occupation: occ.id })}
                    className="flex items-center justify-between w-full group text-left"
                  >
                    <div className="flex flex-col">
                      <span className="font-body-md text-body-md group-hover:text-primary transition-colors">{occ.name}</span>
                      <span className="font-label-sm text-label-sm text-outline">ANZSCO {occ.anzsco}</span>
                    </div>
                    <Icon name="chevron_right" className="text-outline" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
