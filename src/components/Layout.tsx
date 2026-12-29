import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigationType } from "react-router-dom";
import Icon from "./Icon";
import { useAuth } from "../lib/AuthProvider";
import { useAppData } from "../lib/data";
import { formatMonth } from "../lib/cutoffs";
import { ACCOUNTS_ENABLED } from "../lib/features";
import { scoringForRound, useScoring } from "../lib/scoring";

const REPO_URL = "https://github.com/rarya618/eoi-pool-tracker";

export default function Layout() {
  const { user } = useAuth();
  const { rounds } = useAppData();
  const { pathname, search } = useLocation();
  const scoring = useScoring();

  // The new test's own results pages appear once a round has used it.
  const hasNewRounds = rounds.some((r) => scoringForRound(r.date) === "new");
  const navItems = [
    { to: "/new/calculator", label: "Planner" },
    ...(hasNewRounds
      ? [
          { to: "/new/trends", label: "Occupations" },
          { to: "/new/rounds", label: "Rounds" },
        ]
      : []),
    { to: "/old", label: "Old test" },
    { to: "/about", label: "About" },
    ...(ACCOUNTS_ENABLED ? [{ to: user ? "/profile" : "/account", label: "Account" }] : []),
  ];

  const [menuAt, setMenuAt] = useState<string | null>(null);
  const menuOpen = menuAt === pathname;

  // Going back keeps the browser's own scroll position, and switching subclass
  // keeps you where you were.
  const navigationType = useNavigationType();
  const params = new URLSearchParams(search);
  params.delete("subclass");
  const page = `${pathname}?${params}`;
  const lastPage = useRef(page);
  useEffect(() => {
    if (lastPage.current === page) return;
    lastPage.current = page;
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [page, navigationType]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-shell"
      >
        Skip to content
      </a>

      <header className="bg-shell text-white">
        <div className="page flex min-h-16 flex-wrap items-center gap-x-9 lg:gap-x-5 xl:gap-x-9">
          <Link to="/" className="flex h-16 items-center text-[21px] font-extrabold [font-stretch:112%] xl:mr-4">
            MigraPlan
          </Link>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            onClick={() => setMenuAt(menuOpen ? null : pathname)}
            className="ml-auto flex h-11 items-center gap-2 rounded-md px-2 font-semibold hover:bg-shell-deep lg:hidden"
          >
            <Icon name={menuOpen ? "close" : "menu"} />
            Menu
          </button>

          <nav
            id="site-nav"
            aria-label="Main"
            className={`${menuOpen ? "flex" : "hidden"} order-last w-full flex-col pb-3 lg:order-none lg:flex lg:w-auto lg:flex-row lg:gap-5 lg:pb-0 xl:gap-7`}
          >
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={() => setMenuAt(null)}
                className={({ isActive }) =>
                  `flex h-12 items-center border-gold font-semibold lg:h-16 lg:px-0.5 lg:pt-1 ${
                    isActive ? "text-white lg:border-b-4" : "text-shell-text hover:text-white lg:border-b-4 lg:border-b-transparent"
                  }`
                }
              >
                {({ isActive }) => (
                  <span className={isActive ? "underline decoration-gold decoration-[3px] underline-offset-8 lg:no-underline" : ""}>
                    {item.label}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
        {scoring === "old" && <OldTestBar />}
      </header>

      <main id="main" tabIndex={-1} className="w-full grow outline-none">
        {scoring === "old" && <StaleResultsNote />}
        <Outlet />
      </main>

      <footer className="mt-20 border-t border-line bg-empty">
        <div className="page flex flex-col gap-4 py-8 text-sm leading-relaxed text-muted md:flex-row md:justify-between md:gap-12">
          <p className="max-w-[75ch]">
            A free, independent tool. Not affiliated with any government agency and not migration advice. Always check
            points and results against the official SkillSelect page. Source: Department of Home Affairs SkillSelect.
          </p>
          <p className="flex shrink-0 flex-wrap gap-x-6 gap-y-2">
            <Link className="link" to="/about">
              How it works
            </Link>
            <Link className="link" to="/privacy">
              Privacy policy
            </Link>
            <a className="link" href={REPO_URL}>
              Source code
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

// The last month imported before the SkillSelect dashboard went offline.
const LAST_MONTH_BEFORE_OUTAGE = "2026-07-01";

/** Says why results stop where they do. Goes away once a later month is imported. */
function StaleResultsNote() {
  const { rounds } = useAppData();
  // Shown before rounds load too, so it doesn't push the page down when they arrive.
  if (rounds.some((r) => r.date > LAST_MONTH_BEFORE_OUTAGE)) return null;
  return (
    <div className="border-b border-line bg-empty">
      <p className="page py-3 text-sm leading-relaxed sm:text-[15px]">
        <b>Results go up to {formatMonth(LAST_MONTH_BEFORE_OUTAGE)}.</b> The government dashboard they come from is currently offline.
      </p>
    </div>
  );
}

const oldTestPages = [
  { to: "/old/calculator", label: "Points" },
  { to: "/old/trends", label: "Occupations" },
  { to: "/old/rounds", label: "Rounds" },
];

/** Marks every old-test page and links them together. */
function OldTestBar() {
  return (
    <div className="bg-shell-deep">
      <div className="page flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-2.5">
        <p className="text-sm leading-snug text-shell-text sm:text-[15px]">
          <b className="text-white">Old points test</b>, for visas lodged by 30 June 2027
        </p>
        <nav aria-label="Old points test" className="flex">
          {oldTestPages.map((p) => (
            <NavLink
              key={p.to}
              to={p.to}
              className={({ isActive }) =>
                `flex h-10 items-center rounded-md px-3 text-sm font-semibold sm:text-[15px] ${
                  isActive ? "bg-white text-shell" : "text-shell-text hover:text-white"
                }`
              }
            >
              {p.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
