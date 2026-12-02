import Link from 'next/link';
import { Check, Sparkles, ShieldCheck } from 'lucide-react';
import { PRICING_COMPARISON, PRICING_PLANS } from '@/lib/data';

export const metadata = {
  title: 'Pricing & Plans',
  description:
    'Transparent GenAI Sprout Learning Academy plans for solo learners, students, and families: Free Explorer, Pro Learner, and Family Plan.',
};

export default function PricingPage() {
  return (
    <div>
      <section className="bg-navy-950 py-14 text-white lg:py-18">
        <div className="container-page text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sprout-500/20 px-3.5 py-1 text-xs font-semibold text-sprout-300">
            <Sparkles className="h-3.5 w-3.5" />
            GenAI Sprout Transparent Plans
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-white sm:text-5xl">
            GenAI Sprout Pricing & Family Plans
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-300">
            Learn AI. Grow Like a Sprout. Start free with Explorer, upgrade to Pro Learner for full
            home-server labs, or bring the whole household on the Family Plan.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="container-page space-y-16">
          <div className="grid gap-6 lg:grid-cols-3">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col justify-between rounded-3xl p-7 transition-all ${
                  plan.highlighted
                    ? 'border-2 border-sprout-500 bg-navy-950 text-white shadow-2xl lg:-translate-y-2'
                    : 'border border-slate-200 bg-white text-slate-800 shadow-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      className={`font-heading text-xl font-bold ${
                        plan.highlighted ? 'text-white' : 'text-navy-900'
                      }`}
                    >
                      {plan.name}
                    </h2>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        plan.highlighted
                          ? 'bg-sprout-500/20 text-sprout-300'
                          : 'bg-sprout-50 text-sprout-700'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span
                      className={`font-heading text-4xl font-extrabold ${
                        plan.highlighted ? 'text-white' : 'text-navy-900'
                      }`}
                    >
                      {plan.price}
                    </span>
                    <span
                      className={`text-sm ${
                        plan.highlighted ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      / {plan.period}
                    </span>
                  </div>

                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      plan.highlighted ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {plan.description}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            plan.highlighted ? 'text-sprout-400' : 'text-sprout-600'
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Link
                    href={plan.href}
                    className={`inline-flex w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition ${
                      plan.highlighted
                        ? 'bg-sprout-500 text-white hover:bg-sprout-400'
                        : 'bg-navy-900 text-white hover:bg-navy-800'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="text-center">
              <h2 className="font-heading text-2xl font-bold text-navy-900 sm:text-3xl">
                Plan Feature Comparison
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Every tier includes trackable support tickets and 2-minute AI Agent triage.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-navy-900">
                  <tr>
                    <th className="px-6 py-4">Feature</th>
                    <th className="px-6 py-4">Free Explorer</th>
                    <th className="px-6 py-4 text-sprout-700">Pro Learner</th>
                    <th className="px-6 py-4">Family Plan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PRICING_COMPARISON.map((row) => (
                    <tr key={row.feature} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-medium text-navy-900">{row.feature}</td>
                      <td className="px-6 py-4 text-slate-600">{row.free}</td>
                      <td className="px-6 py-4 font-semibold text-sprout-700">{row.pro}</td>
                      <td className="px-6 py-4 text-slate-700">{row.family}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-sprout-200 bg-sprout-50/60 p-6 sm:flex-row">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 shrink-0 text-sprout-700" />
              <div>
                <h3 className="font-heading text-base font-bold text-navy-900">
                  Questions about Family Plan or School Admissions?
                </h3>
                <p className="text-sm text-slate-600">
                  Submit an Admission request or email hello@genaisprout.com for a tailored roadmap.
                </p>
              </div>
            </div>
            <Link href="/contact" className="btn-navy shrink-0">
              Ask Admission Question
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
