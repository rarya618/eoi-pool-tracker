import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import Icon from "./Icon";

const navItems = [
  { to: "/calculator", label: "Calculator" },
  { to: "/trends", label: "Trends" },
  { to: "/rounds", label: "Rounds" },
  { to: "/about", label: "About" },
];

export default function Layout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface font-body-md">
      <header className="w-full top-0 sticky z-50 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link className="font-headline-md text-headline-md font-bold text-primary" to="/">
              EOITracker
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    "font-label-md text-label-md pb-1 transition-colors " +
                    (isActive
                      ? "text-primary border-b-2 border-primary"
                      : "text-on-surface-variant hover:text-primary")
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <button className="hidden md:block font-label-md text-label-md text-primary hover:underline transition-colors">
              Sign In
            </button>
            <button
              className="md:hidden flex items-center justify-center w-9 h-9 rounded text-on-surface-variant hover:bg-surface-container-low"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>
        {open && (
          <nav className="md:hidden border-t border-outline-variant bg-surface-container-lowest px-margin-mobile py-2 flex flex-col">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  "font-label-md text-label-md py-3 border-b border-outline-variant last:border-b-0 " +
                  (isActive ? "text-primary" : "text-on-surface-variant")
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-grow w-full">
        <Outlet />
      </main>

      <footer className="w-full mt-auto bg-surface-container-low border-t border-outline-variant">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="max-w-sm">
            <h2 className="font-label-md text-label-md font-bold text-on-surface mb-4">EOI Tracker</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">
              Providing clarity for Australian skilled migration hopefuls. Free,
              independent, non-commercial. Not affiliated with any government
              agency.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-col gap-3">
              <p className="font-label-md text-label-md font-bold text-on-surface">Navigate</p>
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" to="/calculator">Calculator</Link>
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" to="/trends">Trends</Link>
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" to="/rounds">Rounds</Link>
            </div>
            <div className="flex flex-col gap-3">
              <p className="font-label-md text-label-md font-bold text-on-surface">About</p>
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" to="/about">Methodology</Link>
              <span className="font-label-sm text-label-sm text-on-surface-variant">SkillSelect data</span>
            </div>
          </div>
        </div>
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-6 border-t border-outline-variant/30">
          <p className="font-label-sm text-label-sm text-on-surface-variant">
            © 2026 EOI Tracker. Source: Department of Home Affairs SkillSelect.
            Not migration advice — always confirm against the official
            SkillSelect page.
          </p>
        </div>
      </footer>
    </div>
  );
}
