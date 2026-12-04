import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Database, ShieldCheck } from 'lucide-react';
import { notFound } from 'next/navigation';
import { LabStatusBadge } from '@/components/LabStatusBadge';
import { findDatabaseLab, LABS_INDEX_LINK } from '@/lib/lab-registry';
import { getLabAvailability } from '@/lib/labs';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const lab = findDatabaseLab(params.slug);
  if (!lab) return {};

  return {
    title: lab.name,
    description: `${lab.tagline} Practice with read-only sample data.`,
  };
}

export default async function LabDetailPage({ params }: { params: { slug: string } }) {
  const lab = findDatabaseLab(params.slug);
  if (!lab) notFound();

  const availability = await getLabAvailability(lab);

  return (
    <div>
      <section className="bg-navy-950 py-14 text-white">
        <div className="container-page">
          <Link href={LABS_INDEX_LINK.href} className="inline-flex items-center gap-2 text-sm text-sprout-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to Database Labs
          </Link>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 ${lab.accentClass}`}>
              <Database aria-hidden="true" className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-heading text-3xl font-extrabold text-white sm:text-5xl">{lab.name}</h1>
              <p className="mt-2 text-slate-300">{lab.tagline}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <LabStatusBadge availability={availability} />
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white">Read-only</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white">Sample data</span>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <div>
              <h2 className="font-heading text-2xl font-bold text-navy-900">What you can practice</h2>
              <p className="mt-3 leading-relaxed text-slate-600">{lab.tagline}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {lab.skills.map((skill) => (
                  <li key={skill} className="rounded-full bg-sprout-50 px-3 py-1.5 text-sm font-medium text-sprout-800">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold text-navy-900">Console features</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {lab.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-sprout-600" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h2 className="font-heading text-lg font-bold text-navy-900">Sample data</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{lab.sampleData}</p>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="card-surface p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-sprout-600" />
                <h2 className="font-heading text-lg font-bold text-navy-900">Safe practice</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                This studio is a read-only practice environment and uses sample data. Your academy
                login does not create a studio account or save per-learner history.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <LabStatusBadge availability={availability} />
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {availability.status === 'available'
                  ? 'Sign in to continue to the practice console.'
                  : availability.status === 'coming-soon'
                    ? 'This console is not enabled yet.'
                    : 'This console cannot be reached right now. Please try again later.'}
              </p>
              <Link href={`/labs/${lab.slug}/launch`} className="btn-primary mt-5 w-full justify-center">
                Launch Console <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
