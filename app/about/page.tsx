import Link from 'next/link';
import {
  Cpu,
  GitBranch,
  HardDrive,
  Laptop,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  Users,
  ArrowRight,
} from 'lucide-react';
import { SERVER_SPECS } from '@/lib/data';

export const metadata = {
  title: 'About GenAI Sprout',
  description:
    'How GenAI Sprout Learning Academy started locally, moved to GitHub, and now runs on a 24/7 Ubuntu Docker home server built with Claude, Gemini, and Muse Agent.',
};

export default function AboutPage() {
  return (
    <div>
      {/* Header */}
      <section className="bg-navy-950 py-16 text-white lg:py-20">
        <div className="container-page">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-sprout-500/20 px-3.5 py-1 text-xs font-semibold text-sprout-300">
              Our GenAI Sprout Story & Engineering Philosophy
            </span>
            <h1 className="font-heading text-4xl font-extrabold text-white sm:text-5xl">
              About GenAI Sprout Learning Academy
            </h1>
            <p className="text-lg leading-relaxed text-slate-300">
              <strong className="text-sprout-300">Learn AI. Grow Like a Sprout.</strong> GenAI
              Sprout was created with a clear belief: students, parents, and career builders learn
              fastest when they interact with live, honest software running on real infrastructure.
            </p>
          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold text-navy-900">
              From Local Laptop to GitHub to Our Home Server
            </h2>
            <p className="mt-3 text-slate-600">
              Three intentional stages grew GenAI Sprout into 20+ running applications and 16 live
              Docker containers.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                phase: 'Stage 1',
                icon: Laptop,
                title: 'Started Locally',
                desc: 'GenAI Sprout started locally on a developer laptop—crafting practical tools for family and personal learning, from Thirukkural search prototypes and kids Tamil audio cards to Python data scripts.',
              },
              {
                phase: 'Stage 2',
                icon: GitBranch,
                title: 'Moved to GitHub',
                desc: 'Every application was structured with clean module boundaries, automated health checks, and reproducible environments under version-controlled GitHub repositories.',
              },
              {
                phase: 'Stage 3',
                icon: Server,
                title: 'Running on a Dedicated Home Server',
                desc: 'Now running 24/7 for genaisprout.com on a dedicated Intel N95 Ubuntu Server (16GB RAM, 477GB NVMe, Docker) serving 16+ containers and 4 live databases.',
              },
            ].map((item) => (
              <div key={item.phase} className="card-surface p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sprout-50 text-sprout-700">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-bold text-navy-900">
                    {item.phase}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-xl font-bold text-navy-900">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Journey */}
      <section className="bg-slate-50 py-16 lg:py-20">
        <div className="container-page">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sprout-50 px-3 py-1 text-xs font-semibold text-sprout-700">
                <Sparkles className="h-3.5 w-3.5" />
                The GenAI Sprout AI Workflow
              </span>
              <h2 className="font-heading text-3xl font-bold text-navy-900">
                Built with Claude. Improved with Gemini. Maintained with Muse Agent.
              </h2>
              <p className="leading-relaxed text-slate-600">
                At GenAI Sprout Learning Academy, we practice what we teach. Every app reflects
                modern human + AI collaboration—pairing clean software architecture with continuous
                automated operations.
              </p>

              <div className="space-y-4 pt-2">
                {[
                  {
                    title: 'Built with Claude',
                    text: 'Core architectures, curriculum designs, and modular TypeScript/Python foundations.',
                  },
                  {
                    title: 'Improved with Gemini',
                    text: 'UI/UX polish, full-stack integration, multi-modal workflows, and end-to-end verification.',
                  },
                  {
                    title: 'Deployed & Maintained with Muse Agent',
                    text: '24/7 inbox watching, polite student triage every 2 minutes, FAQ mining, and container ops.',
                  },
                ].map((step) => (
                  <div
                    key={step.title}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <h3 className="font-heading text-base font-bold text-navy-900">{step.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{step.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="card-surface overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80"
                  alt="GenAI Sprout mentoring and building software together"
                  className="h-64 w-full object-cover"
                />
                <div className="p-6">
                  <h3 className="font-heading text-xl font-bold text-navy-900">
                    GenAI Sprout Home Server Blueprint
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Proof that meaningful education infrastructure does not require massive cloud
                    bills.
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {SERVER_SPECS.map((spec) => (
                      <div key={spec.label} className="rounded-xl bg-slate-50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          {spec.label}
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-navy-900">{spec.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold text-navy-900">Our Mission & Values</h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Rocket,
                title: 'Learn by Shipping Real Apps',
                desc: 'Theory sticks when connected to live dashboards, searchable Thirukkural couplets, and real PostgreSQL tables.',
              },
              {
                icon: Users,
                title: 'Roots + Future Together',
                desc: 'Students can preserve Tamil heritage and Thirukkural wisdom in the same academy where they master AI video and Docker.',
              },
              {
                icon: ShieldCheck,
                title: 'Transparent Support for Families',
                desc: 'Every question receives a trackable ticket ID, timely AI Agent guidance, and direct Team GenAI Sprout care at support@genaisprout.com.',
              },
            ].map((val) => (
              <div key={val.title} className="card-surface p-6">
                <val.icon className="h-8 w-8 text-sprout-600" />
                <h3 className="mt-4 font-heading text-lg font-bold text-navy-900">{val.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{val.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Link href="/courses" className="btn-primary">
              Explore Courses
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/apps" className="btn-secondary">
              <HardDrive className="h-4 w-4 text-sprout-600" />
              Inspect Live Server Apps
            </Link>
            <Link href="/contact" className="btn-navy">
              <Cpu className="h-4 w-4 text-sprout-400" />
              Ask Team GenAI Sprout
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
