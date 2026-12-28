import { Link, Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import { isScoring, scoringOptions } from "../lib/scoring";

export default function ScoringLayout() {
  const { scoring } = useParams();
  const { pathname, search } = useLocation();

  if (!isScoring(scoring)) return <Navigate to="/" replace />;

  const page = pathname.split("/").slice(2).join("/");

  return (
    <>
      <nav aria-label="Points test" className="bg-surface-container-low border-b border-outline-variant">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-3 grid grid-cols-2 gap-2 md:flex">
          {scoringOptions.map((o) => {
            const active = o.value === scoring;
            return (
              <Link
                key={o.value}
                to={`/${o.value}/${page}${search}`}
                aria-current={active ? "true" : undefined}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  active
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-primary hover:text-primary"
                }`}
              >
                <span className="font-label-md text-label-md block">{o.label}</span>
                <span className="font-label-sm text-label-sm block">{o.hint}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      <Outlet />
    </>
  );
}
