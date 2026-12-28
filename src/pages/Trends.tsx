import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import CutoffLineChart from "../components/CutoffLineChart";
import NoNewRounds from "../components/NoNewRounds";
import { searchOccupations, type Occupation, type Subclass } from "../data/occupations";
import type { Round } from "../data/rounds";
import { useAppData, useOccupationHistory } from "../lib/data";
import { scoringForRound, useScoring } from "../lib/scoring";
import { occupationOutlook, occupationVolatility, averageCutoff } from "../lib/outlook";

const volatilityColor: Record<string, string> = {
  Low: "text-secondary",
  Medium: "text-tertiary",
  High: "text-error",
};

const SUBCLASS_PRIORITY: Subclass[] = ["189", "190", "491"];
const PAGE_SIZE = 10;

type BrowserSortKey = "name" | "anzsco" | "cutoff";
type SortDir = "asc" | "desc";

interface LatestCutoff {
  subclass: Subclass;
  cutoff: number;
  invited: boolean;
}

function relatedOccupations(all: Occupation[], current: Occupation): Occupation[] {
  const majorGroup = current.anzsco.slice(0, 2);
  return all
    .filter((o) => o.id !== current.id && o.anzsco.slice(0, 2) === majorGroup)
    .slice(0, 3)
    .concat(all.filter((o) => o.id !== current.id && o.anzsco.slice(0, 2) !== majorGroup))
    .slice(0, 3);
}

function latestRoundBySubclass(rounds: Round[]): Map<Subclass, Round> {
  const map = new Map<Subclass, Round>();
  for (const r of rounds) {
    const existing = map.get(r.subclass);
    if (!existing || r.date > existing.date) map.set(r.subclass, r);
  }
  return map;
}

