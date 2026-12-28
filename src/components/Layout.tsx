import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigationType } from "react-router-dom";
import Icon from "./Icon";
import { useAuth } from "../lib/AuthProvider";
import { isScoring, scoringOptions, useScoring } from "../lib/scoring";

const REPO_URL = "https://github.com/rarya618/eoi-pool-tracker";

export default function Layout() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  const scoring = useScoring();

  const navItems = [
    { to: `/${scoring}/calculator`, label: "Planner" },
    { to: `/${scoring}/trends`, label: "Occupations" },
    { to: `/${scoring}/rounds`, label: "Rounds" },
    { to: "/about", label: "About" },
    { to: user ? "/profile" : "/account", label: "Account" },
  ];

  // Pages under /old and /new differ only by test, so switching keeps your place.
  const [, first, ...rest] = pathname.split("/");
  const inScoring = isScoring(first);
  const place = (inScoring ? rest.join("/") : pathname) + search;

  const [menuAt, setMenuAt] = useState<string | null>(null);
  const menuOpen = menuAt === pathname;

  // Going back keeps the browser's own scroll position, and switching test or
  // subclass keeps you where you were.
  const navigationType = useNavigationType();
  const params = new URLSearchParams(search);
  params.delete("subclass");
  const page = `${inScoring ? rest.join("/") : pathname}?${params}`;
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
            EOI Tracker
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

          {inScoring && (
            <nav
              aria-label="When you'll lodge your visa application"
              className="mb-3 flex w-full rounded-lg bg-shell-deep p-1 lg:mb-0 lg:ml-auto lg:w-auto"
            >
              {scoringOptions.map((o) => (
                <Link
                  key={o.value}
                  to={`/${o.value}/${place}`}
                  aria-current={o.value === scoring ? "true" : undefined}
                  className={`flex min-h-10 flex-auto items-center justify-center rounded-md px-3 text-center text-[13px] font-semibold leading-tight sm:text-sm lg:px-3 xl:px-4 ${
                    o.value === scoring ? "bg-white text-shell" : "text-shell-text hover:text-white"
                  }`}
                >
                  {o.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main id="main" tabIndex={-1} className="w-full grow outline-none">
        <Outlet />
      </main>

      <footer className="mt-20 border-t border-line bg-empty">
        <div className="page flex flex-col gap-4 py-8 text-sm leading-relaxed text-muted md:flex-row md:justify-between md:gap-12">
          <p className="max-w-[75ch]">
            A free, independent tool. Not affiliated with any government agency and not migration advice. Always check
            points and results against the official SkillSelect page. Source: Department of Home Affairs SkillSelect.
          </p>
          <p className="flex shrink-0 gap-6">
            <Link className="link" to="/about">
              How it works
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
