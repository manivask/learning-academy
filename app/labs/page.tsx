import type { Metadata } from 'next';
import { LabCard } from '@/components/LabCard';
import { DATABASE_LABS } from '@/lib/lab-registry';
import { getAllLabAvailabilities } from '@/lib/labs';

export const metadata: Metadata = {
  title: 'Database Labs',
  description:
    'Explore read-only Oracle, PostgreSQL, and MongoDB practice consoles using sample data.',
};

export const dynamic = 'force-dynamic';

export default async function LabsIndexPage() {
  const availability = await getAllLabAvailabilities();

  return (
    <div>
      <section className="bg-navy-950 py-14 text-white">
        <div className="container-page">
          <span className="inline-flex rounded-full bg-sprout-500/20 px-3 py-1 text-xs font-semibold text-sprout-300">
            Hands-on database practice
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-white sm:text-5xl">
            Database Labs
          </h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Practice SQL and document database skills in read-only studios with sample data.
            Availability is shown for each lab.
          </p>
        </div>
      </section>
      <section className="py-12 lg:py-16">
        <div className="container-page grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {DATABASE_LABS.map((lab) => (
            <LabCard
              key={lab.slug}
              lab={lab}
              availability={availability[lab.slug] ?? { status: 'unavailable' }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
