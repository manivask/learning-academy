import Link from 'next/link';
import { Clock, BookOpen, CheckCircle2, ArrowRight, Terminal } from 'lucide-react';

export interface CourseCardData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  duration: string;
  image: string;
  lessons: number;
  outcomes: unknown;
  linkedApp?: string | null;
}

const LEVEL_BADGES: Record<string, string> = {
  Beginner: 'bg-sprout-50 text-sprout-700 border-sprout-200',
  Intermediate: 'bg-teal-50 text-teal-700 border-teal-200',
  Advanced: 'bg-navy-50 text-navy-800 border-navy-200',
};

export function CourseCard({ course }: { course: CourseCardData }) {
  const levelClass = LEVEL_BADGES[course.level] ?? 'bg-slate-100 text-slate-700 border-slate-200';
  const featuredOutcome = Array.isArray(course.outcomes)
    ? course.outcomes.find((outcome): outcome is string => typeof outcome === 'string')
    : undefined;

  return (
    <article className="card-surface group flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-soft">
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={course.image}
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />
        <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy-900 shadow-sm backdrop-blur-sm">
          {course.category}
        </span>
        {course.linkedApp && (
          <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-navy-900/90 px-2.5 py-1 text-[11px] font-medium text-teal-300 backdrop-blur-sm">
            <Terminal className="h-3 w-3" />
            App: {course.linkedApp}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${levelClass}`}>
            {course.level}
          </span>
          {featuredOutcome && (
            <span className="inline-flex max-w-[65%] items-start gap-1 text-[11px] font-medium leading-snug text-sprout-700">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-2">{featuredOutcome}</span>
            </span>
          )}
        </div>

        <h3 className="mt-3 font-heading text-lg font-bold leading-snug text-navy-900 group-hover:text-sprout-700 transition-colors">
          <Link href={`/courses/${course.slug}`}>{course.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {course.subtitle}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-sprout-600" />
              {course.duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-sprout-600" />
              {course.lessons} lessons
            </span>
          </div>

          <Link
            href={`/courses/${course.slug}`}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-50 px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
          >
            View Curriculum
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
