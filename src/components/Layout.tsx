import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import Icon from "./Icon";
import { useAuth } from "../lib/AuthProvider";
import { useScoring } from "../lib/scoring";

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const scoring = useScoring();
  const navItems = [
    { to: `/${scoring}/calculator`, label: "Calculator" },
    { to: `/${scoring}/trends`, label: "Trends" },
    { to: `/${scoring}/rounds`, label: "Rounds" },
    { to: "/about", label: "About" },
  ];
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  async function handleSignOut() {
    setOpen(false);
    setMenuOpen(false);
    await signOut();
    navigate("/");
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface font-body-md">
      <header className="w-full top-0 sticky z-50 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex items-center justify-between h-16">
          <Link className="font-headline-md text-headline-md font-bold text-primary" to="/">
            EOITracker
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  "font-label-md text-label-md pb-1 border-b-2 transition-colors " +
                  (isActive
                    ? "text-primary border-primary"
                    : "text-on-surface-variant border-transparent hover:text-primary")
                }
              >
                {item.label}
              </NavLink>
            ))}
            {!loading && (
              user ? (
                <div className="relative" ref={menuRef}>
                  <button
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-expanded={menuOpen}
                    className="flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors"
                  >
                    <span className="truncate max-w-[10rem]">{user.displayName || user.email}</span>
                    <Icon name={menuOpen ? "expand_less" : "expand_more"} className="text-[20px]" />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-44 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg py-1">
                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2 font-label-md text-label-md text-on-surface hover:bg-surface-container-low"
                      >
                        Profile
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left block px-4 py-2 font-label-md text-label-md text-on-surface hover:bg-surface-container-low"
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/account"
                  className="font-label-md text-label-md px-4 py-2 rounded-lg bg-primary text-on-primary hover:opacity-90 transition-opacity"
                >
                  Sign up
                </Link>
              )
            )}
          </nav>
          <button
            className="md:hidden flex items-center justify-center w-9 h-9 rounded text-on-surface-variant hover:bg-surface-container-low"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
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
            {!loading && (
              user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setOpen(false)}
                    className="font-label-md text-label-md py-3 text-on-surface-variant"
                  >
                    {user.displayName || user.email}
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="font-label-md text-label-md py-3 text-left text-on-surface-variant"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  to="/account"
                  onClick={() => setOpen(false)}
                  className="font-label-md text-label-md py-3 text-primary"
                >
                  Sign up
                </Link>
              )
            )}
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
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" to={`/${scoring}/calculator`}>Calculator</Link>
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" to={`/${scoring}/trends`}>Trends</Link>
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" to={`/${scoring}/rounds`}>Rounds</Link>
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
