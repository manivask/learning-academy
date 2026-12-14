import Link from 'next/link';
import { Server, ShieldCheck, Cpu, Mail, Globe } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { LABS_INDEX_LINK } from '@/lib/lab-registry';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" aria-label="GenAI Sprout Learning Academy home" className="flex shrink-0 items-center gap-3">
              <BrandLogo size={42} className="shrink-0" />
              <div>
                <span className="block whitespace-nowrap font-heading text-lg font-bold text-white">
                  GenAI Sprout
                </span>
                <span className="block whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.18em] text-sprout-400">
                  Learning Academy
                </span>
              </div>
            </Link>
            <p className="text-xs font-semibold tracking-wide text-teal-300">
              Learn AI. Grow Like a Sprout.
            </p>
            <p className="text-sm leading-relaxed text-slate-400">
              A production engineering and cultural platform powered by 20+ live home-server
              applications—spanning Tamil Heritage, Thirukkural, AI Video, Databases, Fitness, and
              Full-Stack Coding.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-navy-700 bg-navy-900 px-3 py-1.5 text-xs text-sprout-300">
              <span className="h-2 w-2 rounded-full bg-sprout-400 animate-pulse" />
              Live on genaisprout.com • Port 5023
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              GenAI Sprout
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/courses" className="hover:text-sprout-400 transition-colors">
                  All Courses & Tracks
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-sprout-400 transition-colors">
                  Products
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-sprout-400 transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/solutions" className="hover:text-sprout-400 transition-colors">
                  Solutions
                </Link>
              </li>
              <li>
                <Link href="/apps" className="hover:text-sprout-400 transition-colors">
                  Our Apps / Live Lab
                </Link>
              </li>
              <li>
                <Link href={LABS_INDEX_LINK.href} className="hover:text-sprout-400 transition-colors">
                  {LABS_INDEX_LINK.label}
                </Link>
              </li>
              <li>
                <Link href="/benefits" className="hover:text-sprout-400 transition-colors">
                  Learning Benefits
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-sprout-400 transition-colors">
                  Our GenAI Sprout Story
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Learners & Parents
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/contact" className="hover:text-sprout-400 transition-colors">
                  Ask a Question / Submit Ticket
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-sprout-400 transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-sprout-400 transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Contact & Infrastructure
            </h3>
            <ul className="mt-4 space-y-3 text-xs text-slate-400">
              <li className="flex items-start gap-2.5">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-sprout-400" />
                <a
                  href="https://www.genaisprout.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  https://www.genaisprout.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sprout-400" />
                <span>hello@genaisprout.com • support@genaisprout.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>Intel N95 • 16GB RAM • 477GB NVMe SSD running Ubuntu Server</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Server className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>16+ Docker containers & 4 live databases backed by PostgreSQL</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sprout-400" />
                <span>Built with Claude, improved with Gemini, maintained with Muse Agent</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-navy-800 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 GenAI Sprout Learning Academy. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <a href="https://genaisprout.com" className="hover:text-white">
              genaisprout.com
            </a>
            <Link href="/about" className="hover:text-white">
              Architecture
            </Link>
            <Link href="/contact" className="hover:text-white">
              support@genaisprout.com
            </Link>
            <Link href="/login" className="hover:text-white">
              Portal Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
