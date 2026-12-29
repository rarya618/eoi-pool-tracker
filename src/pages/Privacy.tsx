import PageHead from "../components/PageHead";
import Section from "../components/Section";
import { usePageTitle } from "../lib/usePageTitle";

const CONTACT = "hello@russal.dev";

export default function Privacy() {
  usePageTitle("Privacy policy");
  return (
    <>
      <PageHead title="Privacy policy">
        <p className="mt-3 max-w-[65ch] leading-relaxed text-muted">
          What MigraPlan keeps about you, and why. Last updated 29 December 2026.
        </p>
      </PageHead>

      <div className="page pt-4">
        <Section title="Planner answers">
          <p>
            Your planner answers are saved in your browser on this device. They aren't sent to us or linked to your
            account. Clearing your browser's data for this site removes them.
          </p>
        </Section>

        <Section title="If you create an account">
          <p>An account is optional. If you create one, we keep:</p>
          <ul className="list-disc space-y-2 pl-5 marker:text-edge">
            <li>your name and email address</li>
            <li>your password in scrambled (hashed) form, if you sign up with email</li>
            <li>when your account was created and when you last signed in</li>
          </ul>
        </Section>

        <Section title="If you sign in with Google">
          <p>
            Google shares your name, email address, profile picture link and Google account ID with us. We use them only
            to sign you in and show your account. We can't see your Google password, and we don't ask for access to
            anything else in your Google account.
          </p>
        </Section>

        <Section title="Who else handles it">
          <p>
            MigraPlan runs on Google Firebase, which hosts the site and stores accounts for us. Like most web hosts, it
            also records technical details such as IP addresses to run and protect the service. Your information may be
            stored or processed outside Australia. See{" "}
            <a className="link" href="https://firebase.google.com/support/privacy">
              Firebase's privacy information
            </a>
            .
          </p>
          <p>We don't sell your information, use it for advertising, or share it with anyone else.</p>
        </Section>

        <Section title="Seeing or deleting your information">
          <p>
            You can change your name on your account page. To get a copy of your information, or to have your account
            deleted, email{" "}
            <a className="link" href={`mailto:${CONTACT}`}>
              {CONTACT}
            </a>{" "}
            from the address on your account. We keep account details until you ask us to delete them.
          </p>
        </Section>

        <Section title="Questions and changes">
          <p>
            Send privacy questions or complaints to the same address. If this policy changes, we'll update this page and
            the date at the top.
          </p>
        </Section>
      </div>
    </>
  );
}
