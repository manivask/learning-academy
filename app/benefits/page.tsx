import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, Database, Layers } from 'lucide-react';

export const metadata = {
  title: 'Learning Benefits',
  description:
    'Explore how guided course paths, live applications, and clear learning outcomes support practical learning at GenAI Sprout.',
};

const BENEFITS = [
  {
    icon: Layers,
    title: 'Time Saving',
    description:
      'Guided modules and live examples mean less time piecing together a learning setup. Actual time saved varies.',
  },
  {
    icon: Database,
    title: 'Cost Saving',
    description:
      'Explore self-hosted apps before choosing separate lab tools. Cost impact depends on your hardware and providers.',
  },
  {
    icon: CheckCircle2,
    title: 'Token Saving',
    description:
      'Reusable prompts and structured outputs can help avoid repeated prompting. Token use varies by model and task.',
  },
];

export default function BenefitsPage() {
  return (
    <div>
      <section className="bg-navy-950 py-14 text-white lg:py-18">
        <div className="container-page text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sprout-500/20 px-3.5 py-1 text-xs font-semibold text-sprout-300">
            <BookOpen className="h-3.5 w-3.5" />
            Learning Benefits
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-white sm:text-5xl">
            Spend less time setting up and more time learning
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-300">
            Guided courses connect concepts to working applications, so you can focus on
            understanding and practice instead of piecing together disconnected examples.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="container-page">
          <div className="grid gap-6 md:grid-cols-3">
            {BENEFITS.map((benefit) => (
              <article key={benefit.title} className="card-surface p-7">
                <benefit.icon className="h-7 w-7 text-sprout-600" />
                <h2 className="mt-4 font-heading text-xl font-bold text-navy-900">
                  {benefit.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Link href="/courses" className="btn-primary">
              Explore courses
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/apps" className="btn-secondary">
              Browse the live lab
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
