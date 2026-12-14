import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  MessageSquare,
  PlayCircle,
  Users,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { PLATFORM_STATS, SERVER_SPECS } from '@/lib/data';
import { CourseCard } from '@/components/CourseCard';
import { FaqAccordion } from '@/components/FaqAccordion';
import { LabCard } from '@/components/LabCard';
import { DATABASE_LABS, LABS_INDEX_LINK } from '@/lib/lab-registry';
import { getAllLabAvailabilities } from '@/lib/labs';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [featuredCourses, approvedFaqs, labAvailability] = await Promise.all([
    prisma.course.findMany({
      where: { featured: true },
      orderBy: { title: 'asc' },
      take: 4,
    }),
    prisma.faq.findMany({
      where: { approved: true },
      orderBy: { createdAt: 'asc' },
      take: 6,
    }),
    getAllLabAvailabilities(),
  ]);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(22,163,74,0.24),transparent_48%)]" />
        <div className="container-page relative py-16 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-7 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-sprout-400/35 bg-sprout-500/15 px-4 py-1.5 text-xs font-semibold text-sprout-300">
                <span className="h-2 w-2 rounded-full bg-sprout-400 animate-pulse" />
                GenAI Sprout • Live Production Platform at genaisprout.com
              </div>

              <h1 className="font-heading text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Welcome to{' '}
                <span className="bg-gradient-to-r from-sprout-300 via-sprout-400 to-teal-300 bg-clip-text text-transparent">
                  GenAI Sprout Learning Academy
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                <strong className="text-sprout-300">Learn AI. Grow Like a Sprout.</strong>{' '}
                GenAI Sprout is a real, self-hosted engineering and cultural platform. Students and
                families learn directly through live apps we built—spanning{' '}
                <strong className="text-white">
                  Tamil Heritage, Thirukkural Search, AI Video Creation, PostgreSQL Databases,
                  Fitness, and Coding
                </strong>
                .
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Link href="/courses" className="btn-primary px-6 py-3.5 text-base">
                  Explore Courses
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/apps"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <PlayCircle className="h-5 w-5 text-sprout-300" />
                  Open Live Apps Lab
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-sprout-300 hover:text-white transition"
                >
                  <MessageSquare className="h-4 w-4" />
                  Ask a Question
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
                <div className="flex items-center gap-2.5 text-xs font-medium text-slate-300">
                  <Layers className="h-4 w-4 shrink-0 text-sprout-400" />
                  Guided course paths
                </div>
                <div className="flex items-center gap-2.5 text-xs font-medium text-slate-300">
                  <Database className="h-4 w-4 shrink-0 text-sprout-400" />
                  Practice with live applications
                </div>
                <div className="flex items-center gap-2.5 text-xs font-medium text-slate-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
                  Clear learning outcomes
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-navy-900/80 p-3 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80"
                  alt="Students collaborating on coding and AI projects at GenAI Sprout Learning Academy"
                  className="h-72 w-full rounded-2xl object-cover sm:h-80"
                />
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-navy-950/90 p-3.5 border border-white/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-sprout-400">
                      AI Inbox Watcher
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">Active Every 2 Min</p>
                    <p className="mt-0.5 text-xs text-slate-400">Team GenAI Sprout + Muse</p>
                  </div>
                  <div className="rounded-xl bg-navy-950/90 p-3.5 border border-white/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                      Home Server Node
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">Intel N95 • 16GB</p>
                    <p className="mt-0.5 text-xs text-slate-400">477GB NVMe • Ubuntu Docker</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="container-page py-8">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {PLATFORM_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
              >
                <p className="font-heading text-3xl font-extrabold text-navy-900 sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-sprout-700">{stat.label}</p>
                <p className="mt-0.5 text-xs text-slate-500">{stat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PILLARS: LEARNING / PRODUCTS / SERVICES / SOLUTIONS */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full bg-sprout-50 px-3 py-1 text-xs font-semibold text-sprout-700">
              How GenAI Sprout Is Growing
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold text-navy-900 sm:text-4xl">
              Learning First, Then Products, Services &amp; Solutions
            </h2>
            <p className="mt-3 text-slate-600">
              We started by proving learning services with real courses and live apps. The same
              apps are becoming products, the same playbooks are becoming services, and together
              they form solutions for families, builders, creators and communities.
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: '/courses', title: 'Learning Services', text: '8 courses with auto-playing slides, downloadable PPTX and paired live apps.' },
              { href: '/products', title: 'Products', text: 'Database Labs, Shorts Studio, GIF Studio, AI Scout, Harness Engine and more — running live.' },
              { href: '/services', title: 'Services', text: 'AI app building, home server setup, content automation and data solutions.' },
              { href: '/solutions', title: 'Solutions', text: 'Paths for students & families, engineers, creators, small teams and communities.' },
            ].map((pillar) => (
              <Link key={pillar.href} href={pillar.href} className="card-surface block p-6 transition hover:shadow-lg">
                <h3 className="font-heading text-xl font-bold text-navy-900">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sprout-700">
                  Explore <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sprout-50 px-3 py-1 text-xs font-semibold text-sprout-700">
                Hands-On Curriculum
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-navy-900 sm:text-4xl">
                Featured GenAI Sprout Courses
              </h2>
              <p className="mt-2 max-w-2xl text-slate-600">
                Every program pairs structured modules with live applications running on our server—so
                you never just watch slides.
              </p>
            </div>
            <Link href="/courses" className="btn-secondary shrink-0">
              Browse All 8 Courses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-navy-50/70 py-16 lg:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-sprout-700 shadow-sm">
              Built for Students, Parents & Self-Starters
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold text-navy-900 sm:text-4xl">
              How GenAI Sprout Learning Academy Works
            </h2>
            <p className="mt-3 text-slate-600">
              A tight feedback loop between real software, guided curriculum, and responsive support.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                icon: Layers,
                title: 'Pick a Track & Live App',
                desc: 'Choose from Tamil Heritage & Thirukkural, AI Video Creation, PostgreSQL Databases, Coding & Home Lab, or Smart Fitness.',
              },
              {
                step: '02',
                icon: Database,
                title: 'Build Inside Real Server Tools',
                desc: 'Experiment directly with Solar Shorts Agent Studio, Thirukkural Search, DataProfiler, and DB Dashboard backed by real databases.',
              },
              {
                step: '03',
                icon: Users,
                title: 'Ask Questions & Track Progress',
                desc: 'Submit a question, receive a ticket ID, and follow responses from your learner dashboard.',
              },
            ].map((item) => (
              <div key={item.step} className="card-surface p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-sprout-400">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <span className="font-heading text-2xl font-extrabold text-slate-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-xl font-bold text-navy-900">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR HOME SERVER STORY */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-slate-200 shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80"
                  alt="GenAI Sprout self-hosted Linux server infrastructure"
                  className="h-80 w-full object-cover sm:h-96"
                />
                <div className="bg-navy-950 p-5 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-sprout-300">
                      Laptop → GitHub → Ubuntu Home Server
                    </span>
                    <span className="rounded-full bg-sprout-500/20 px-2.5 py-0.5 font-semibold text-sprout-300">
                      16 Containers Operational
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sprout-50 px-3 py-1 text-xs font-semibold text-sprout-700">
                <Cpu className="h-3.5 w-3.5 text-sprout-600" />
                Our GenAI Sprout Home Server Story
              </span>
              <h2 className="font-heading text-3xl font-bold text-navy-900 sm:text-4xl">
                From a Single Laptop to a 24/7 Self-Hosted Learning Cloud
              </h2>
              <p className="leading-relaxed text-slate-600">
                GenAI Sprout Learning Academy began locally on a single laptop, moved to GitHub for
                version-controlled collaboration, and now runs continuously on a dedicated Ubuntu
                home server powered by{' '}
                <strong className="text-navy-900">
                  Intel N95, 16GB RAM, 477GB NVMe storage, and Docker
                </strong>
                .
              </p>
              <p className="leading-relaxed text-slate-600">
                Our AI engineering workflow combines the best tools in the industry:{' '}
                <strong className="text-navy-900">built with Claude</strong>,{' '}
                <strong className="text-navy-900">improved with Gemini</strong>, and{' '}
                <strong className="text-navy-900">deployed and maintained with Muse Agent</strong>.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {SERVER_SPECS.slice(0, 4).map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {spec.label}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-navy-900">{spec.value}</p>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <Link href="/about" className="btn-navy">
                  Read Full GenAI Sprout Story
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LEARNING BENEFITS */}
      <section className="bg-navy-950 py-16 text-white lg:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-sprout-500/20 px-3 py-1 text-xs font-semibold text-sprout-300">
              Learning Benefits
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
              Spend less time setting up and more time learning
            </h2>
            <p className="mt-3 text-slate-300">
              Guided courses connect concepts to working applications, so you can focus on
              understanding and practice instead of piecing together disconnected examples.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Layers,
                title: 'Time Saving',
                description:
                  'Guided modules and live examples mean less time piecing together a learning setup. Actual time saved varies.',
              },
              {
                icon: Database,
                title: 'Cost Saving',
                description:
                  'Explore self-hosted apps before choosing separate lab tools. Cost impact depends on your hardware and providers.',
              },
              {
                icon: CheckCircle2,
                title: 'Token Saving',
                description:
                  'Reusable prompts and structured outputs can help avoid repeated prompting. Token use varies by model and task.',
              },
            ].map((benefit) => (
              <div
                key={benefit.title}
                className="rounded-2xl border border-navy-800 bg-navy-900/80 p-6"
              >
                <benefit.icon className="h-6 w-6 text-sprout-300" />
                <h3 className="mt-4 font-heading text-lg font-bold text-white">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/benefits" className="text-sm font-semibold text-sprout-300 hover:text-white">
              Explore learning benefits <ArrowRight className="ml-1 inline h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* DATABASE LABS */}
      <section className="bg-slate-50 py-16 lg:py-20">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex rounded-full bg-sprout-100 px-3 py-1 text-xs font-semibold text-sprout-800">
                Read-only practice with sample data
              </span>
              <h2 className="mt-3 font-heading text-3xl font-bold text-navy-900 sm:text-4xl">
                Database Labs
              </h2>
              <p className="mt-2 max-w-2xl text-slate-600">
                Explore focused SQL and document database practice consoles.
              </p>
            </div>
            <Link href={LABS_INDEX_LINK.href} className="btn-secondary shrink-0">
              Browse Database Labs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {DATABASE_LABS.map((lab) => (
              <LabCard
                key={lab.slug}
                lab={lab}
                availability={labAvailability[lab.slug] ?? { status: 'unavailable' }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <span className="rounded-full bg-sprout-50 px-3 py-1 text-xs font-semibold text-sprout-700">
                Questions & Answers
              </span>
              <h2 className="font-heading text-3xl font-bold text-navy-900">
                Frequently Asked Questions
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                New FAQs are continuously suggested by our Muse AI Agent from learner questions and
                published after Admin approval.
              </p>
              <Link href="/contact" className="btn-primary">
                Ask Your Own Question
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion faqs={approvedFaqs} />
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="pb-16 lg:pb-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-sprout-800 p-8 text-white shadow-soft sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <h2 className="font-heading text-2xl font-bold text-white sm:text-4xl">
                  Ready to Grow Your AI & Engineering Skills?
                </h2>
                <p className="max-w-2xl text-sm text-slate-200 sm:text-base">
                  Create a GenAI Sprout account, enroll in courses, explore live server apps, or
                  reach Team GenAI Sprout at{' '}
                  <span className="font-semibold text-sprout-200">hello@genaisprout.com</span>.
                </p>
                <div className="flex flex-wrap gap-3 pt-1 text-xs text-sprout-200">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-sprout-300" /> Progress dashboard
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-sprout-300" /> Instant ticket confirmation
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-sprout-300" /> Parent-friendly dashboard
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col">
                <Link href="/signup" className="btn-primary justify-center py-3.5 text-center">
                  Create Account
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  Submit a Request
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
