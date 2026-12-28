import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/PageHead";
import { usePageTitle } from "../lib/usePageTitle";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-14 gap-y-3 border-t border-line py-9 first:border-0 md:grid-cols-[260px_minmax(0,68ch)]">
      <h2 className="text-[22px] font-bold leading-tight">{title}</h2>
      <div className="space-y-4 leading-relaxed">{children}</div>
    </section>
  );
}

export default function About() {
  usePageTitle("About");
  return (
    <>
      <PageHead title="About Visa Points">
        <p className="mt-3 max-w-[65ch] leading-relaxed text-muted">
          A free, independent tool for people planning an Australian skilled visa (subclass 189, 190 or 491). It
          estimates your points and shows the scores that past SkillSelect rounds invited.
        </p>
      </PageHead>

      <div className="page pt-4">
        <Section title="Two points tests">
          <p>
            Visa applications lodged by 30 June 2027 use the old points test. Applications lodged from 1 July 2027 use a
            new one, set by the{" "}
            <a className="link" href="https://www.legislation.gov.au/F2026L01742/asmade/text">
              Points Test Reform Regulations 2026
            </a>
            .
          </p>
          <p>
            Scores from the two tests can't be compared. The planner uses the new test. Every round so far used the old
            one, so its calculator, occupations and rounds are together under{" "}
            <Link className="link" to="/old">
              Old test
            </Link>
            .
          </p>
        </Section>

        <Section title="Where the numbers come from">
          <p>
            Round results and lowest invited scores come from the Department of Home Affairs' SkillSelect reporting. The
            planner uses the points tables for each test.
          </p>
          <p>
            A lowest invited score is the lowest among EOIs marked as invited in that month's snapshot. It's a close
            proxy for the official outcome report, not a copy of it.
          </p>
        </Section>

        <Section title="What pro-rata means">
          <p>
            Some occupations, typically in accounting, ICT and engineering, have an annual ceiling that is split across
            the program year. Their invitations often cluster in a few rounds, and scores tend to rise as the ceiling
            gets close. Other occupations aren't spread this way, but they still have ceilings, and meeting the minimum
            points doesn't guarantee an invitation.
          </p>
        </Section>

        <Section title="What it can't tell you">
          <ul className="list-disc space-y-2 pl-5 marker:text-edge">
            <li>Your score here is an estimate, not a formal points assessment.</li>
            <li>It doesn't check occupation ceilings, skills assessments, health or character requirements.</li>
            <li>Past invitations don't guarantee that future rounds will go the same way.</li>
          </ul>
        </Section>

        <Section title="Not migration advice">
          <p>
            Check points, scores and round results against the official SkillSelect page before acting on them. For
            advice on your situation, talk to a registered migration agent or an immigration lawyer.
          </p>
          <p>
            <Link className="button-solid" to="/new/calculator">
              Plan your points
            </Link>
          </p>
        </Section>
      </div>
    </>
  );
}
