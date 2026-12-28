import { useState } from "react";
import CurrentPointsForm from "../components/CurrentPointsForm";
import NewPointsForm from "../components/NewPointsForm";

type PointsTest = "current" | "new";

// The new test applies to visa applications made on or after this date.
const NEW_TEST_START = new Date("2027-07-01T00:00:00+10:00");

const tests: { value: PointsTest; label: string }[] = [
  { value: "current", label: "Lodging before 1 July 2027" },
  { value: "new", label: "Lodging from 1 July 2027" },
];

export default function Calculator() {
  const [test, setTest] = useState<PointsTest>(() => (new Date() >= NEW_TEST_START ? "new" : "current"));

  return (
    <main className="flex-grow max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 w-full">
      <header className="mb-10 text-left">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Points Calculator</h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
          Estimate your point score for General Skilled Migration (subclasses
          189, 190, and 491). A new points test starts on 1 July 2027. The date
          you lodge your visa application decides which test applies, even if
          you were invited earlier.
        </p>
        <div role="group" aria-label="Points test" className="mt-6 inline-flex flex-col sm:flex-row gap-1 p-1 border border-outline-variant rounded-lg bg-surface-container-low">
          {tests.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={test === t.value}
              onClick={() => setTest(t.value)}
              className={`px-4 py-2 rounded-lg font-label-md text-label-md transition-colors ${
                test === t.value ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-primary"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Both stay mounted so switching tests keeps each form's answers. */}
      <div hidden={test !== "current"}>
        <CurrentPointsForm />
      </div>
      <div hidden={test !== "new"}>
        <NewPointsForm />
      </div>
    </main>
  );
}
