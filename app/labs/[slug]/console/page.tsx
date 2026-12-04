import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound, redirect } from 'next/navigation';
import { LabConsoleFrame } from '@/components/LabConsoleFrame';
import { getAuthSession } from '@/lib/auth';
import { findDatabaseLab, LABS_INDEX_LINK } from '@/lib/lab-registry';
import { getLabLoginPath } from '@/lib/lab-navigation';
import { getLabAvailability } from '@/lib/labs';

export const metadata: Metadata = {
  title: 'Database Lab Console',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function LabConsolePage({ params }: { params: { slug: string } }) {
  const lab = findDatabaseLab(params.slug);
  if (!lab) notFound();

  const session = await getAuthSession();
  if (!session?.user) redirect(getLabLoginPath(lab, 'console'));

  const availability = await getLabAvailability(lab);
  if (availability.status !== 'available') {
    return (
      <div className="container-page flex min-h-screen items-center justify-center py-12">
        <section className="max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-slate-600">
            {availability.status === 'coming-soon' ? 'Coming Soon' : 'Temporarily Unavailable'}
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-navy-900">{lab.name}</h1>
          <p className="mt-3 text-sm text-slate-600">
            {availability.status === 'coming-soon'
              ? 'This lab is not enabled yet.'
              : 'The practice console cannot be reached right now. Please try again later.'}
          </p>
          <Link href={LABS_INDEX_LINK.href} className="btn-secondary mt-6">
            <ArrowLeft className="h-4 w-4" /> Back to Labs
          </Link>
        </section>
      </div>
    );
  }

  return (
    <LabConsoleFrame slug={lab.slug} title={lab.name} backHref={LABS_INDEX_LINK.href} />
  );
}
