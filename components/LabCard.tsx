import Link from 'next/link';
import { ArrowRight, Database } from 'lucide-react';
import type { DatabaseLab } from '@/lib/lab-registry';
import type { LabAvailability } from '@/lib/labs';
import { LabStatusBadge } from '@/components/LabStatusBadge';

export function LabCard({
  lab,
  availability,
}: {
  lab: DatabaseLab;
  availability: LabAvailability;
}) {
  return (
    <article className="card-surface flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${lab.accentClass}`}>
          <Database aria-hidden="true" className="h-6 w-6" />
        </div>
        <LabStatusBadge availability={availability} />
      </div>
      <h2 className="mt-5 font-heading text-xl font-bold text-navy-900">{lab.name}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{lab.tagline}</p>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Skills practiced
      </p>
      <p className="mt-1 text-sm text-slate-700">{lab.skills.join(' · ')}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          Read-only
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          Sample data
        </span>
      </div>
      <Link
        href={`/labs/${lab.slug}`}
        className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-sprout-700 hover:text-sprout-800"
      >
        Explore lab <ArrowRight className="h-4 w-4" />
      </Link>
    </article>
  );
}
