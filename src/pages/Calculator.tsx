import OldPointsForm from "../components/OldPointsForm";
import NewPointsForm from "../components/NewPointsForm";
import { useScoring } from "../lib/scoring";

export default function Calculator() {
  const scoring = useScoring();

  return (
    <main className="flex-grow max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 w-full">
      <header className="mb-10 text-left">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Points Calculator</h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
          Estimate your point score for General Skilled Migration (subclasses
          189, 190, and 491). The date you lodge your visa application decides
          which points test applies, even if you were invited earlier.
        </p>
      </header>

      {/* Both stay mounted so switching scoring keeps each form's answers. */}
      <div hidden={scoring !== "old"}>
        <OldPointsForm />
      </div>
      <div hidden={scoring !== "new"}>
        <NewPointsForm />
      </div>
    </main>
  );
}
