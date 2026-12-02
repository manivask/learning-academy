'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Container,
  Search,
  Server,
} from 'lucide-react';
import { COURSE_CATEGORIES, LIVE_APPS } from '@/lib/data';

export function LiveAppsGrid() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LIVE_APPS.filter((app) => {
      if (category !== 'All' && app.category !== category) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.tagline.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter apps by name, Docker stack, Thirukkural, DataProfiler..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          All {LIVE_APPS.length} Core Lab Apps Online
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', ...COURSE_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
              category === cat
                ? 'bg-navy-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-navy-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((app) => (
          <article
            key={app.id}
            className="card-surface flex flex-col justify-between p-6 hover:-translate-y-1 hover:shadow-soft"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {app.status}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700">
                  <Container className="h-3 w-3 text-teal-600" />
                  :{app.port}
                </span>
              </div>

              <h3 className="mt-4 font-heading text-xl font-bold text-navy-900">{app.name}</h3>
              <p className="mt-1 text-xs font-semibold text-teal-700">{app.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{app.description}</p>

              <ul className="mt-4 space-y-1.5">
                {app.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4 space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {app.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-navy-800"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <Server className="h-3.5 w-3.5 text-slate-400" />
                  {app.container}
                </span>
                <Link
                  href={`/courses/${app.courseSlug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-navy-900"
                >
                  Open Paired Course
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
          <Activity className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 font-heading text-base font-bold text-navy-900">
            No live apps match your filter
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
            }}
            className="btn-secondary mt-3"
          >
            Show All Apps
          </button>
        </div>
      )}
    </div>
  );
}
