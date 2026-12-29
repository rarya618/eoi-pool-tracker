import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { Loading } from "../components/Notice";
import PageHead from "../components/PageHead";
import TextField from "../components/TextField";
import { useAuth } from "../lib/AuthProvider";
import { usePageTitle } from "../lib/usePageTitle";

export default function Profile() {
  usePageTitle("Your account");
  const { user, loading, signOut, updateDisplayName } = useAuth();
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

  if (loading) {
    return (
      <div className="page pt-9">
        <Loading what="your account" />
      </div>
    );
  }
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

  async function handleSignOut() {
    setError(null);
    try {
      await signOut();
    } catch {
      setError("Couldn't sign you out. Please try again.");
    }
  }

  return (
    <>
      <PageHead title="Your account">
        <p className="mt-3 break-words text-muted">Signed in as {user.email}</p>
      </PageHead>

      <div className="page pt-9">
        <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-5">
          <div className="flex gap-4">
            <TextField
              label="First name"
              type="text"
              required
              autoComplete="given-name"
              value={firstName}
              onChange={setFirstName}
            />
            <TextField
              label="Last name"
              type="text"
              required
              autoComplete="family-name"
              value={lastName}
              onChange={setLastName}
            />
          </div>

          {error && (
            <p className="font-semibold text-error" role="alert">
              {error}
            </p>
          )}
          {saved && !error && (
            <p className="font-semibold text-ink" role="status">
              Saved
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="submit" className="button-solid" disabled={submitting}>
              Save changes
            </button>
            <button type="button" className="button-line" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </form>
        <p className="mt-8 max-w-[65ch] text-sm leading-relaxed text-muted">
          Your account only holds sign-in details, like your name and email. Planner answers stay in this browser.
        </p>
      </div>
    </>
  );
}
