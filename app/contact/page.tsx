import Link from 'next/link';
import { Bot, Clock, Mail, ShieldCheck, Ticket } from 'lucide-react';
import { getAuthSession } from '@/lib/auth';
import { RequestForm } from '@/components/RequestForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact & Ask a Question',
  description:
    'Submit a course question, technical help ticket, admission inquiry, or app feedback to GenAI Sprout Learning Academy (support@genaisprout.com).',
};

export default async function ContactPage() {
  const session = await getAuthSession();

  return (
    <div>
      <section className="bg-navy-950 py-14 text-white">
        <div className="container-page">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sprout-500/20 px-3 py-1 text-xs font-semibold text-sprout-300">
            <Ticket className="h-3.5 w-3.5" />
            GenAI Sprout Student, Parent & Builder Support
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-white sm:text-5xl">
            Contact GenAI Sprout Learning Academy
          </h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Every request is saved with a unique ticket ID (e.g.,{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-sprout-300">REQ-1001</code>),
            watched every 2 minutes by our Muse AI Agent, and reviewed by Team GenAI Sprout (
            <span className="text-sprout-300 font-semibold">support@genaisprout.com</span>).
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <RequestForm
              defaultName={session?.user?.name ?? ''}
              defaultEmail={session?.user?.email ?? ''}
            />
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="card-surface p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sprout-50 text-sprout-700">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-navy-900">
                    2-Minute AI Agent Watcher
                  </h2>
                  <p className="text-xs text-slate-500">From GenAI Sprout Learning Academy</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">
                Our Muse Agent continuously scans new tickets every 2 minutes to deliver polite,
                course-specific guidance—and Team GenAI Sprout reviews every thread directly.
              </p>
            </div>

            <div className="card-surface p-6 space-y-3">
              <h3 className="font-heading text-base font-bold text-navy-900">
                Direct Support Channels
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sprout-600" />
                  <span>General inquiries: hello@genaisprout.com</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sprout-600" />
                  <span>Learner & parent support: support@genaisprout.com</span>
                </li>
                <li className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                  <span>2-minute AI triage + human instructor follow-up</span>
                </li>
              </ul>

              {session?.user ? (
                <Link href="/dashboard" className="btn-secondary mt-3 w-full justify-center">
                  View My Requests in Dashboard
                </Link>
              ) : (
                <Link href="/login" className="btn-secondary mt-3 w-full justify-center">
                  Log In to Track Your Threads
                </Link>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
