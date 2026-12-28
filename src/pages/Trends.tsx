import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CutoffBars from "../components/CutoffBars";
import Icon from "../components/Icon";
import NoNewRounds from "../components/NoNewRounds";
import Notice, { LoadFailed, Loading } from "../components/Notice";
import PageHead from "../components/PageHead";
import Stats from "../components/Stats";
import SubclassSwitch from "../components/SubclassSwitch";
import { Pager, SortHeader } from "../components/Table";
import { searchOccupations, type Occupation, type Subclass } from "../data/occupations";
import { SUBCLASSES, formatMonth, latestByOccupation, latestInvited, summarise } from "../lib/cutoffs";
import { useAppData, useOccupationHistory } from "../lib/data";
import { applyPlan, oldGains } from "../lib/gains";
import { usePlanner } from "../lib/planner";
import { calculatePoints, type Nomination, type CalculatorInputs } from "../lib/points";
import { scoringForRound, useScoring } from "../lib/scoring";
import { usePageTitle } from "../lib/usePageTitle";
import { useTable } from "../lib/useTable";

type SortKey = "name" | "anzsco" | Subclass;

/** Same ANZSCO unit group first, then the wider group. Never pads with unrelated jobs. */
function similarOccupations(all: Occupation[], current: Occupation): Occupation[] {
  const others = all.filter((o) => o.id !== current.id);
  const close = others.filter((o) => o.anzsco.slice(0, 4) === current.anzsco.slice(0, 4));
  const wider = others.filter(
    (o) => !close.includes(o) && o.anzsco.slice(0, 2) === current.anzsco.slice(0, 2),
  );
  return [...close, ...wider].slice(0, 6);
}

