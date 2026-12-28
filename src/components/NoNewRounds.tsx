import { Link, useLocation } from "react-router-dom";
import Notice from "./Notice";

/** Shown on the new-test data pages until a round uses the new test. */
export default function NoNewRounds() {
  const { pathname, search } = useLocation();
  return (
    <Notice
      title="No rounds have used the new test yet"
      action={
        <Link className="button-line" to={pathname.replace(/^\/new/, "/old") + search}>
          See rounds under the old test
        </Link>
      }
    >
      It applies to visas lodged from 1 July 2027. Every round so far used the old test, and those scores can't be
      compared with a new one.
    </Notice>
  );
}
