import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/AuthProvider";

export default function Profile() {
  const { user, loading, updateDisplayName } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user?.displayName) return;
    const [first, ...rest] = user.displayName.split(" ");
    setFirstName(first ?? "");
    setLastName(rest.join(" "));
  }, [user?.displayName]);

  if (loading) return null;
  if (!user) return <Navigate to="/account" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSubmitting(true);
    try {
      await updateDisplayName(firstName, lastName);
      setSaved(true);
    } catch {
      setError("Couldn't save your changes. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 flex justify-center">
      <div className="w-full max-w-sm">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Your profile</h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mb-8">{user.email}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label htmlFor="firstName" className="font-label-sm text-label-sm text-on-surface-variant block mb-1">
                First name
              </label>
              <input
                id="firstName"
                type="text"
                required
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full border border-outline-variant rounded-lg px-3 py-2 font-body-md text-body-md text-on-surface bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="lastName" className="font-label-sm text-label-sm text-on-surface-variant block mb-1">
                Last name
              </label>
              <input
                id="lastName"
                type="text"
                required
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full border border-outline-variant rounded-lg px-3 py-2 font-body-md text-body-md text-on-surface bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {error && (
            <p className="font-body-sm text-body-sm text-error" role="alert">
              {error}
            </p>
          )}
          {saved && !error && (
            <p className="font-body-sm text-body-sm text-primary" role="status">
              Saved.
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary text-on-primary rounded-lg py-3 font-label-md text-label-md hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            Save changes
          </button>
        </form>
      </div>
    </main>
  );
}