export default function Trends() {
  const { occupations, rounds: allRounds, loading, error } = useAppData();
  const scoring = useScoring();
  const [params] = useSearchParams();
  const selectedId = params.get("occupation");
  const selected = occupations.find((o) => o.id === selectedId);
  usePageTitle(selected?.name ?? "Occupations");

  const latest = useMemo(
    () => latestByOccupation(allRounds.filter((r) => scoringForRound(r.date) === scoring)),
    [allRounds, scoring],
  );

  // Kept here so the list is as you left it when you come back from an occupation.
  const [query, setQuery] = useState("");
  const table = useTable<SortKey>("name", "asc", 25);

  if (selected) return <OccupationDetail key={selected.id} occupation={selected} />;

  const rows = searchOccupations(occupations, query).sort((a, b) => {
    const { sortKey } = table;
    const direction = table.sortDir === "asc" ? 1 : -1;
    if (sortKey === "name" || sortKey === "anzsco") return direction * a[sortKey].localeCompare(b[sortKey]);
    const x = latest.get(a.anzsco)?.[sortKey]?.cutoff;
    const y = latest.get(b.anzsco)?.[sortKey]?.cutoff;
    // Occupations with no score stay at the bottom either way.
    if (x === undefined || y === undefined) return Number(x === undefined) - Number(y === undefined);
    return direction * (x - y) || a.name.localeCompare(b.name);
  });
  const { rows: shown, page, pageCount } = table.paginate(rows);

  return (
    <>
      <PageHead title="Occupations">
        <p className="mt-3 max-w-[65ch] leading-relaxed text-muted">
          {scoring === "old"
            ? "The lowest score invited for each occupation and visa, from the last month that had invitations."
            : "Lowest invited scores by occupation will appear here once rounds use the new test."}
        </p>
      </PageHead>

      <div className="page pt-8">
        {loading ? (
          <Loading what="occupations" />
        ) : error ? (
          <LoadFailed what="occupations" />
        ) : latest.size === 0 && scoring === "new" ? (
          <NoNewRounds />
        ) : (
          <>
            {selectedId && (
              <p role="status" className="mb-5 font-semibold">
                That occupation isn't in the list. Search for it below.
              </p>
            )}
            <div className="relative max-w-xl">
              <input
                type="search"
                aria-label="Search occupations"
                className="field pr-11"
                placeholder="Search by name or ANZSCO code"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  table.setPage(0);
                }}
              />
              {!query && <Icon name="search" className="pointer-events-none absolute right-3 top-3 h-5 w-5 text-muted" />}
            </div>

            {rows.length === 0 ? (
              <div className="mt-6">
                <Notice
                  title={query ? `No occupations match “${query}”` : "No occupations yet"}
                  action={
                    query && (
                      <button type="button" className="button-line" onClick={() => setQuery("")}>
                        Clear search
                      </button>
                    )
                  }
                >
                  {query ? "Try part of the name, or the six-digit ANZSCO code." : "Check back after the next import."}
                </Notice>
              </div>
            ) : (
              <>
                <div className="relative mt-5 overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr>
                        <SortHeader table={table} column="name">
                          Occupation
                        </SortHeader>
                        <SortHeader table={table} column="anzsco" className="hidden md:table-cell">
                          ANZSCO
                        </SortHeader>
                        {SUBCLASSES.map((sc) => (
                          <SortHeader key={sc} table={table} column={sc} firstDir="desc" align="right">
                            {sc}
                          </SortHeader>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((o) => (
                        <tr key={o.id} className="relative border-t border-line hover:bg-empty">
                          <td className="py-3 pr-3">
                            <Link
                              to={`?occupation=${o.id}`}
                              className="font-semibold leading-snug after:absolute after:inset-0 hover:underline"
                            >
                              {o.name}
                            </Link>
                            <span className="block text-sm text-muted">
                              <span className="md:hidden">{o.anzsco}</span>
                              {o.proRata && <span className="md:hidden">, </span>}
                              {o.proRata && "pro-rata"}
                            </span>
                          </td>
                          <td className="hidden px-3 py-3 text-muted md:table-cell">{o.anzsco}</td>
                          {SUBCLASSES.map((sc) => {
                            const cutoff = latest.get(o.anzsco)?.[sc];
                            return (
                              <td key={sc} className="px-1.5 py-3 text-right last:pr-0 md:px-3 md:last:pr-0">
                                {cutoff ? (
                                  <>
                                    <span className="block text-lg font-extrabold leading-tight">{cutoff.cutoff}</span>
                                    <span className="whitespace-nowrap text-xs text-muted md:text-sm">
                                      {formatMonth(cutoff.date, "short")}
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-sm text-muted">None</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pager page={page} pageCount={pageCount} onChange={table.setPage}>
                  {rows.length.toLocaleString("en-AU")} {rows.length === 1 ? "occupation" : "occupations"}. “None” means
                  no invitations in the months recorded. <Link className="link" to="/about">What pro-rata means</Link>
                </Pager>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}

function OccupationDetail({ occupation }: { occupation: Occupation }) {
  const { occupations } = useAppData();
  const scoring = useScoring();
  const navigate = useNavigate();
  const { planner, setPlanner } = usePlanner();
  const [params, setParams] = useSearchParams();
  const { history, loading, failed } = useOccupationHistory(occupation.anzsco);

  const inTest = history.filter((h) => scoringForRound(h.date) === scoring);
  const available = SUBCLASSES.filter((sc) => inTest.some((h) => h.subclass === sc));
  const requested = params.get("subclass") as Subclass | null;
  const subclass = requested && available.includes(requested) ? requested : (available[0] ?? "189");
  const points = inTest.filter((h) => h.subclass === subclass);
  const latest = latestInvited(points);
  const summary = summarise(points);
  const similar = similarOccupations(occupations, occupation);

  // Nomination points depend on the visa, so score the planner's answers for this one.
  const { inputs, plan, edited } = planner.old;
  const totalFor = (answers: CalculatorInputs) =>
    calculatePoints({ ...answers, nomination: `subclass_${subclass}` as Nomination }).total;
  const compare = scoring === "old" && edited;
  const tooOld = inputs.ageBracket === "45+";
  const total = totalFor(applyPlan(inputs, oldGains(inputs, plan), plan));
  const withSteps = total !== totalFor(inputs);
  const score = compare && !tooOld ? total : undefined;

  function planFor() {
    setPlanner((p) => ({ ...p, occupationId: occupation.id }));
    navigate(`/${scoring}/calculator`);
  }

  return (
    <>
      <PageHead title={occupation.name}>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <p className="max-w-[65ch] leading-relaxed text-muted">
            ANZSCO {occupation.anzsco}.{" "}
            {occupation.proRata && "Pro-rata: invitations are spread across the program year. "}
            <Link className="link whitespace-nowrap" to={`/${scoring}/trends`}>
              All occupations
            </Link>
          </p>
          <button type="button" className="button-solid" onClick={planFor}>
            Plan for this occupation
          </button>
        </div>
      </PageHead>

      <div className="page pt-9">
        {loading ? (
          <Loading what="past scores" />
        ) : failed ? (
          <LoadFailed what="past scores" />
        ) : scoring === "new" && inTest.length === 0 ? (
          <NoNewRounds />
        ) : inTest.length === 0 ? (
          <Notice title="No rounds recorded for this occupation">
            It may not have had any expressions of interest in the months tracked here.
          </Notice>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-[22px] font-bold">Lowest invited score, subclass {subclass}</h2>
              {available.length > 1 && (
                <SubclassSwitch
                  options={available}
                  value={subclass}
                  onChange={(sc) => setParams({ occupation: occupation.id, subclass: sc }, { replace: true })}
                />
              )}
            </div>

            {summary && latest ? (
              <div className="mt-6">
                <Stats
                  items={[
                    { label: formatMonth(latest.date), value: String(latest.cutoff) },
                    {
                      label: "Range",
                      value: summary.min === summary.max ? String(summary.min) : `${summary.min}–${summary.max}`,
                    },
                    { label: "Average", value: String(summary.average) },
                    { label: "Months with invitations", value: `${summary.invitedMonths} of ${summary.months}` },
                  ]}
                />
              </div>
            ) : (
              <p className="mt-4 text-muted">No one was invited in the {points.length} months recorded.</p>
            )}

            <div className="mt-8">
              <CutoffBars points={points} score={score} withSteps={withSteps} height={220} />
            </div>
            {compare && (
              <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-muted">
                {tooOld
                  ? "Your planner answers say you'll be 45 or older. You must be under 45 when invited, so your score isn't compared here."
                  : `${
                      withSteps
                        ? `Your plan's ${total} includes the steps you're trying in the planner`
                        : `Your ${total} comes from the planner`
                    }, worked out for subclass ${subclass}. Reaching a past score doesn't guarantee an invitation.`}
              </p>
            )}

            <div className="mt-14 grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
              <section aria-labelledby="months">
                <h2 id="months" className="mb-2 text-[22px] font-bold">
                  Month by month
                </h2>
                <table className="w-full text-left">
                  <thead className="text-sm text-muted">
                    <tr>
                      <th scope="col" className="py-2.5 font-semibold">
                        Round
                      </th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                        Lowest score
                      </th>
                      <th scope="col" className="py-2.5 text-right font-semibold">
                        Invitations
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {points.toReversed().map((p) => (
                      <tr key={p.roundId} className="relative border-t border-line hover:bg-empty">
                        <td className="py-3">
                          <Link
                            to={`/${scoring}/rounds?month=${p.date}&subclass=${subclass}`}
                            className="font-semibold after:absolute after:inset-0 hover:underline"
                          >
                            {formatMonth(p.date)}
                          </Link>
                        </td>
                        <td className={`px-3 py-3 text-right ${p.invited ? "text-lg font-extrabold leading-tight" : "text-muted"}`}>
                          {p.invited ? p.cutoff : "None"}
                        </td>
                        <td className="py-3 text-right text-muted">
                          {!p.invited ? "0" : p.invitedCount ? p.invitedCount.toLocaleString("en-AU") : "Not published"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 max-w-[65ch] text-sm leading-relaxed text-muted">
                  SkillSelect's spreadsheets hide counts under 20, so invitation numbers for some months are lower than
                  the real total.
                </p>
              </section>

              {similar.length > 0 && (
                <section aria-labelledby="similar">
                  <h2 id="similar" className="mb-2 text-[22px] font-bold">
                    Similar occupations
                  </h2>
                  <ul>
                    {similar.map((o) => (
                      <li key={o.id} className="relative flex justify-between gap-4 border-t border-line py-3 hover:bg-empty">
                        <Link
                          to={`/${scoring}/trends?occupation=${o.id}`}
                          className="font-semibold leading-snug after:absolute after:inset-0 hover:underline"
                        >
                          {o.name}
                        </Link>
                        <span className="text-muted">{o.anzsco}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
