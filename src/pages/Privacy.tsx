import PageHead from "../components/PageHead";
import Section from "../components/Section";
import { ACCOUNTS_ENABLED } from "../lib/features";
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
          {!ACCOUNTS_ENABLED && (
            <p>
              Accounts are currently switched off, so you can't create one or sign in. The parts of this policy about
              accounts and Google user data cover accounts created before then.
            </p>
          )}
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

        <Section title="Google user data we access">
          <p>
            If you choose “Continue with Google”, MigraPlan accesses and collects this Google user data from your Google
            Account:
          </p>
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
        </Section>

        <Section title="How we use Google user data">
          <p>MigraPlan uses Google user data, and the details of accounts created with an email, only to:</p>
          <ul className="list-disc space-y-2 pl-5 marker:text-edge">
            <li>create your account and sign you in, using your email address and Google Account ID</li>
            <li>show your name and email address on your account page</li>
            <li>reply if you contact us, and act on requests about your account</li>
            <li>keep sign-in secure and prevent misuse</li>
          </ul>
          <p>
            The link to your profile picture comes with Google sign-in and is stored with your account, but MigraPlan
            doesn't show or use it.
          </p>
          <p>
            We don't use Google user data for advertising, profiling, credit or lending decisions, or to develop, improve
            or train AI or machine learning models.
          </p>
        </Section>

        <Section title="Who we share Google user data with">
          <p>
            We don't sell Google user data or any other account information. We don't share, transfer or disclose it to
            third parties such as advertisers, data brokers or migration agents, with two exceptions:
          </p>
          <ul className="list-disc space-y-2 pl-5 marker:text-edge">
            <li>Google, whose Firebase service hosts MigraPlan and stores its accounts for us</li>
            <li>authorities, if the law requires us to disclose it</li>
          </ul>
        </Section>

        <Section title="How we store and protect Google user data">
          <p>
            Google user data and other account information is stored in Firebase Authentication, which processes data in
            the United States. It's protected by:
          </p>
          <ul className="list-disc space-y-2 pl-5 marker:text-edge">
            <li>encryption while it travels between your browser and Firebase (HTTPS)</li>
            <li>encryption while it's stored</li>
            <li>restricted access, so only the operator of MigraPlan can open the account list</li>
          </ul>
          <p>
            Firebase also logs technical details, such as IP addresses and browser type, to run the site and prevent
            abuse. Its sign-in service keeps IP addresses for a few weeks. See{" "}
            <a className="link" href="https://firebase.google.com/support/privacy">
              Firebase's privacy information
            </a>
            .
          </p>
        </Section>

        <Section title="How long we keep it, and how to delete it">
          <p>
            We keep Google user data and other account information for as long as you have a MigraPlan account. To have
            your account and all of this data deleted, email{" "}
            <a className="link" href={`mailto:${CONTACT}`}>
              {CONTACT}
            </a>{" "}
            from the address on your account. Once we delete an account, Firebase removes its data from live and backup
            systems within 180 days.
          </p>
          <p>
            {ACCOUNTS_ENABLED && "You can change your name on your account page. "}
            Email the same address to get a copy of your information or correct it.
          </p>
          <p>
            You can also disconnect MigraPlan at any time from your{" "}
            <a className="link" href="https://myaccount.google.com/connections">
              Google Account's connections page
            </a>
            . That removes MigraPlan's access to your Google Account, but doesn't delete your MigraPlan account.
          </p>
        </Section>

        <Section title="Browser storage">
          <p>
            MigraPlan uses your browser's storage to remember your planner answers and keep you signed in. It doesn't use
            advertising or analytics cookies. Google may set its own cookies when you sign in with Google.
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
