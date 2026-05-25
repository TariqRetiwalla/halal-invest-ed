import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use — Halal Invest Ed',
  description: 'Terms governing use of the Halal Invest Ed educational platform.',
};

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-bold text-[#e8eeff] mb-2">Terms of Use</h1>
      <p className="text-sm text-[#4a6a9a] mb-10">Last updated: April 2025</p>

      <div className="space-y-10 text-sm text-[#8aabcc] leading-relaxed">

        <section>
          <p>
            By using Halal Invest Ed you agree to these terms. If you do not agree, please do not
            use the platform.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Educational use only</h2>
          <p>
            Halal Invest Ed is an educational platform for learning about Islamic finance
            principles. Nothing on this site constitutes financial advice, investment advice, or
            certified Shariah guidance. All content is for learning purposes only. Always consult a
            qualified Islamic finance scholar for certified Shariah advice.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">No real money</h2>
          <p>
            The simulator uses fictional companies and simulated prices. No real money is involved
            at any point. Do not make real investment decisions based on simulator results or
            lessons on this platform.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Your account</h2>
          <ul className="space-y-2 list-none m-0 p-0">
            {[
              'Create only one account per person.',
              'Keep your password secure and do not share it.',
              'You are responsible for all activity under your account.',
              'If you are under 13, please ensure a parent or guardian is aware you have signed up.',
            ].map((item) => (
              <li key={item} className="flex gap-3 items-start">
                <span className="text-[#c9a84c] mt-0.5 flex-shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Acceptable use</h2>
          <p className="mb-3">Do not use the platform to:</p>
          <ul className="space-y-2 list-none m-0 p-0">
            {[
              'Share your account credentials with others',
              'Attempt to access, alter, or delete another user\'s data',
              'Interfere with the platform\'s normal operation',
              'Use automated tools to interact with the platform',
            ].map((item) => (
              <li key={item} className="flex gap-3 items-start">
                <span className="text-[#c9a84c] mt-0.5 flex-shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Intellectual property</h2>
          <p>
            All content on Halal Invest Ed — lessons, quiz questions, company data, and design —
            is owned by Halal Invest Ed. It may not be copied, reproduced, or redistributed
            without written permission.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Limitation of liability</h2>
          <p>
            Halal Invest Ed is provided &ldquo;as is&rdquo; without warranties of any kind. We are
            not liable for decisions made based on content encountered on this platform, for any
            downtime or data loss, or for any indirect or consequential damages arising from use of
            the platform.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Changes to these terms</h2>
          <p>
            We may update these terms from time to time. Continued use of the platform after
            changes are posted constitutes acceptance of the updated terms.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#e8eeff] mb-3">Contact</h2>
          <p>
            Questions? Email us at{' '}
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
