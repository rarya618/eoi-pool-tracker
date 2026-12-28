import Icon from "../components/Icon";
import SourceNote from "../components/SourceNote";

export default function About() {
  return (
    <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12">
      <div className="max-w-2xl">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-4">
          What EOI Tracker is, and how to read it
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-8">
          EOI Tracker is a free, independent tool built to make published
          SkillSelect information easier to browse: your estimated points
          score, how invitation cutoffs move over time by occupation, and the
          full results of individual invitation rounds for subclass 189
          (Skilled Independent) and 190 (Skilled Nominated) visas.
        </p>

        <section className="mb-10">
          <h2 className="font-headline-sm text-headline-sm text-on-surface mb-3">Where the numbers come from</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mb-4">
            Round results and occupation cutoffs are ordinarily sourced from
            the Department of Home Affairs' SkillSelect reporting. The points
            calculator mirrors the factors published in the Australian
            General Skilled Migration points table, including the new table
            for applications lodged from 1 July 2027. Scores from the two
            tables aren't comparable, so the calculator, trends and rounds
            are split into old and new scoring.
          </p>
          <SourceNote />
        </section>

        <section className="mb-10">
          <h2 className="font-headline-sm text-headline-sm text-on-surface mb-3">Why "pro-rata"?</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Some occupations — typically in accounting, ICT and engineering —
            are managed against an annual ceiling and split into pro-rata
            allocations across the program year. These occupations often see
            invitations cluster around a small number of rounds, with cutoffs
            trending upward as the ceiling is approached. Other occupations
            are invited whenever an EOI clears the minimum points threshold,
            subject to occupation ceilings.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-headline-sm text-headline-sm text-on-surface mb-3">Limitations</h2>
          <ul className="font-body-md text-body-md text-on-surface-variant list-disc pl-5 space-y-2">
            <li>This is a self-service estimate, not a formal points assessment.</li>
            <li>It does not check occupation ceilings, skills assessment status, health or character requirements.</li>
            <li>Invitation history does not guarantee future rounds will behave the same way.</li>
          </ul>
        </section>

        <div className="bg-secondary-container text-on-secondary-container p-6 rounded-lg flex gap-3 items-start">
          <Icon name="info" filled />
          <div>
            <h3 className="font-label-md text-label-md mb-1">Not migration advice</h3>
            <p className="font-body-sm text-body-sm leading-relaxed">
              Always confirm points, cutoffs and round results against the
              official SkillSelect page before acting on them. If you need
              advice specific to your situation, consult a registered
              migration agent or immigration lawyer.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
