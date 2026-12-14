'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, MailX } from 'lucide-react';

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [state, setState] = useState<'confirm' | 'done' | 'resubscribed' | 'error'>(
    token ? 'confirm' : 'error'
  );
  const [loading, setLoading] = useState(false);

  async function post(path: string) {
    setLoading(true);
    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleUnsubscribe() {
    setState((await post('/api/newsletter/unsubscribe')) ? 'done' : 'error');
  }

  async function handleResubscribe() {
    setState((await post('/api/newsletter/resubscribe')) ? 'resubscribed' : 'error');
  }

  return (
    <div className="container-page py-14 lg:py-20">
      <div className="mx-auto max-w-md space-y-6">
        <div className="card-surface p-6 text-center sm:p-8">
          {state === 'confirm' && (
            <div className="space-y-4">
              <MailX className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
              <h1 className="font-heading text-2xl font-extrabold text-navy-900">
                Unsubscribe from GenAI Sprout Daily?
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                You will stop receiving the daily newsletter right away. Account emails, like
                verification and replies to your requests, are not affected.
              </p>
              <button
                type="button"
                onClick={handleUnsubscribe}
                disabled={loading}
                className="btn-primary w-full justify-center py-3"
              >
                {loading ? 'Unsubscribing...' : 'Yes, unsubscribe me'}
              </button>
              <Link href="/" className="block text-sm font-semibold text-teal-700 hover:underline">
                No, keep my subscription
              </Link>
            </div>
          )}

          {state === 'done' && (
            <div className="space-y-4">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
              <h1 className="font-heading text-2xl font-extrabold text-navy-900">
                You&apos;re unsubscribed
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                You won&apos;t receive GenAI Sprout Daily anymore. Changed your mind?
              </p>
              <button
                type="button"
                onClick={handleResubscribe}
                disabled={loading}
                className="btn-primary w-full justify-center py-3"
              >
                {loading ? 'Resubscribing...' : 'Resubscribe'}
              </button>
              <Link href="/" className="block text-sm font-semibold text-teal-700 hover:underline">
                Back to GenAI Sprout
              </Link>
            </div>
          )}

          {state === 'resubscribed' && (
            <div className="space-y-4">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
              <h1 className="font-heading text-2xl font-extrabold text-navy-900">
                Welcome back!
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                You&apos;re subscribed to GenAI Sprout Daily again — top 5 AI stories at
                10:00 a.m. your time.
              </p>
              <Link href="/" className="btn-primary w-full justify-center py-3">
                Back to GenAI Sprout
              </Link>
            </div>
          )}

          {state === 'error' && (
            <div className="space-y-4">
              <MailX className="mx-auto h-10 w-10 text-rose-500" aria-hidden="true" />
              <h1 className="font-heading text-2xl font-extrabold text-navy-900">
                This link isn&apos;t valid
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                Please use the unsubscribe link from a GenAI Sprout Daily email, or manage your
                subscription from your profile after logging in.
              </p>
              <Link href="/login" className="btn-primary w-full justify-center py-3">
                Log in
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NewsletterUnsubscribePage() {
  return (
    <Suspense>
      <UnsubscribeContent />
    </Suspense>
  );
}
