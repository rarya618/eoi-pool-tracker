import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Row } from "../components/AnswerRows";
import CutoffBars from "../components/CutoffBars";
import GainsList from "../components/GainsList";
import NewAnswers from "../components/NewAnswers";
import OccupationPicker from "../components/OccupationPicker";
import OldAnswers from "../components/OldAnswers";
import ScoreStrip from "../components/ScoreStrip";
import type { Occupation, Subclass } from "../data/occupations";
import { formatMonth, latestInvited, summarise } from "../lib/cutoffs";
import { useAppData, useOccupationHistory } from "../lib/data";
import { factorFill, factorOrder, factorTint } from "../lib/factors";
import {
  applyPlan,
  formatRange,
  newBirthday,
  newFactorPoints,
  newGains,
  oldBirthday,
  oldFactorPoints,
  oldGains,
  togglePlan,
} from "../lib/gains";
import { initialPlanner, usePlanner } from "../lib/planner";
import { PASS_MARK, calculatePoints, type CalculatorInputs } from "../lib/points";
import { calculatePoints2027, type Inputs2027, type Range } from "../lib/points2027";
import { scoringForRound, useScoring, type Scoring } from "../lib/scoring";
import { usePageTitle } from "../lib/usePageTitle";

const LEGISLATION_URL = "https://www.legislation.gov.au/F2026L01742/asmade/text";
const POINTS_TABLE_URL =
  "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-table";

/** Points across the full strip. It only grows past this for very high scores. */
const STRIP_SCALE: Record<Scoring, number> = { old: 130, new: 180 };

function verdictFor(total: Range, eligible: boolean, scoring: Scoring): string {
  if (!eligible) return "Not eligible: you must be under 45 when invited";
  const minimum = scoring === "new" ? `current ${PASS_MARK}-point minimum` : `${PASS_MARK}-point minimum`;
  if (total.min >= PASS_MARK) return `Meets the ${minimum}`;
  if (total.max >= PASS_MARK) return `May meet the ${minimum}, depending on your state's group`;
  return `Below the ${minimum}`;
}

function oldView(inputs: CalculatorInputs, plan: string[]) {
  const gains = oldGains(inputs, plan);
  const planned = applyPlan(inputs, gains, plan);
  const now = calculatePoints(inputs);
  const then = calculatePoints(planned);
  return {
    gains,
    birthday: oldBirthday(inputs.ageBracket),
    points: oldFactorPoints(now),
    plannedPoints: oldFactorPoints(then),
    total: { min: now.total, max: now.total },
    plannedTotal: { min: then.total, max: then.total },
    eligible: inputs.ageBracket !== "45+",
    subclass: planned.nomination.slice(-3) as Subclass,
    visaIsStep: planned.nomination !== inputs.nomination,
  };
}

function newView(inputs: Inputs2027, plan: string[]) {
  const gains = newGains(inputs, plan);
  const planned = applyPlan(inputs, gains, plan);
  const now = calculatePoints2027(inputs);
  const then = calculatePoints2027(planned);
  return {
    gains,
    birthday: newBirthday(inputs.age),
    points: newFactorPoints(now),
    plannedPoints: newFactorPoints(then),
    total: now.total,
    plannedTotal: then.total,
    eligible: now.ageEligible,
    subclass: planned.visa as Subclass,
    visaIsStep: planned.visa !== inputs.visa,
  };
}

type View = ReturnType<typeof oldView> | ReturnType<typeof newView>;

function gapText(gap: number, withSteps: boolean): string {
  const place = gap === 0 ? "level with" : `${Math.abs(gap)} ${gap > 0 ? "above" : "below"}`;
  return withSteps ? `Your plan is ${place} it` : `Your score is ${place} it`;
}

