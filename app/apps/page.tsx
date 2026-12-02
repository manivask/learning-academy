import Link from 'next/link';
import { Server, Cpu, Database, MessageSquarePlus } from 'lucide-react';
import { LiveAppsGrid } from '@/components/LiveAppsGrid';

export const metadata = {
  title: 'Our Apps & Live Lab',
  description:
    'Explore all live self-hosted applications powering GenAI Sprout Learning Academy: Fitness Tracker, Solar Shorts Agent Studio, DataProfiler, Tamil Heritage, Thirukkural Search, and more.',
};

export default function AppsPage() {
  return (
    <div>
      <section className="bg-navy-950 py-14 text-white">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-sprout-500/20 px-3 py-1 text-xs font-semibold text-sprout-300">
                <span className="h-2 w-2 rounded-full bg-sprout-400 animate-pulse" />
                GenAI Sprout Live Lab • 16 Containers Running
              </span>
              <h1 className="font-heading text-3xl font-extrabold text-white sm:text-5xl">
                GenAI Sprout Apps & Live Lab
              </h1>
              <p className="text-slate-300">
                Every course at GenAI Sprout Learning Academy is grounded in real, production
                applications built and hosted on our Intel N95 Ubuntu Docker server.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5">
                <span className="flex items-center gap-1.5 font-semibold text-sprout-300">
                  <Cpu className="h-4 w-4" /> Intel N95 • 16GB RAM
                </span>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5">
                <span className="flex items-center gap-1.5 font-semibold text-teal-300">
                  <Database className="h-4 w-4" /> 4 Live Databases
                </span>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5">
                <span className="flex items-center gap-1.5 font-semibold text-sprout-300">
                  <Server className="h-4 w-4" /> Ubuntu + Docker
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-page space-y-12">
          <LiveAppsGrid />

          <div className="rounded-2xl border border-slate-200 bg-sprout-50/70 p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-navy-900">
                Have feedback or a feature request for any GenAI Sprout app?
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Send an App Feedback ticket to Team GenAI Sprout (support@genaisprout.com) and
                track its status.
              </p>
            </div>
            <Link href="/contact" className="btn-primary shrink-0">
              <MessageSquarePlus className="h-4 w-4" />
              Submit App Feedback
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
