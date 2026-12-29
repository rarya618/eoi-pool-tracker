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
        <Section title="What this covers">
          <p>
            MigraPlan (migraplan.russal.dev) is a free, independent tool for planning points for an Australian skilled
            visa. This policy explains what information it collects, how that information is used, stored and shared, and
            how to have it deleted. You can use the planner and every results page without an account.
          </p>
        </Section>

        <Section title="Planner answers">
          <p>
            The planner asks for things like your age range, English level, work experience and education. Your answers
            are saved in your browser on this device so they're there next time. They aren't sent to us or linked to your
            account. Clearing your browser's data for this site removes them.
          </p>
        </Section>

        <Section title="Account information we collect">
          <p>If you create an account with your email, we collect:</p>
          <ul className="list-disc space-y-2 pl-5 marker:text-edge">
            <li>your first and last name</li>
            <li>your email address</li>
            <li>your password, stored only in scrambled (hashed) form</li>
          </ul>
          <p>For every account, we also keep when it was created and when you last signed in.</p>
        </Section>

        <Section title="Google user data">
          <p>If you choose “Continue with Google”, Google gives us this from your Google Account:</p>
          <ul className="list-disc space-y-2 pl-5 marker:text-edge">
            <li>your name</li>
            <li>your email address</li>
            <li>a link to your profile picture</li>
            <li>your Google Account ID</li>
          </ul>
          <p>
            We only ask for this basic profile information. We never see your Google password, and we can't read your
            Gmail, contacts, files, calendar or anything else in your Google Account.
          </p>
          <p>
            You can disconnect MigraPlan at any time from your{" "}
            <a className="link" href="https://myaccount.google.com/connections">
              Google Account's connections page
            </a>
            . That stops future sign-ins, but doesn't delete your MigraPlan account. To do that, see “Seeing or deleting
            your information” below.
          </p>
        </Section>

        <Section title="How we use it">
          <p>We use account information, including Google user data, only to:</p>
          <ul className="list-disc space-y-2 pl-5 marker:text-edge">
            <li>create your account and sign you in</li>
            <li>show your name and email on your account page</li>
            <li>reply if you contact us, and act on requests about your account</li>
            <li>keep the sign-in service secure and prevent misuse</li>
          </ul>
          <p>
            We don't use it for advertising, profiling, or training AI models, and we don't use it to make decisions
            about you.
          </p>
        </Section>

        <Section title="Who we share it with">
          <p>
            We don't sell your information or give it to advertisers, data brokers, migration agents or government
            agencies. The only company that handles it for us is Google, through Firebase, which hosts the site and runs
            its accounts. We would disclose information if the law required it.
          </p>
        </Section>

        <Section title="Where it's stored and how it's protected">
          <p>
            Accounts are held in Firebase Authentication, which processes data in the United States. Information is
            encrypted while it travels between your browser and Firebase, and while it is stored. Only the operator of
            MigraPlan can access the account list.
          </p>
          <p>
            Firebase also logs technical details, such as IP addresses and browser type, to run the site and prevent
            abuse. Its sign-in service keeps IP addresses for a few weeks. See{" "}
            <a className="link" href="https://firebase.google.com/support/privacy">
              Firebase's privacy information
            </a>
            .
          </p>
        </Section>

        <Section title="Browser storage">
          <p>
            MigraPlan uses your browser's storage to remember your planner answers and keep you signed in. It doesn't use
            advertising or analytics cookies. Google may set its own cookies when you sign in with Google.
          </p>
        </Section>

        <Section title="Seeing or deleting your information">
          <p>
            You can change your name on your account page. To get a copy of your information, correct it, or have your
            account deleted, email{" "}
            <a className="link" href={`mailto:${CONTACT}`}>
              {CONTACT}
            </a>{" "}
            from the address on your account.
          </p>
          <p>
            We keep account information until you ask us to delete it. When we delete an account, Firebase removes the
            data from its live and backup systems within 180 days.
          </p>
        </Section>

        <Section title="Questions and changes">
          <p>
            Send privacy questions or complaints to the same address. If this policy changes, we'll update this page and
            the date at the top. If we ever wanted to use Google user data in a new way, we'd update this policy and ask
            for your consent first.
          </p>
        </Section>
      </div>
    </>
  );
}
