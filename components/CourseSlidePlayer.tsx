'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Pause, Play } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export interface CourseSlide {
  kicker: string;
  title: string;
  bullets: string[];
  note: string;
}

export function CourseSlidePlayer({
  slug,
  slides,
}: {
  slug: string;
  slides: CourseSlide[];
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || slides.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [playing, slides.length]);

  if (!slides.length) return null;
  const slide = slides[index];
  const isCover = index === 0 || index === slides.length - 1;

  return (
    <div className="card-surface overflow-hidden">
      <div className="flex items-center justify-between bg-slate-50 px-6 py-4 border-b border-slate-200">
        <h2 className="font-heading text-lg font-bold text-navy-900">Course Slides</h2>
        <a
          href={`/slides/${slug}.pptx`}
          download
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
        >
          <Download className="h-4 w-4" /> Download PPTX
        </a>
      </div>
      <div className={isCover ? 'bg-navy-950 px-8 py-10 text-white' : 'bg-white px-8 py-10'}>
        <div className="flex items-start gap-4">
          <BrandLogo size={56} className="shrink-0" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-500">
              {slide.kicker}
            </p>
            <h3
              className={`mt-1 font-heading text-2xl font-extrabold ${isCover ? 'text-white' : 'text-navy-900'}`}
            >
              {slide.title}
            </h3>
          </div>
        </div>
        <ul className="mt-6 space-y-2.5">
          {slide.bullets.map((b) => (
            <li key={b} className={`text-sm ${isCover ? 'text-slate-200' : 'text-slate-700'}`}>
              🌱&nbsp; {b}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3">
        <button
          onClick={() => setIndex((index - 1 + slides.length) % slides.length)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:underline"
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">
            {index + 1} / {slides.length}
          </span>
          <button
            onClick={() => setPlaying(!playing)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:underline"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
        <button
          onClick={() => setIndex((index + 1) % slides.length)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:underline"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="h-1.5 bg-slate-100">
        <div
          className="h-full bg-teal-500 transition-all duration-500"
          style={{ width: `${((index + 1) / slides.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
