import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy — Halal Invest Ed',
  description: 'How Halal Invest Ed collects, uses, and protects your personal data.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-bold text-[#e8eeff] mb-2">Privacy Policy</h1>
      <p className="text-sm text-[#4a6a9a] mb-10">Last updated: April 2025</p>

      <div className="space-y-10 text-sm text-[#8aabcc] leading-relaxed">

        <section>
          <p>
            Halal Invest Ed is a free educational platform. This policy explains what personal data
            we collect, how we use it, and your rights.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">What we collect</h2>
          <p className="mb-3">When you create an account, we collect:</p>
          <ul className="space-y-2 list-none m-0 p-0">
            {[
              ['Username', 'Displayed in the app and on your class leaderboard if you join a class.'],
              ['Email address', 'Used to log in and for account communications.'],
              ['Age range', 'We collect a broad age range (Under 13, 13–17, or 18+) rather than your date of birth, to minimise the data we hold.'],
              ['Lesson progress and quiz scores', 'Saved so you can resume where you left off and track your improvement.'],
              ['Simulator session data', 'Your screening decisions and portfolio results, used to calculate class leaderboard rankings.'],
            ].map(([label, body]) => (
              <li key={label} className="flex gap-3 items-start">
                <span className="text-[#c9a84c] mt-0.5 flex-shrink-0">•</span>
                <span>
                  <span className="font-semibold text-[#e8eeff]">{label}</span> — {body}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4">
            We do not collect your date of birth, location, phone number, or any payment
            information. No real money is ever involved.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">How we use it</h2>
          <p className="mb-3">
            We use your data solely to provide the service:
          </p>
          <ul className="space-y-2 list-none m-0 p-0">
            {[
              'Saving your progress across sessions',
              'Showing quiz scores and lesson progress in your Account page',
              'Class leaderboards, if you join a class',
              'Teacher engagement views — lessons completed and quiz scores per student, visible only to the teacher of your class',
            ].map((item) => (
              <li key={item} className="flex gap-3 items-start">
                <span className="text-[#c9a84c] mt-0.5 flex-shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4">
            We do not sell your data, use it for advertising, or share it with any third parties.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Cookies</h2>
          <p>
            We use a single session cookie — a signed token stored in your browser — to keep you
            logged in. No third-party tracking or advertising cookies are used.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">If you are under 13</h2>
          <p>
            We encourage users under 13 to have a parent or guardian review this policy before
            signing up. We collect only the minimum data needed for the service to work and do not
            use it for any commercial purpose.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Data deletion</h2>
          <p>
            To delete your account and all associated data, email us at{' '}
            <a
              href="mailto:hello@halalinvested.com"
              className="text-[#c9a84c] underline underline-offset-2 hover:text-[#f0d98a] transition-colors"
            >
              hello@halalinvested.com
            </a>
            . We will respond within 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Changes to this policy</h2>
          <p>
            We may update this policy from time to time. Material changes will be communicated by
            updating the date at the top of this page.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Contact</h2>
          <p>
            Questions about this policy? Email{' '}
            <a
              href="mailto:hello@halalinvested.com"
              className="text-[#c9a84c] underline underline-offset-2 hover:text-[#f0d98a] transition-colors"
            >
              hello@halalinvested.com
            </a>
            .
          </p>
        </section>

      </div>
    </div>
  );
}
