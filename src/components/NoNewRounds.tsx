import { Link, useLocation } from "react-router-dom";
import Icon from "./Icon";

/** Shown on the new-scoring data pages until a round uses the new test. */
export default function NoNewRounds() {
  const { pathname, search } = useLocation();
  return (
    <div className="bg-secondary-container text-on-secondary-container p-6 rounded-lg mb-8">
      <div className="flex items-center gap-2 mb-2">
        <Icon name="info" filled />
        <h2 className="font-label-md text-label-md">No rounds under new scoring yet</h2>
      </div>
      <p className="font-body-sm text-body-sm leading-relaxed max-w-2xl">
        The new test applies to visas lodged from 1 July 2027. Every round so
        far used the old test, and those cutoffs can't be compared with a new
        score.{" "}
        <Link className="underline font-semibold" to={pathname.replace(/^\/new/, "/old") + search}>
          See old scoring
        </Link>
      </p>
    </div>
  );
}
