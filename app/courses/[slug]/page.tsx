import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  PlayCircle,
  Terminal,
  MessageSquarePlus,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';
import { EnrollButton } from '@/components/EnrollButton';
import { CourseSlidePlayer, type CourseSlide } from '@/components/CourseSlidePlayer';
import courseSlides from '@/lib/course-slides.json';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const course = await prisma.course.findUnique({
    where: { slug: params.slug },
    select: { title: true, subtitle: true },
  });
  return {
    title: course ? course.title : 'Course Details',
    description: course?.subtitle ?? 'Explore hands-on GenAI Sprout Learning Academy courses.',
  };
}

interface CurriculumModule {
  title: string;
  duration: string;
  lessons: Array<{
    title: string;
    duration: string;
    type: string;
  }>;
}

export default async function CourseDetailPage({ params }: { params: { slug: string } }) {
  const course = await prisma.course.findUnique({
    where: { slug: params.slug },
  });

  if (!course) {
    notFound();
  }

  const session = await getAuthSession();
  let isEnrolled = false;
  if (session?.user?.id) {
    const existing = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId: course.id,
        },
      },
    });
    isEnrolled = Boolean(existing);
  }

  const outcomes = Array.isArray(course.outcomes)
    ? course.outcomes.filter((outcome): outcome is string => typeof outcome === 'string')
    : [];
  const curriculum = Array.isArray(course.curriculum)
    ? (course.curriculum as unknown as CurriculumModule[])
    : [];

  return (
    <div>
      {/* Top Banner */}
      <section className="bg-navy-950 py-12 text-white lg:py-16">
        <div className="container-page">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sprout-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All GenAI Sprout Courses
          </Link>

          <div className="mt-6 grid items-start gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-sprout-500/20 px-3 py-1 text-xs font-semibold text-sprout-300">
                  {course.category}
                </span>
                <span className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-slate-200">
                  {course.level}
                </span>
                {course.linkedApp && (
                  <Link
                    href="/apps"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-300 hover:bg-white/20"
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    Paired Live App: {course.linkedApp}
                  </Link>
                )}
              </div>

              <h1 className="font-heading text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                {course.title}
              </h1>
              <p className="text-lg text-slate-300">{course.subtitle}</p>
              <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sprout-300" />
                  <span>{outcomes[0] ?? 'Explore the course learning outcomes below'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-sprout-300" />
                  {course.duration}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-sprout-300" />
                  {course.lessons} Lessons
                </span>
              </div>
            </div>

            {/* Enroll Sidebar Card */}
            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-white text-slate-900 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={course.image}
                  alt={course.title}
                  className="h-48 w-full object-cover"
                />
                <div className="space-y-5 p-6">
                  <EnrollButton
                    courseId={course.id}
                    slug={course.slug}
                    initialEnrolled={isEnrolled}
                  />

                  <div className="border-t border-slate-100 pt-4 text-xs text-slate-600 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span>Instructor</span>
                      <strong className="text-navy-900">{course.instructor}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Level</span>
                      <strong className="text-navy-900">{course.level}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Live Server App</span>
                      <strong className="text-sprout-700">
                        {course.linkedApp ?? 'GenAI Sprout Lab'}
                      </strong>
                    </div>
                  </div>

                  <Link
                    href="/contact"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                  >
                    <MessageSquarePlus className="h-4 w-4 text-sprout-600" />
                    Ask a question about this course
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 lg:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-heading text-2xl font-bold text-navy-900">
                What You Will Learn
              </h2>
              <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                {outcomes.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sprout-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <CourseSlidePlayer
              slug={course.slug}
              slides={
                ((courseSlides as Record<string, CourseSlide[]>)[course.slug] ??
                  []) as CourseSlide[]
              }
            />

            <div className="space-y-4">
              <h2 className="font-heading text-2xl font-bold text-navy-900">Course Curriculum</h2>
              <div className="space-y-4">
                {curriculum.map((mod) => (
                  <div key={mod.title} className="card-surface overflow-hidden">
                    <div className="flex items-center justify-between bg-slate-50 px-6 py-4 border-b border-slate-200">
                      <h3 className="font-heading text-base font-bold text-navy-900">
                        {mod.title}
                      </h3>
                      <span className="text-xs font-semibold text-sprout-700">{mod.duration}</span>
                    </div>
                    <ul className="divide-y divide-slate-100">
                      {mod.lessons.map((lesson) => (
                        <li
                          key={lesson.title}
                          className="flex items-center justify-between gap-4 px-6 py-3.5 text-sm"
                        >
                          <div className="flex items-center gap-3">
                            <PlayCircle className="h-4 w-4 shrink-0 text-sprout-600" />
                            <span className="font-medium text-slate-800">{lesson.title}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-500 shrink-0">
                            <span className="rounded-full bg-navy-50 px-2.5 py-0.5 font-medium text-navy-800">
                              {lesson.type}
                            </span>
                            <span>{lesson.duration}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="card-surface p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-sprout-400">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sprout-700">
                    Instructor Team
                  </p>
                  <h3 className="font-heading text-lg font-bold text-navy-900">
                    {course.instructor}
                  </h3>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">
                Engineering and teaching team at GenAI Sprout Learning Academy running 20+
                self-hosted educational and AI applications on Ubuntu Docker. Contact us anytime at{' '}
                <span className="font-semibold text-navy-900">hello@genaisprout.com</span>.
              </p>
              <Link href="/about" className="text-xs font-semibold text-sprout-700 hover:underline">
                Read the GenAI Sprout Story →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
