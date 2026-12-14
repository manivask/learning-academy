import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Offering } from '@/lib/offerings';

const STATUS_STYLES: Record<Offering['status'], string> = {
  Live: 'bg-sprout-50 text-sprout-700',
  'In development': 'bg-amber-50 text-amber-700',
  Planned: 'bg-slate-100 text-slate-600',
  'Private / local': 'bg-navy-50 text-navy-800',
};

export function OfferingsPage({
  eyebrow,
  title,
  intro,
  items,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  items: Offering[];
}) {
  return (
    <div>
      <section className="bg-navy-950 py-14 text-white lg:py-20">
        <div className="container-page">
          <span className="inline-flex rounded-full bg-sprout-500/20 px-3 py-1 text-xs font-semibold text-sprout-300">
            {eyebrow}
          </span>
          <h1 className="mt-4 font-heading text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-slate-300">{intro}</p>
          <p className="mt-3 text-sm text-sprout-300">
            Honest status on every item — Live means you can use it today.
          </p>
        </div>
      </section>
      <section className="py-14 lg:py-20">
        <div className="container-page grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.name} className="card-surface flex flex-col p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-sprout-700">
                  {item.category}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[item.status]}`}
                >
                  {item.status}
                </span>
              </div>
              <h2 className="mt-3 font-heading text-xl font-bold text-navy-900">{item.name}</h2>
              <p className="mt-1 text-sm font-medium text-teal-700">{item.tagline}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
              {item.href ? (
                <Link
                  href={item.href}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sprout-700 hover:underline"
                >
                  Open it <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/contact"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sprout-700 hover:underline"
                >
                  Ask about this <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
