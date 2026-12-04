import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound, redirect } from 'next/navigation';
import { getAuthSession } from '@/lib/auth';
import { findDatabaseLab, LABS_INDEX_LINK } from '@/lib/lab-registry';
import { getLabLoginPath } from '@/lib/lab-navigation';
import { getLabAvailability } from '@/lib/labs';
import { LabStatusBadge } from '@/components/LabStatusBadge';

export const metadata: Metadata = {
  title: 'Lab availability',
  robots: { index: false, follow: false },
};

export default async function LaunchLabPage({ params }: { params: { slug: string } }) {
  const lab = findDatabaseLab(params.slug);
  if (!lab) notFound();

  const session = await getAuthSession();
  if (!session?.user) redirect(getLabLoginPath(lab, 'detail'));

  const availability = await getLabAvailability(lab);
  if (availability.status === 'available') redirect(`/labs/${lab.slug}/console`);

  return (
    <section className="container-page py-16">
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <LabStatusBadge availability={availability} />
        <h1 className="mt-4 font-heading text-3xl font-bold text-navy-900">
          {availability.status === 'coming-soon' ? 'Coming Soon' : 'Temporarily Unavailable'}
        </h1>
        <p className="mt-3 text-slate-600">
          {availability.status === 'coming-soon'
            ? `${lab.name} is not enabled yet.`
            : `${lab.name} cannot be reached right now. Please try again later.`}
        </p>
        <Link href={LABS_INDEX_LINK.href} className="btn-secondary mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to Database Labs
        </Link>
      </div>
    </section>
  );
}
