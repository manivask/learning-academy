'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Missing verification token.');
      return;
    }

    fetch('/api/auth/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setStatus('error');
          setMessage(data.error || 'Verification failed.');
        } else {
          setStatus('success');
          setMessage(
            data.message ||
              `From GenAI Sprout Learning Academy: email (${data.email}) verified successfully.`
          );
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('Network error during verification.');
      });
  }, [token]);

  return (
    <div className="container-page py-20">
      <div className="mx-auto max-w-md card-surface p-8 text-center space-y-4">
        {status === 'loading' && <Loader2 className="mx-auto h-10 w-10 animate-spin text-teal-600" />}
        {status === 'success' && <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />}
        {status === 'error' && <AlertCircle className="mx-auto h-12 w-12 text-rose-500" />}

        <h1 className="font-heading text-2xl font-bold text-navy-900">Email Verification</h1>
        <p className="text-sm text-slate-600">{message}</p>

        <div className="pt-2 flex justify-center gap-3">
          <Link href="/dashboard" className="btn-primary">
            Go to Dashboard
          </Link>
          <Link href="/login" className="btn-secondary">
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-center text-sm text-slate-500">Checking token...</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
