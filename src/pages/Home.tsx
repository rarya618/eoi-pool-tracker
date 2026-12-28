import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import SourceNote from "../components/SourceNote";
import { useAppData } from "../lib/data";
import { useScoring } from "../lib/scoring";

export default function Home() {
  const { occupations, rounds, loading } = useAppData();
  const scoring = useScoring();
  const latestRound = rounds[rounds.length - 1];
  const formattedDate = latestRound
    ? new Date(latestRound.date).toLocaleDateString("en-AU", { month: "long", year: "numeric" })
    : loading
      ? "Loading…"
      : "Unavailable";

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-24">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop text-center md:text-left">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full mb-6">
              <Icon name="sync" className="text-[16px]" />
              <span className="font-label-sm text-label-sm">Data last updated: {formattedDate}</span>
            </div>
            <h1 className="font-display text-[2.25rem] leading-tight md:text-display text-primary mb-6">
              Track your Australian skilled migration journey.
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-8 leading-relaxed">
              Free community tool for points calculation and invitation round
              data for subclass 189 and 190 visas. Navigate your PR pathway
              with clarity.
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start mb-4">
              <Link
                to={`/${scoring}/calculator`}
                className="bg-primary text-on-primary h-12 px-8 rounded flex items-center gap-2 font-label-md text-label-md hover:shadow-lg transition-shadow"
              >
                Start Assessment
                <Icon name="arrow_forward" />
              </Link>
              <Link
                to={`/${scoring}/trends`}
                className="border border-outline text-primary h-12 px-8 rounded flex items-center gap-2 font-label-md text-label-md hover:bg-surface-container-low transition-colors"
              >
                Explore Data
              </Link>
            </div>
            <SourceNote sample={false} className="justify-center md:justify-start" />
          </div>
        </div>
      </section>

      {/* Bento Grid Quick Links */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pb-24">
        <div className="bento-grid">
          <Link
            to={`/${scoring}/calculator`}
            className="bento-item bento-item-8 group relative overflow-hidden bg-surface-container-lowest border border-outline-variant p-8 transition-all hover:border-primary hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative z-10">
              <Icon name="calculate" className="text-primary !text-4xl mb-6" />
              <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Calculate Points</h3>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                Estimate your score under the old points test, or the new one
                that applies to visas lodged from 1 July 2027.
              </p>
            </div>
            <div
              aria-hidden
              className="absolute right-0 bottom-0 w-1/2 h-full opacity-[0.06] group-hover:opacity-[0.12] transition-opacity pointer-events-none"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, #003f87 1.5px, transparent 0)",
                backgroundSize: "18px 18px",
                maskImage: "linear-gradient(to left, black, transparent)",
              }}
            />
          </Link>

          <Link
            to={`/${scoring}/trends`}
            className="bento-item bento-item-4 group bg-surface-container-lowest border border-outline-variant p-8 transition-all hover:border-primary hover:-translate-y-1 hover:shadow-lg"
          >
            <Icon name="trending_up" className="text-secondary !text-4xl mb-6" />
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">Analyze Trends</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              View invitation scores and historical data for your specific
              ANZSCO occupation code.
            </p>
            <div className="mt-8 flex items-center text-primary font-label-md text-label-md gap-1">
              View Analytics <Icon name="chevron_right" className="text-[18px]" />
            </div>
          </Link>

          <Link
            to={`/${scoring}/rounds`}
            className="bento-item bento-item-4 group bg-surface-container-lowest border border-outline-variant p-8 transition-all hover:border-primary hover:-translate-y-1 hover:shadow-lg"
          >
            <Icon name="history" className="text-tertiary !text-4xl mb-6" />
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">Recent Rounds</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Browse the latest official round results from the SkillSelect
              portal in a clean format.
            </p>
            <div className="mt-8 flex items-center text-primary font-label-md text-label-md gap-1">
              See Results <Icon name="chevron_right" className="text-[18px]" />
            </div>
          </Link>

          <div className="bento-item bento-item-8 bg-primary-container text-on-primary-container p-8 flex flex-col md:flex-row items-center gap-8 border border-primary">
            <div className="flex-grow">
              <h3 className="font-headline-md text-headline-md mb-2">Built for the Community</h3>
              <p className="font-body-md text-on-primary-container opacity-90">
                EOI Tracker is a non-commercial project designed to help
                migrants navigate the complex Australian visa system. All data
                is sourced from official SkillSelect reports.
              </p>
            </div>
            <Link
              to="/about"
              className="bg-surface-container-lowest text-primary px-6 py-3 rounded font-label-md text-label-md whitespace-nowrap hover:bg-opacity-90 transition-all"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-surface-container-low py-20 border-t border-outline-variant">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            <div>
              <div className="font-display text-4xl text-primary mb-2">{occupations.length}</div>
              <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Occupations tracked</div>
            </div>
            <div>
              <div className="font-display text-4xl text-primary mb-2">{rounds.length}</div>
              <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Rounds tracked</div>
            </div>
            <div>
              <div className="font-display text-4xl text-primary mb-2">100%</div>
              <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Free tool</div>
            </div>
            <div>
              <div className="font-display text-4xl text-primary mb-2">2</div>
              <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Visa subclasses</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