export default function Calculator() {
  const scoring = useScoring();
  usePageTitle(scoring === "old" ? "Points under the old test" : "Plan your Australian skilled visa points");
  const { planner, setPlanner } = usePlanner();
  const { occupations, loading, error } = useAppData();
  const occupation = occupations.find((o) => o.id === planner.occupationId);

  const view: View =
    scoring === "old" ? oldView(planner.old.inputs, planner.old.plan) : newView(planner.new.inputs, planner.new.plan);
  const { edited, plan } = planner[scoring];
  const stepCount = view.gains.filter((g) => plan.includes(g.id)).length;

  // Dropping steps that no longer add anything keeps them from coming back later.
  function changeOld(patch: Partial<CalculatorInputs>) {
    setPlanner((p) => {
      const inputs = { ...p.old.inputs, ...patch };
      const ids = oldGains(inputs, p.old.plan).map((g) => g.id);
      return { ...p, old: { inputs, plan: p.old.plan.filter((id) => ids.includes(id)), edited: true } };
    });
  }

  function changeNew(patch: Partial<Inputs2027>) {
    setPlanner((p) => {
      const inputs = { ...p.new.inputs, ...patch };
      const ids = newGains(inputs, p.new.plan).map((g) => g.id);
      return { ...p, new: { inputs, plan: p.new.plan.filter((id) => ids.includes(id)), edited: true } };
    });
  }

  function setPlan(next: string[]) {
    setPlanner((p) =>
      scoring === "old" ? { ...p, old: { ...p.old, plan: next } } : { ...p, new: { ...p.new, plan: next } },
    );
  }

  function toggle(id: string) {
    setPlan(
      scoring === "old"
        ? togglePlan(oldGains(planner.old.inputs, plan), plan, id)
        : togglePlan(newGains(planner.new.inputs, plan), plan, id),
    );
  }

  const { history, loading: historyLoading, failed } = useOccupationHistory(
    scoring === "old" ? occupation?.anzsco : undefined,
  );
  const lastYear = history
    .filter((h) => h.subclass === view.subclass && scoringForRound(h.date) === scoring)
    .slice(-12);
  const latest = latestInvited(lastYear);
  const summary = summarise(lastYear);
  const newest = lastYear.at(-1);

  const bandRef = useRef<HTMLElement>(null);
  const [bandGone, setBandGone] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setBandGone(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    if (bandRef.current) observer.observe(bandRef.current);
    return () => observer.disconnect();
  }, []);

  const verdict = verdictFor(view.plannedTotal, view.eligible, scoring);
  const steps = `${stepCount} ${stepCount === 1 ? "step" : "steps"}`;

  return (
    <>
      {bandGone && <CompactScore view={view} verdict={verdict} stepCount={stepCount} scale={STRIP_SCALE[scoring]} />}

      <section ref={bandRef} aria-label="Your score" className="border-b border-line bg-white pb-6 pt-7">
        <div className="page">
          <h1 className="sr-only">{scoring === "old" ? "Points under the old test" : "Points planner"}</h1>
          <div className="flex flex-col gap-x-8 gap-y-5 lg:flex-row lg:items-end">
            <div className="flex flex-wrap items-end gap-x-5 gap-y-3" aria-live="polite">
              <p className="figure whitespace-nowrap text-[clamp(50px,16.4vw,64px)] md:text-[92px]">{formatRange(view.total)}</p>
              <p className="text-[17px] leading-[1.4] md:text-[19px]">
                <b>points</b> under the {scoring} test
                <br />
                <span className={view.eligible ? "" : "font-bold text-error"}>
                  {stepCount > 0 ? (
                    <>
                      {view.eligible ? (
                        <>
                          <b>{formatRange(view.plannedTotal)}</b> with {steps} added.
                        </>
                      ) : (
                        <>
                          {verdict}. {steps} added.
                        </>
                      )}{" "}
                      <button type="button" className="link" onClick={() => setPlan([])}>
                        Clear {stepCount === 1 ? "it" : "them"}
                      </button>
                    </>
                  ) : (
                    verdict
                  )}
                </span>
              </p>
            </div>
            <p className="text-[17px] leading-[1.4] [text-wrap:pretty] md:text-[19px] lg:ml-auto lg:text-right">
              <Comparison
                scoring={scoring}
                occupation={occupation}
                visa={`subclass ${view.subclass}${view.visaIsStep ? " in your plan" : ""}`}
                loading={loading || (occupation !== undefined && historyLoading)}
                failed={Boolean(error) || failed}
                latest={
                  latest && {
                    ...latest,
                    note: !view.eligible
                      ? ""
                      : edited
                        ? ` ${gapText(view.plannedTotal.min - latest.cutoff, stepCount > 0)}.`
                        : " Change the example answers to compare yours.",
                  }
                }
              />
            </p>
          </div>

          <ScoreStrip
            points={view.points}
            planned={view.plannedPoints}
            scale={STRIP_SCALE[scoring]}
            marker={
              latest
                ? { at: latest.cutoff, label: `${formatMonth(latest.date)}: ${latest.cutoff}` }
                : { at: PASS_MARK, label: `Minimum: ${PASS_MARK}` }
            }
            range={summary ? { min: summary.min, max: summary.max } : undefined}
            note={
              summary
                ? `Lower bar: over the last ${summary.months} months, the lowest invited score ${
                    summary.min === summary.max ? `was always ${summary.min}` : `ranged from ${summary.min} to ${summary.max}`
                  }`
                : undefined
            }
          />
          {/* On one column the steps sit below every answer. */}
          <a href="#gains" className="button-solid mt-5 lg:hidden">
            See what could add points
          </a>
        </div>
      </section>

      <div className="page grid grid-cols-1 gap-x-14 gap-y-12 pt-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] xl:grid-cols-[minmax(0,1fr)_520px]">
        <section aria-labelledby="details">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="details" className="text-[22px] font-bold">
              Your details
            </h2>
            {edited ? (
              <button
                type="button"
                className="link text-sm"
                onClick={() =>
                  setPlanner((p) =>
                    scoring === "old" ? { ...p, old: initialPlanner.old } : { ...p, new: initialPlanner.new },
                  )
                }
              >
                Reset answers
              </button>
            ) : (
              <p className="text-sm font-semibold">These are example answers. Change them to yours.</p>
            )}
          </div>

          {/* Only the old test has rounds to compare an occupation with. */}
          {scoring === "old" && (
            <Row
              id="occupation"
              label="Occupation"
              hint={
                error
                  ? "Couldn't load occupations. Your points still work. Reload the page to try again."
                  : "Doesn't change your points. It shows where past scores fell."
              }
            >
              <OccupationPicker
                id="occupation"
                occupations={occupations}
                selected={occupation}
                loading={loading}
                onChange={(o) => setPlanner((p) => ({ ...p, occupationId: o?.id ?? null }))}
              />
            </Row>
          )}

          {scoring === "old" ? (
            <OldAnswers inputs={planner.old.inputs} onChange={changeOld} />
          ) : (
            <NewAnswers inputs={planner.new.inputs} onChange={changeNew} />
          )}

          <p className="mt-6 max-w-[70ch] text-sm leading-relaxed text-muted">
            An estimate only, based on the{" "}
            <a className="link" href={scoring === "old" ? POINTS_TABLE_URL : LEGISLATION_URL}>
              {scoring === "old" ? "Home Affairs points table" : "Points Test Reform Regulations 2026"}
            </a>
            . Your answers are saved in this browser and aren't sent anywhere.
          </p>
        </section>

        <div className="space-y-12">
          <section aria-labelledby="gains">
            <h2 id="gains" className="mb-3 scroll-mt-16 text-[22px] font-bold">
              What could add points
            </h2>
            <GainsList gains={view.gains} plan={plan} birthday={view.birthday} onToggle={toggle} />
          </section>

          <section aria-labelledby="past">
            <h2 id="past" className="mb-3 text-[22px] font-bold">
              {scoring === "old" ? "Past lowest invited scores" : "Rounds under the new test"}
            </h2>
            {scoring === "new" ? (
              <p className="max-w-[60ch] leading-relaxed text-muted">
                There haven't been any yet. The {PASS_MARK}-point minimum is set separately and could change before
                July 2027. Past rounds used the old test, so their scores can't be compared with this one.{" "}
                <Link className="link" to="/old/trends">
                  See old test results
                </Link>
              </p>
            ) : !occupation ? (
              <p className="max-w-[60ch] leading-relaxed text-muted">
                <label htmlFor="occupation" className="link cursor-pointer">
                  Choose your occupation
                </label>{" "}
                to see the lowest score invited each month.
              </p>
            ) : historyLoading ? (
              <p role="status" className="text-muted">
                Loading past scores…
              </p>
            ) : failed ? (
              <p role="alert" className="text-error">
                Couldn't load past scores. Reload the page to try again.
              </p>
            ) : lastYear.length === 0 ? (
              <p className="text-muted">
                No subclass {view.subclass} rounds are recorded for {occupation.name}.
              </p>
            ) : (
              <>
                <CutoffBars
                  points={lastYear}
                  score={view.eligible && edited ? view.plannedTotal.min : undefined}
                  withSteps={stepCount > 0}
                />
                <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-muted">
                  {newest && !newest.invited && `No one was invited in ${formatMonth(newest.date)}. `}
                  Reaching a past score doesn't guarantee an invitation.{" "}
                  <Link className="link" to={`/old/trends?occupation=${occupation.id}`}>
                    See full history
                  </Link>
                </p>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function Comparison({
  scoring,
  occupation,
  visa,
  loading,
  failed,
  latest,
}: {
  scoring: Scoring;
  occupation: Occupation | undefined;
  visa: string;
  loading: boolean;
  failed: boolean;
  latest: { date: string; cutoff: number; note: string } | undefined;
}) {
  if (scoring === "new") {
    return (
      <>
        For visas lodged from 1 July 2027
        <br />
        Lodging before then?{" "}
        <Link className="link" to="/old/calculator">
          Use the old test
        </Link>
      </>
    );
  }
  if (loading) return <>Loading past scores…</>;
  if (failed) return <>Couldn't load past scores</>;
  if (!occupation) {
    return (
      <>
        <label htmlFor="occupation" className="link cursor-pointer">
          Choose your occupation
        </label>
        <br />
        to compare with past rounds
      </>
    );
  }
  return (
    <>
      <b>{occupation.name}</b>, {visa}
      <br />
      {latest ? (
        <>
          Lowest invited score in {formatMonth(latest.date)}: <b>{latest.cutoff}</b>.{latest.note}
        </>
      ) : (
        "No one was invited in the last 12 months"
      )}
    </>
  );
}

/** Keeps the score in view once the main one has scrolled away. */
function CompactScore({
  view,
  verdict,
  stepCount,
  scale,
}: {
  view: View;
  verdict: string;
  stepCount: number;
  scale: number;
}) {
  const full = Math.max(scale, view.plannedTotal.max);
  const planned = stepCount > 0 && view.eligible;
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-30 border-b border-line bg-white">
      <div className="page flex items-center gap-4 py-2.5">
        <span className="whitespace-nowrap text-[28px] font-extrabold leading-none [font-stretch:118%]">
          {formatRange(stepCount > 0 ? view.plannedTotal : view.total)}
        </span>
        <span className={`text-sm font-semibold ${view.eligible ? "" : "text-error"} ${planned ? "whitespace-nowrap" : "hidden sm:block"}`}>
          {planned ? `with ${stepCount} added` : verdict}
        </span>
        <div className="flex h-4 min-w-0 flex-1 overflow-hidden rounded bg-empty lg:ml-auto lg:w-[520px] lg:flex-none">
          {factorOrder.map((f) => (
            <div
              key={f}
              className={`segment shrink-0 ${factorFill[f]}`}
              style={{ width: `${(view.points[f].min / full) * 100}%` }}
            />
          ))}
          {factorOrder.map((f) => (
            <div
              key={f}
              className={`segment shrink-0 ${factorTint[f]}`}
              style={{ width: `${((view.plannedPoints[f].max - view.points[f].min) / full) * 100}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
