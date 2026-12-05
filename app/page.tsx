import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Halal Invest Ed — Learn to invest the halal way',
  description:
    'A free Islamic finance curriculum for young people aged 12 and up. Five lessons, interactive quizzes, and a halal stock screening simulator.',
};

const FEATURES = [
  {
    title: '5 Lessons',
    description:
      'Step-by-step lessons covering wealth, business ownership, markets, halal screening, and building a portfolio — written for ages 12 and up.',
  },
  {
    title: 'Halal Screening Simulator',
    description:
      'Practice evaluating real-style companies against Islamic finance criteria. No real money, no pressure — just learning by doing.',
  },
  {
    title: 'Track Your Progress',
    description:
      'See how far you have come, revisit lessons, and compare your scores if you are part of a class.',
  },
];

const HOW_IT_WORKS = [
  {
    step: 1,
    title: 'Learn the principles',
    description: 'Work through 5 short lessons at your own pace. Each one builds on the last.',
  },
  {
    step: 2,
    title: 'Practice with the simulator',
    description:
      'Apply what you have learned by screening companies in our interactive halal simulator.',
  },
  {
    step: 3,
    title: 'Track your progress',
    description:
      'Check your stats, revisit quizzes, and see your improvement over time on your account page.',
  },
];

export default function HomePage() {
  return (
    <div className="learning-page flex flex-col">
      {/* Hero */}
      <section className="bg-linear-to-br from-learning-tint to-learning-page px-4 py-20 sm:py-28 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-learning-strong leading-tight tracking-tight">
            Learn to invest{' '}
            <span className="text-learning-accent">the halal way</span>
          </h1>
          <p className="mt-5 text-lg sm:text-xl text-learning-body max-w-xl mx-auto leading-relaxed">
            A free, beginner-friendly curriculum teaching Islamic finance principles — designed for
            young people aged 12 and up.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center rounded-full bg-learning-accent px-8 py-3.5 text-base font-semibold text-learning-page hover:bg-learning-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-learning-accent transition-colors shadow-sm"
            >
              Start Learning
            </Link>
            <Link
              href="/start-a-club"
              className="inline-flex items-center justify-center rounded-full border border-learning-accent px-8 py-3.5 text-base font-semibold text-learning-accent hover:bg-learning-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-learning-accent transition-colors"
            >
              Start a Club
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="px-4 py-16 sm:py-20 bg-learning-page" aria-labelledby="features-heading">
        <div className="max-w-5xl mx-auto">
          <h2
            id="features-heading"
            className="text-center text-2xl sm:text-3xl font-bold text-learning-strong mb-12"
          >
            Everything you need to get started
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-6 list-none m-0 p-0">
            {FEATURES.map((feature) => (
              <li
                key={feature.title}
                className="rounded-2xl border border-learning-border bg-learning-card p-6 hover:border-learning-accent transition-colors"
              >
                <h3 className="text-lg font-bold text-learning-strong mb-2">{feature.title}</h3>
                <p className="text-sm text-learning-body leading-relaxed">{feature.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section
        className="px-4 py-16 sm:py-20 bg-learning-card"
        aria-labelledby="how-it-works-heading"
      >
        <div className="max-w-3xl mx-auto">
          <h2
            id="how-it-works-heading"
            className="text-center text-2xl sm:text-3xl font-bold text-learning-strong mb-12"
          >
            How it works
          </h2>
          <ol className="space-y-8 list-none m-0 p-0">
            {HOW_IT_WORKS.map((item) => (
              <li key={item.step} className="flex gap-5 items-start">
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-full bg-learning-accent text-learning-page font-bold text-base flex items-center justify-center shadow-sm"
                  aria-hidden="true"
                >
                  {item.step}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-learning-strong mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-learning-body leading-relaxed">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center rounded-full bg-learning-accent px-8 py-3.5 text-base font-semibold text-learning-page hover:bg-learning-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-learning-accent transition-colors shadow-sm"
            >
              Get started — it&apos;s free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
