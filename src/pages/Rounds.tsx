import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import { type Subclass } from "../data/occupations";
import { type Round, type RoundResultRow } from "../data/rounds";
import NoNewRounds from "../components/NoNewRounds";
import { useAppData } from "../lib/data";
import { scoringForRound, useScoring } from "../lib/scoring";

type SortKey = "name" | "anzsco" | "cutoff" | "invited";
type SortDir = "asc" | "desc";

type ListSortKey = "date" | "totalInvitations" | "averageCutoff" | "invitedCount";

const PAGE_SIZE = 10;
const SUBCLASS_PRIORITY: Subclass[] = ["189", "190", "491"];

function downloadCsv(filename: string, rows: RoundResultRow[]) {
  const header = ["Occupation Name", "ANZSCO Code", "Minimum Cutoff Score", "Invited"];
  const lines = rows.map((r) =>
    [r.name, r.anzsco, r.invited ? r.cutoff : "", r.invited ? "Yes" : "No"]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const csv = [header.join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function combinedStats(results: RoundResultRow[]) {
  const invitedResults = results.filter((r) => r.invited);
  const averageCutoff = invitedResults.length
    ? Math.round(invitedResults.reduce((sum, r) => sum + r.cutoff, 0) / invitedResults.length)
    : 0;
  return { invitedCount: invitedResults.length, averageCutoff };
}

interface MonthGroup {
  date: string;
  subclasses: Round[];
  totalInvitations: number;
  invitedCount: number;
  totalOccupations: number;
  averageCutoff: number;
}

function groupByMonth(rounds: Round[]): MonthGroup[] {
  const byDate = new Map<string, Round[]>();
  for (const r of rounds) {
    if (!byDate.has(r.date)) byDate.set(r.date, []);
    byDate.get(r.date)!.push(r);
  }
  return Array.from(byDate.entries()).map(([date, subclasses]) => {
    const allResults = subclasses.flatMap((r) => r.results);
    const { invitedCount, averageCutoff } = combinedStats(allResults);
    return {
      date,
      subclasses,
      totalInvitations: subclasses.reduce((sum, r) => sum + r.totalInvitations, 0),
      invitedCount,
      totalOccupations: allResults.length,
      averageCutoff,
    };
  });
}

export default function Rounds() {
  const { rounds: allRounds, loading } = useAppData();
  const scoring = useScoring();
  const rounds = useMemo(
    () => allRounds.filter((r) => scoringForRound(r.date) === scoring),
    [allRounds, scoring],
  );
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const monthDate = params.get("month");
  const monthGroups = useMemo(() => groupByMonth(rounds), [rounds]);
  const monthGroup = monthGroups.find((g) => g.date === monthDate);

  const [requestedSubclass, setRequestedSubclass] = useState<Subclass | null>(null);
  useEffect(() => {
    setRequestedSubclass(null);
  }, [monthDate]);

  const availableSubclasses = useMemo(
    () => SUBCLASS_PRIORITY.filter((sc) => monthGroup?.subclasses.some((r) => r.subclass === sc)),
    [monthGroup],
  );
  const activeSubclass = requestedSubclass ?? availableSubclasses[0] ?? "189";
  const round = monthGroup?.subclasses.find((r) => r.subclass === activeSubclass);

  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("cutoff");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(0);

  const [listSortKey, setListSortKey] = useState<ListSortKey>("date");
  const [listSortDir, setListSortDir] = useState<SortDir>("desc");
  const [requestedListPage, setListPage] = useState(0);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "cutoff" ? "desc" : "asc");
    }
    setPage(0);
  }

  function toggleListSort(key: ListSortKey) {
    if (key === listSortKey) {
      setListSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setListSortKey(key);
      setListSortDir(key === "date" ? "desc" : "asc");
    }
    setListPage(0);
  }

  const sortedResults = useMemo(() => {
    if (!round) return [];
    const q = query.trim().toLowerCase();
    const filtered = q
      ? round.results.filter((r) => r.name.toLowerCase().includes(q) || r.anzsco.includes(q))
      : round.results;
    const rowsCopy = [...filtered];
    rowsCopy.sort((a: RoundResultRow, b: RoundResultRow) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "anzsco") cmp = a.anzsco.localeCompare(b.anzsco);
      else if (sortKey === "cutoff") cmp = a.cutoff - b.cutoff;
      else if (sortKey === "invited") cmp = Number(a.invited) - Number(b.invited);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return rowsCopy;
  }, [round, query, sortKey, sortDir]);

  const listRows = useMemo(() => {
    const rowsCopy = [...monthGroups];
    rowsCopy.sort((a, b) => {
      let cmp = 0;
      if (listSortKey === "date") cmp = a.date.localeCompare(b.date);
      else if (listSortKey === "totalInvitations") cmp = a.totalInvitations - b.totalInvitations;
      else if (listSortKey === "averageCutoff") cmp = a.averageCutoff - b.averageCutoff;
      else if (listSortKey === "invitedCount") cmp = a.invitedCount - b.invitedCount;
      return listSortDir === "asc" ? cmp : -cmp;
    });
    return rowsCopy;
  }, [monthGroups, listSortKey, listSortDir]);

  const listPageCount = Math.max(1, Math.ceil(listRows.length / PAGE_SIZE));
  const listPage = Math.min(requestedListPage, listPageCount - 1);
  const listPageRows = listRows.slice(listPage * PAGE_SIZE, listPage * PAGE_SIZE + PAGE_SIZE);

  const pageCount = Math.max(1, Math.ceil(sortedResults.length / PAGE_SIZE));
  const pageRows = sortedResults.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const invitedResults = round?.results.filter((r) => r.invited) ?? [];
  const invitedCount = invitedResults.length;
  const averageCutoff = invitedResults.length
    ? Math.round(invitedResults.reduce((sum, r) => sum + r.cutoff, 0) / invitedResults.length)
    : 0;
  const roundLabel = round ? new Date(round.date).toLocaleDateString("en-AU", { month: "long", year: "numeric" }) : "";

  const columns: { key: SortKey; label: string; center?: boolean }[] = [
    { key: "name", label: "Occupation Name" },
    { key: "anzsco", label: "ANZSCO Code" },
    { key: "cutoff", label: "Minimum Cutoff Score", center: true },
    { key: "invited", label: "Invitations Issued", center: true },
  ];

  const listColumns: { key: ListSortKey; label: string; center?: boolean }[] = [
    { key: "date", label: "Round" },
    { key: "totalInvitations", label: "Total Invitations", center: true },
    { key: "averageCutoff", label: "Average Cutoff", center: true },
    { key: "invitedCount", label: "Occupations Invited", center: true },
  ];

  if (loading) {
    return (
      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 w-full">
        <p className="font-body-md text-body-md text-on-surface-variant">Loading round data…</p>
      </main>
    );
  }

  if (!round) {
    return (
      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 w-full">
        <div className="mb-12">
          <h1 className="font-headline-lg text-headline-lg md:text-display text-on-surface mb-2">Invitation Rounds</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            Every SkillSelect invitation round tracked so far, one row per
            month across all visa subclasses combined. Select a round to
            break it down by subclass.
          </p>
        </div>

        {scoring === "new" && listRows.length === 0 && allRounds.length > 0 ? (
          <NoNewRounds />
        ) : listRows.length === 0 ? (
          <p className="font-body-md text-body-md text-on-surface-variant">No round data available yet.</p>
        ) : (
          <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    {listColumns.map((col) => (
                      <th
                        key={col.key}
                        onClick={() => toggleListSort(col.key)}
                        className="cursor-pointer select-none px-6 py-4 font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-high transition-colors"
                      >
                        <div className={"flex items-center gap-2" + (col.center ? " justify-center" : "")}>
                          {col.label}
                          <Icon
                            name={
                              listSortKey !== col.key
                                ? "unfold_more"
                                : listSortDir === "asc"
                                  ? "expand_less"
                                  : "expand_more"
                            }
                            className="text-sm"
                          />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant font-body-md text-body-md">
                  {listPageRows.map((g) => (
                    <tr
                      key={g.date}
                      onClick={() => setParams({ month: g.date })}
                      className="hover:bg-surface-container transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-5 font-semibold text-on-surface">
                        {new Date(g.date).toLocaleDateString("en-AU", { month: "long", year: "numeric" })}
                      </td>
                      <td className="px-6 py-5 text-center text-on-surface-variant">
                        {g.totalInvitations.toLocaleString("en-AU")}
                      </td>
                      <td className="px-6 py-5 text-center">
                        <span className="px-3 py-1 rounded-full font-label-md text-label-md bg-secondary-container text-on-secondary-container">
                          {g.averageCutoff} Pts
                        </span>
                      </td>
                      <td className="px-6 py-5 text-center text-on-surface-variant">
                        {g.invitedCount} / {g.totalOccupations}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-surface-container-low border-t border-outline-variant flex items-center justify-between">
              <p className="font-label-sm text-label-sm text-on-surface-variant">
                Showing {listPageRows.length} of {listRows.length} rounds
              </p>
              <div className="flex items-center gap-2">
                <button
                  className="p-1 hover:bg-surface-container-highest rounded transition-colors text-on-surface-variant disabled:opacity-30"
                  disabled={listPage === 0}
                  onClick={() => setListPage((p) => Math.max(0, p - 1))}
                >
                  <Icon name="chevron_left" />
                </button>
                {Array.from({ length: listPageCount }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setListPage(i)}
                    className={
                      "w-8 h-8 flex items-center justify-center rounded text-label-sm font-label-sm transition-colors " +
                      (i === listPage ? "bg-primary text-on-primary" : "hover:bg-surface-container-highest text-on-surface")
                    }
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  className="p-1 hover:bg-surface-container-highest rounded transition-colors text-on-surface-variant disabled:opacity-30"
                  disabled={listPage >= listPageCount - 1}
                  onClick={() => setListPage((p) => Math.min(listPageCount - 1, p + 1))}
                >
                  <Icon name="chevron_right" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 w-full">
      <div className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <nav className="flex items-center gap-2 text-on-surface-variant mb-4">
              <button
                onClick={() => setParams({})}
                className="font-label-sm text-label-sm hover:text-primary hover:underline transition-colors"
              >
                Rounds
              </button>
              <Icon name="chevron_right" className="text-sm" />
              <span className="font-label-sm text-label-sm text-primary">{roundLabel}</span>
            </nav>
            <h1 className="font-headline-lg text-headline-lg md:text-display text-on-surface mb-2">
              Invitation Round: {roundLabel}
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              Comprehensive breakdown of invitations issued for the {roundLabel}{" "}
              invitation cycle, pulled directly from the SkillSelect EOI Data dashboard.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-3">
            <select
              className="h-11 px-4 border border-outline rounded-lg bg-surface-container-lowest form-focus-ring font-label-md text-label-md"
              value={monthGroup?.date}
              onChange={(e) => setParams({ month: e.target.value })}
            >
              {[...monthGroups]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((g) => (
                  <option key={g.date} value={g.date}>
                    {new Date(g.date).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })}
                  </option>
                ))}
            </select>
            <div className="flex items-center gap-3">
              <button
                onClick={() => downloadCsv(`skillselect_${round.subclass}_${round.date}.csv`, sortedResults)}
                className="flex items-center gap-2 px-4 py-2 border border-outline text-on-surface font-label-md text-label-md rounded hover:bg-surface-container-low transition-all"
              >
                <Icon name="download" />
                Export Data
              </button>
              <button className="flex items-center gap-2 px-4 py-2 border border-outline text-on-surface font-label-md text-label-md rounded hover:bg-surface-container-low transition-all">
                <Icon name="share" />
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter mb-12">
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-6 flex flex-col justify-between transition-transform hover:-translate-y-0.5 hover:shadow-md">
          <div>
            <Icon name="assignment_turned_in" filled className="text-primary mb-4" />
            <p className="font-label-md text-label-md text-on-surface-variant">Total Invitations Issued</p>
          </div>
          <p className="font-headline-lg text-headline-lg text-primary mt-2">{round.totalInvitations.toLocaleString("en-AU")}</p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-6 flex flex-col justify-between transition-transform hover:-translate-y-0.5 hover:shadow-md">
          <div>
            <Icon name="trending_up" filled className="text-secondary mb-4" />
            <p className="font-label-md text-label-md text-on-surface-variant">Average Cutoff Score</p>
          </div>
          <p className="font-headline-lg text-headline-lg text-on-surface mt-2">
            {averageCutoff} Pts
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-6 flex flex-col justify-between transition-transform hover:-translate-y-0.5 hover:shadow-md">
          <div>
            <Icon name="groups" filled className="text-tertiary mb-4" />
            <p className="font-label-md text-label-md text-on-surface-variant">Occupations Invited</p>
          </div>
          <p className="font-headline-lg text-headline-lg text-on-surface mt-2">{invitedCount} / {round.results.length}</p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-6 flex flex-col justify-between relative overflow-hidden transition-transform hover:-translate-y-0.5 hover:shadow-md">
          <div className="relative z-10">
            <Icon name="event" filled className="text-error mb-4" />
            <p className="font-label-md text-label-md text-on-surface-variant">Round Date</p>
            <p className="font-headline-md text-headline-md text-on-surface mt-2">
              {new Date(round.date).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-5 rotate-12">
            <Icon name="description" style={{ fontSize: 120 }} />
          </div>
        </div>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
        <div className="p-6 border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="font-headline-sm text-headline-sm text-on-surface">Occupation Breakdown</h2>
          {availableSubclasses.length > 1 && (
            <div className="flex items-center gap-1 bg-surface-container-low rounded-lg p-1">
              {availableSubclasses.map((sc) => (
                <button
                  key={sc}
                  onClick={() => setRequestedSubclass(sc)}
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
        <div className="p-6 border-b border-outline-variant">
          <div className="relative w-full max-w-md">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]" />
            <input
              className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all font-body-sm text-on-surface"
              placeholder="Filter by occupation name or ANZSCO code"
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => toggleSort(col.key)}
                    className="cursor-pointer select-none px-6 py-4 font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-high transition-colors"
                  >
                    <div className={"flex items-center gap-2" + (col.center ? " justify-center" : "")}>
                      {col.label}
                      <Icon
                        name={sortKey !== col.key ? "unfold_more" : sortDir === "asc" ? "expand_less" : "expand_more"}
                        className="text-sm"
                      />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-body-md text-body-md">
              {pageRows.map((row) => (
                <tr
                  key={row.occupationId}
                  onClick={() => navigate(`/${scoring}/trends?occupation=${row.occupationId}`)}
                  className="hover:bg-surface-container transition-colors cursor-pointer"
                >
                  <td className="px-6 py-5 font-semibold text-on-surface">{row.name}</td>
                  <td className="px-6 py-5 text-on-surface-variant">{row.anzsco}</td>
                  <td className="px-6 py-5 text-center">
                    <span
                      className={
                        "px-3 py-1 rounded-full font-label-md text-label-md " +
                        (row.invited
                          ? "bg-secondary-container text-on-secondary-container"
                          : "bg-surface-container-highest text-on-surface-variant")
                      }
                    >
                      {row.invited ? row.cutoff : "—"}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span
                      className={
                        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm " +
                        (row.invited ? "bg-green-100 text-green-800" : "bg-surface-container-highest text-on-surface-variant")
                      }
                    >
                      <span className={"w-1.5 h-1.5 rounded-full " + (row.invited ? "bg-green-600" : "bg-outline")} />
                      {row.invited ? "Yes" : "No"}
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
            Showing {pageRows.length} of {sortedResults.length} occupations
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

      <div className="mt-8 p-6 bg-surface-container-low border border-outline-variant rounded flex items-start gap-4">
        <Icon name="info" className="text-on-surface-variant mt-0.5" />
        <div>
          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
            Cutoff is derived as the minimum score among EOIs with status
            INVITED for this occupation and subclass in this snapshot month —
            a close proxy for, but not a literal republish of, the
            Department's official outcome report. Real migration policies and
            invitation thresholds can change rapidly — this table is for
            research purposes only and does not constitute migration advice.
          </p>
          <p className="font-label-md text-label-md text-on-surface-variant mt-4">
            Source: <span className="text-primary font-bold">Department of Home Affairs SkillSelect</span>
          </p>
        </div>
      </div>
    </main>
  );
}
