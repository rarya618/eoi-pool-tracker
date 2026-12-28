import CurrentPointsForm from "../components/CurrentPointsForm";

export default function Calculator() {
  return (
    <main className="flex-grow max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 w-full">
      <header className="mb-10 text-left">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Points Calculator</h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
          Estimate your point score for General Skilled Migration (subclasses
          189, 190, and 491) based on the latest Department of Home Affairs
          criteria.
        </p>
      </header>

      <CurrentPointsForm />
    </main>
  );
}
