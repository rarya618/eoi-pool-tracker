import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import NoNewRounds from "../components/NoNewRounds";
import Notice, { LoadFailed, Loading } from "../components/Notice";
import PageHead from "../components/PageHead";
import Stats from "../components/Stats";
import SubclassSwitch from "../components/SubclassSwitch";
import { Pager, SortHeader } from "../components/Table";
import type { Subclass } from "../data/occupations";
import type { Round, RoundResultRow } from "../data/rounds";
import { SUBCLASSES, formatMonth } from "../lib/cutoffs";
import { useAppData } from "../lib/data";
import { scoringForRound, useScoring } from "../lib/scoring";
import { usePageTitle } from "../lib/usePageTitle";
import { useTable } from "../lib/useTable";

function downloadCsv(filename: string, rows: RoundResultRow[]) {
  const header = ["Occupation Name", "ANZSCO Code", "Minimum Cutoff Score", "Invited"];
  const lines = rows.map((r) =>
    [r.name, r.anzsco, r.invited ? r.cutoff : "", r.invited ? "Yes" : "No"]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const csv = [header.join(","), ...lines].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

interface Totals {
  invitations: number;
  /** Occupation and subclass pairs with at least one invitation. */
  invited: number;
  listed: number;
  average: number | null;
}

function totalsFor(rounds: Round[]): Totals {
  const results = rounds.flatMap((r) => r.results);
  const invited = results.filter((r) => r.invited);
  return {
    invitations: rounds.reduce((sum, r) => sum + r.totalInvitations, 0),
    invited: invited.length,
    listed: results.length,
    average: invited.length ? Math.round(invited.reduce((sum, r) => sum + r.cutoff, 0) / invited.length) : null,
  };
}

interface Month extends Totals {
  date: string;
  rounds: Round[];
}

function groupByMonth(rounds: Round[]): Month[] {
  const dates = [...new Set(rounds.map((r) => r.date))];
  return dates.map((date) => {
    const inMonth = rounds.filter((r) => r.date === date);
    return { date, rounds: inMonth, ...totalsFor(inMonth) };
  });
}

type MonthSortKey = "date" | "invitations" | "average" | "invited";

export default function Rounds() {
  const { rounds, loading, error } = useAppData();
  const scoring = useScoring();
  const [params] = useSearchParams();
  const months = useMemo(
    () => groupByMonth(rounds.filter((r) => scoringForRound(r.date) === scoring)),
    [rounds, scoring],
  );
  const requested = params.get("month");
  const month = months.find((m) => m.date === requested);
  usePageTitle(month ? `${formatMonth(month.date)} round` : "Rounds");

  const table = useTable<MonthSortKey>("date", "desc", 12);

  if (month) return <MonthDetail month={month} months={months} />;

  const sorted = [...months].sort((a, b) => {
    const { sortKey } = table;
    const cmp = sortKey === "date" ? a.date.localeCompare(b.date) : (a[sortKey] ?? 0) - (b[sortKey] ?? 0);
    return table.sortDir === "asc" ? cmp : -cmp;
  });
  const { rows, page, pageCount } = table.paginate(sorted);

  return (
    <>
      <PageHead title="Invitation rounds">
        <p className="mt-3 max-w-[65ch] leading-relaxed text-muted">
          Every SkillSelect month tracked so far, with subclasses 189, 190 and 491 combined. Open a month to see each
          occupation.
        </p>
      </PageHead>

      <div className="page pt-8">
        {loading ? (
          <Loading what="rounds" />
        ) : error ? (
          <LoadFailed what="rounds" />
        ) : months.length === 0 && scoring === "new" ? (
          <NoNewRounds />
        ) : months.length === 0 ? (
          <Notice title="No rounds yet">Check back after the next monthly import.</Notice>
        ) : (
          <>
            {requested && (
              <p role="status" className="mb-5 font-semibold">
                There's no round recorded for that month. Choose one below.
              </p>
            )}
            <table className="w-full text-left">
              <thead>
                <tr>
                  <SortHeader table={table} column="date" firstDir="desc">
                    Month
                  </SortHeader>
                  <SortHeader table={table} column="invitations" firstDir="desc" align="right">
                    Invitations
                  </SortHeader>
                  <SortHeader table={table} column="average" firstDir="desc" align="right">
                    Average lowest score
                  </SortHeader>
                  <SortHeader
                    table={table}
                    column="invited"
                    firstDir="desc"
                    align="right"
                    className="hidden md:table-cell"
                  >
                    Occupation and visa pairs invited
                  </SortHeader>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.date} className="relative border-t border-line hover:bg-empty">
                    <td className="py-3.5 pr-3">
                      <Link
                        to={`?month=${m.date}`}
                        className="font-semibold after:absolute after:inset-0 hover:underline"
                      >
                        {formatMonth(m.date)}
                      </Link>
                    </td>
                    <td className="px-1.5 py-3.5 text-right md:px-3">{m.invitations.toLocaleString("en-AU")}</td>
                    <td className="py-3.5 pl-1.5 text-right text-lg font-extrabold leading-tight md:px-3">
                      {m.average ?? <span className="text-base font-normal text-muted">None</span>}
                    </td>
                    <td className="hidden py-3.5 pl-3 text-right text-muted md:table-cell">
                      {m.invited.toLocaleString("en-AU")} of {m.listed.toLocaleString("en-AU")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pager page={page} pageCount={pageCount} onChange={table.setPage}>
              {months.length} {months.length === 1 ? "month" : "months"}
            </Pager>
            <SourceNote />
          </>
        )}
      </div>
    </>
  );
}

type ResultSortKey = "name" | "anzsco" | "cutoff";

function MonthDetail({ month, months }: { month: Month; months: Month[] }) {
  const scoring = useScoring();
  const [params, setParams] = useSearchParams();
  const available = SUBCLASSES.filter((sc) => month.rounds.some((r) => r.subclass === sc));
  const requested = params.get("subclass") as Subclass | null;
  const subclass = requested && available.includes(requested) ? requested : available[0];
  const round = month.rounds.find((r) => r.subclass === subclass)!;
  const totals = totalsFor([round]);

  const [query, setQuery] = useState("");
  const [invitedOnly, setInvitedOnly] = useState(false);
  const table = useTable<ResultSortKey>("cutoff", "desc", 25);

  const q = query.trim().toLowerCase();
  const results = round.results
    .filter((r) => (!invitedOnly || r.invited) && (r.name.toLowerCase().includes(q) || r.anzsco.includes(q)))
    .sort((a, b) => {
      const direction = table.sortDir === "asc" ? 1 : -1;
      if (table.sortKey !== "cutoff") return direction * a[table.sortKey].localeCompare(b[table.sortKey]);
      // Occupations without invitations stay at the bottom either way.
      return (
        Number(b.invited) - Number(a.invited) || direction * (a.cutoff - b.cutoff) || a.name.localeCompare(b.name)
      );
    });
  const { rows, page, pageCount } = table.paginate(results);

  function show(date: string, sc: Subclass) {
    setParams({ month: date, subclass: sc }, { replace: true });
    table.setPage(0);
  }

  return (
    <>
      <PageHead title={`${formatMonth(month.date)} round`}>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <p className="leading-relaxed text-muted">
            Results by occupation.{" "}
            <Link className="link" to={`/${scoring}/rounds`}>
              All rounds
            </Link>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="month" className="font-semibold">
              Month
            </label>
            <select
              id="month"
              className="field w-52"
              value={month.date}
              onChange={(e) => show(e.target.value, subclass)}
            >
              {months.toReversed().map((m) => (
                <option key={m.date} value={m.date}>
                  {formatMonth(m.date)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </PageHead>

      <div className="page pt-9">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[22px] font-bold">Subclass {subclass}</h2>
          {available.length > 1 && (
            <SubclassSwitch options={available} value={subclass} onChange={(sc) => show(month.date, sc)} />
          )}
        </div>
        <div className="mt-6">
          <Stats
            items={[
              { label: "Invitations", value: totals.invitations.toLocaleString("en-AU") },
              { label: "Occupations invited", value: `${totals.invited} of ${totals.listed}` },
              { label: "Average lowest score", value: totals.average === null ? "None" : String(totals.average) },
            ]}
          />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <input
            type="search"
            aria-label="Filter occupations"
            className="field max-w-md flex-1 basis-64"
            placeholder="Filter by name or ANZSCO code"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              table.setPage(0);
            }}
          />
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold">
            <input
              type="checkbox"
              className="h-5 w-5"
              checked={invitedOnly}
              onChange={(e) => {
                setInvitedOnly(e.target.checked);
                table.setPage(0);
              }}
            />
            Invited only
          </label>
          <button
            type="button"
            className="button-line md:ml-auto"
            disabled={results.length === 0}
            onClick={() => downloadCsv(`skillselect_${round.subclass}_${round.date}.csv`, results)}
          >
            <Icon name="download" />
            Download CSV
          </button>
        </div>

        {results.length === 0 ? (
          <div className="mt-6">
            <Notice
              title={query ? `No occupations match “${query}”` : "No occupations were invited"}
              action={
                <button
                  type="button"
                  className="button-line"
                  onClick={() => {
                    setQuery("");
                    setInvitedOnly(false);
                  }}
                >
                  Show all occupations
                </button>
              }
            />
          </div>
        ) : (
          <>
            <table className="mt-5 w-full text-left">
              <thead>
                <tr>
                  <SortHeader table={table} column="name">
                    Occupation
                  </SortHeader>
                  <SortHeader table={table} column="anzsco" className="hidden md:table-cell">
                    ANZSCO
                  </SortHeader>
                  <SortHeader table={table} column="cutoff" firstDir="desc" align="right">
                    Lowest invited score
                  </SortHeader>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.anzsco} className="relative border-t border-line hover:bg-empty">
                    <td className="py-3 pr-3">
                      <Link
                        to={`/${scoring}/trends?occupation=${r.occupationId}&subclass=${subclass}`}
                        className="font-semibold leading-snug after:absolute after:inset-0 hover:underline"
                      >
                        {r.name}
                      </Link>
                      <span className="block text-sm text-muted md:hidden">{r.anzsco}</span>
                    </td>
                    <td className="hidden px-3 py-3 text-muted md:table-cell">{r.anzsco}</td>
                    <td className="py-3 pl-3 text-right">
                      {r.invited ? (
                        <span className="text-lg font-extrabold leading-tight">{r.cutoff}</span>
                      ) : (
                        <span className="text-muted">Not invited</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pager page={page} pageCount={pageCount} onChange={table.setPage}>
              {results.length.toLocaleString("en-AU")} {results.length === 1 ? "occupation" : "occupations"}
            </Pager>
          </>
        )}
        <SourceNote />
      </div>
    </>
  );
}

function SourceNote() {
  return (
    <p className="mt-10 max-w-[75ch] text-sm leading-relaxed text-muted">
      The lowest score is the lowest among EOIs with status INVITED for that occupation and subclass in that month's
      snapshot. It's a close proxy for the Department's official outcome report, not a copy of it. SkillSelect's
      spreadsheets hide counts under 20, so invitation totals for some months are lower than the real number.
    </p>
  );
}
