'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';

export function EnrollButton({
  courseId,
  slug,
  initialEnrolled,
}: {
  courseId: string;
  slug: string;
  initialEnrolled: boolean;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [enrolled, setEnrolled] = useState(initialEnrolled);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleEnroll() {
    if (!session?.user) {
      router.push(`/login?callbackUrl=/courses/${slug}`);
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (res.ok) {
        setEnrolled(true);
        setMessage('Enrolled! Added to your personal dashboard.');
        router.refresh();
      } else {
        setMessage(data.error || 'Unable to enroll right now.');
      }
    } catch {
      setMessage('Network error while enrolling.');
    } finally {
      setLoading(false);
    }
  }

  if (enrolled) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          You are enrolled in this course
        </div>
        <Link href="/dashboard" className="btn-navy w-full justify-center">
          Go to My Courses in Dashboard
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={handleEnroll}
        disabled={loading}
        className="btn-primary w-full justify-center py-3.5 text-base"
      >
        <Sparkles className="h-4 w-4" />
        {loading ? 'Enrolling...' : session?.user ? 'Enroll in Course (Free)' : 'Log In to Enroll'}
      </button>
      {message && <p className="text-center text-xs font-medium text-teal-700">{message}</p>}
    </div>
  );
}