export default function Trends() {
  const { occupations, rounds: allRounds, loading: occupationsLoading } = useAppData();
  const scoring = useScoring();
  const rounds = useMemo(
    () => allRounds.filter((r) => scoringForRound(r.date) === scoring),
    [allRounds, scoring],
  );
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [subclass, setSubclass] = useState<Subclass | null>(null);
  const navigate = useNavigate();

  const [browserSortKey, setBrowserSortKey] = useState<BrowserSortKey>("name");
  const [browserSortDir, setBrowserSortDir] = useState<SortDir>("asc");
  const [page, setPage] = useState(0);

  const selectedId = params.get("occupation");
  const selected = occupations.find((o) => o.id === selectedId);

  const { history: allHistory, loading: historyLoading } = useOccupationHistory(selected?.anzsco);
  const history = useMemo(
    () => allHistory.filter((h) => scoringForRound(h.date) === scoring),
    [allHistory, scoring],
  );

  const availableSubclasses = useMemo(
    () => SUBCLASS_PRIORITY.filter((sc) => history.some((h) => h.subclass === sc)),
    [history],
  );

  useEffect(() => {
    setSubclass(null);
  }, [selected?.id]);

  const activeSubclass = subclass ?? availableSubclasses[0] ?? "189";
  const filteredHistory = useMemo(
    () => history.filter((h) => h.subclass === activeSubclass),
    [history, activeSubclass],
  );

  const latestBySubclass = useMemo(() => latestRoundBySubclass(rounds), [rounds]);

  function latestCutoffFor(anzsco: string): LatestCutoff | null {
    for (const sc of SUBCLASS_PRIORITY) {
      const round = latestBySubclass.get(sc);
      const row = round?.results.find((r) => r.anzsco === anzsco);
      if (row) return { subclass: sc, cutoff: row.cutoff, invited: row.invited };
    }
    return null;
  }

  const matches = useMemo(() => searchOccupations(occupations, query), [occupations, query]);
  const related = useMemo(
    () => (selected ? relatedOccupations(occupations, selected) : []),
    [occupations, selected],
  );

  const selectedWithHistory: Occupation | undefined = selected
    ? { ...selected, history: filteredHistory }
    : undefined;

  const avg = selectedWithHistory ? averageCutoff(selectedWithHistory) : 0;
  const volatility = selectedWithHistory ? occupationVolatility(selectedWithHistory) : "Low";
  const outlook = selectedWithHistory ? occupationOutlook(selectedWithHistory) : "";

  const browserRows = useMemo(() => {
    const filtered = searchOccupations(occupations, query);
    const withCutoff = filtered.map((o) => ({ occ: o, latest: latestCutoffFor(o.anzsco) }));
    withCutoff.sort((a, b) => {
      let cmp = 0;
      if (browserSortKey === "name") cmp = a.occ.name.localeCompare(b.occ.name);
      else if (browserSortKey === "anzsco") cmp = a.occ.anzsco.localeCompare(b.occ.anzsco);
      else if (browserSortKey === "cutoff") cmp = (a.latest?.cutoff ?? -1) - (b.latest?.cutoff ?? -1);
      return browserSortDir === "asc" ? cmp : -cmp;
    });
    return withCutoff;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [occupations, query, browserSortKey, browserSortDir, latestBySubclass]);

  const pageCount = Math.max(1, Math.ceil(browserRows.length / PAGE_SIZE));
  const pageRows = browserRows.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  function toggleBrowserSort(key: BrowserSortKey) {
    if (key === browserSortKey) {
      setBrowserSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setBrowserSortKey(key);
      setBrowserSortDir(key === "cutoff" ? "desc" : "asc");
    }
    setPage(0);
  }

  const browserColumns: { key: BrowserSortKey; label: string; center?: boolean }[] = [
    { key: "name", label: "Occupation Name" },
    { key: "anzsco", label: "ANZSCO Code" },
    { key: "cutoff", label: "Latest Cutoff", center: true },
  ];

  if (occupationsLoading) {
    return (
      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12">
        <p className="font-body-md text-body-md text-on-surface-variant">Loading occupations…</p>
      </main>
    );
  }

  return (
    <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12">
      {scoring === "new" && rounds.length === 0 && allRounds.length > 0 && <NoNewRounds />}
      <div className="mb-12">
        <div className="relative w-full max-w-3xl">
          <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
          <input
            className="w-full pl-12 pr-4 py-4 bg-surface-container-lowest border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all font-body-md text-on-surface shadow-sm"
            placeholder="Search by occupation name or ANZSCO code (e.g., Software Engineer)"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
          {query && selected && (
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

      {!selected ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
          <div className="p-6 border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="font-headline-sm text-headline-sm text-on-surface">
              All Occupations ({browserRows.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  {browserColumns.map((col) => (
                    <th
                      key={col.key}
                      onClick={() => toggleBrowserSort(col.key)}
                      className="cursor-pointer select-none px-6 py-4 font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-high transition-colors"
                    >
                      <div className={"flex items-center gap-2" + (col.center ? " justify-center" : "")}>
                        {col.label}
                        <Icon
                          name={
                            browserSortKey !== col.key
                              ? "unfold_more"
                              : browserSortDir === "asc"
                                ? "expand_less"
                                : "expand_more"
                          }
                          className="text-sm"
                        />
                      </div>
                    </th>
                  ))}
                  <th className="px-6 py-4 font-label-md text-label-md text-on-surface-variant">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-body-md text-body-md">
                {pageRows.map(({ occ, latest }) => (
                  <tr
                    key={occ.id}
                    onClick={() => setParams({ occupation: occ.id })}
                    className="hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-5 font-semibold text-on-surface">{occ.name}</td>
                    <td className="px-6 py-5 text-on-surface-variant">{occ.anzsco}</td>
                    <td className="px-6 py-5 text-center">
                      {latest ? (
                        <span
                          className={
                            "px-3 py-1 rounded-full font-label-md text-label-md " +
                            (latest.invited
                              ? "bg-secondary-container text-on-secondary-container"
                              : "bg-surface-container-highest text-on-surface-variant")
                          }
                        >
                          {latest.invited ? `${latest.cutoff} (${latest.subclass})` : "—"}
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">—</span>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={
                          "px-3 py-1 rounded-full font-label-sm text-label-sm whitespace-nowrap " +
                          (occ.proRata
                            ? "bg-secondary-container text-on-secondary-container"
                            : "bg-surface-container-highest text-on-surface-variant")
                        }
                      >
                        {occ.proRata ? "Pro-rata" : "Standard"}
                      </span>
                    </td>
                  </tr>
                ))}
                {pageRows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-on-surface-variant font-body-sm text-body-sm">
                      No occupations match "{query}"
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 bg-surface-container-low border-t border-outline-variant flex items-center justify-between">
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Showing {pageRows.length} of {browserRows.length} occupations
            </p>
            <div className="flex items-center gap-2">
              <button
                className="p-1 hover:bg-surface-container-highest rounded transition-colors text-on-surface-variant disabled:opacity-30"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                <Icon name="chevron_left" />
              </button>
              {Array.from({ length: pageCount }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={
                    "w-8 h-8 flex items-center justify-center rounded text-label-sm font-label-sm transition-colors " +
                    (i === page ? "bg-primary text-on-primary" : "hover:bg-surface-container-highest text-on-surface")
                  }
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="p-1 hover:bg-surface-container-highest rounded transition-colors text-on-surface-variant disabled:opacity-30"
                disabled={page >= pageCount - 1}
                onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              >
                <Icon name="chevron_right" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <button
              onClick={() => setParams({})}
              className="flex items-center gap-1 text-primary font-label-md text-label-md hover:underline"
            >
              <Icon name="arrow_back" className="text-[18px]" />
              Back to all occupations
            </button>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 shadow-sm">
              <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">Invitation Cutoff Scores</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Points required for Subclass {activeSubclass} invitation
                  </p>
                </div>
                {availableSubclasses.length > 1 && (
                  <div className="flex items-center gap-1 bg-surface-container-low rounded-lg p-1">
                    {availableSubclasses.map((sc) => (
                      <button
                        key={sc}
                        onClick={() => setSubclass(sc)}
                        className={
                          "px-3 py-1.5 rounded font-label-sm text-label-sm transition-colors " +
                          (sc === activeSubclass
                            ? "bg-primary text-on-primary"
                            : "text-on-surface-variant hover:bg-surface-container-highest")
                        }
                      >
                        Subclass {sc}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {historyLoading ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant py-12 text-center">Loading history…</p>
              ) : filteredHistory.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant py-12 text-center">
                  No round history found yet for this occupation.
                </p>
              ) : (
                <CutoffLineChart points={filteredHistory} />
              )}

              <div className="mt-8 pt-6 border-t border-outline-variant">
                <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                  <Icon name="info" className="text-[18px]" />
                  <span>Source: Department of Home Affairs SkillSelect EOI Data dashboard — live data</span>
                </div>
              </div>
            </div>

            {filteredHistory.length > 0 && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            </div>}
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
                  onClick={() => navigate(`/${scoring}/calculator`)}
                  className="w-full py-3 bg-primary text-on-primary rounded font-label-md text-label-md hover:bg-primary-container transition-colors active:opacity-80"
                >
                  Calculate Your Points
                </button>
                <button
                  onClick={() => navigate(`/${scoring}/rounds`)}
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
      )}
    </main>
  );
}
