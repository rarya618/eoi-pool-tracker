import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthProvider";
import PageHead from "../components/PageHead";
import TextField from "../components/TextField";
import { usePageTitle } from "../lib/usePageTitle";

function friendlyError(code: string): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try logging in instead.";
    case "auth/invalid-email":
      return "That email address doesn't look right.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/passwords-do-not-match":
      return "Passwords don't match.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export default function Account() {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const signingUp = mode === "signup";
  usePageTitle(signingUp ? "Create an account" : "Log in");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { signUp, signIn, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (signingUp && password !== confirmPassword) {
      setError(friendlyError("auth/passwords-do-not-match"));
      return;
    }

    setSubmitting(true);
    try {
      if (signingUp) {
        await signUp(email, password, firstName, lastName);
      } else {
        await signIn(email, password);
      }
      navigate("/");
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setError(friendlyError(code));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      navigate("/");
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setError(friendlyError(code));
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode() {
    setMode(signingUp ? "login" : "signup");
    setError(null);
    setConfirmPassword("");
  }

  return (
    <>
      <PageHead title={signingUp ? "Create an account" : "Log in"}>
        <p className="mt-3 max-w-[65ch] leading-relaxed text-muted">
          You don't need an account to use anything here. It only holds sign-in details, like your name and email. Your planner answers stay in
          this browser either way.{" "}
          <Link className="link" to="/privacy">
            Privacy policy
          </Link>
        </p>
      </PageHead>

      <div className="page pt-9">
        <div className="max-w-md">
          <button type="button" className="button-line w-full" onClick={handleGoogle} disabled={submitting}>
            Continue with Google
          </button>
          <h2 className="mb-4 mt-9 text-lg font-bold">Or use your email</h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {signingUp && (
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
            )}
            <TextField label="Email" type="email" required autoComplete="email" value={email} onChange={setEmail} />
            <TextField
              label="Password"
              hint={signingUp ? "At least 6 characters." : undefined}
              type="password"
              required
              minLength={6}
              autoComplete={signingUp ? "new-password" : "current-password"}
              value={password}
              onChange={setPassword}
            />
            {signingUp && (
              <TextField
                label="Confirm password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />
            )}

            {error && (
              <p className="font-semibold text-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="button-solid" disabled={submitting}>
              {signingUp ? "Create account" : "Log in"}
            </button>
          </form>

          <p className="mt-6">
            {signingUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button type="button" className="link min-h-11" onClick={switchMode}>
              {signingUp ? "Log in" : "Create one"}
            </button>
          </p>
        </div>
      </div>
    </>
  );
}
