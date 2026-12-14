'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';
import {
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  MessageSquarePlus,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { LABS_INDEX_LINK } from '@/lib/lab-registry';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/courses', label: 'Courses' },
  { href: '/products', label: 'Products' },
  { href: '/services', label: 'Services' },
  { href: '/solutions', label: 'Solutions' },
  { href: '/apps', label: 'Live Lab' },
  LABS_INDEX_LINK,
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Ask a Question' },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" aria-label="GenAI Sprout Learning Academy home" className="group flex shrink-0 items-center gap-2.5">
          <BrandLogo
            size={40}
            className="shrink-0 shadow-sm transition-transform group-hover:scale-105"
          />
          <div className="leading-tight">
            <span className="block whitespace-nowrap font-heading text-base font-bold text-navy-900 sm:text-lg">
              GenAI Sprout
            </span>
            <span className="block whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.18em] text-sprout-600">
              Learning Academy
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors min-[1440px]:px-3.5 min-[1440px]:text-sm ${
                isActive(item.href)
                  ? 'bg-sprout-50 text-sprout-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Auth Actions */}
        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          {status === 'loading' ? (
            <div className="h-9 w-36 animate-pulse rounded-xl bg-slate-100" />
          ) : session?.user ? (
            <>
              {session.user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                    pathname.startsWith('/admin')
                      ? 'bg-navy-900 text-white'
                      : 'border border-navy-200 bg-navy-50 text-navy-900 hover:bg-navy-100'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 text-sprout-600" />
                  Admin
                </Link>
              )}
              <Link
                href="/dashboard"
                className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl bg-sprout-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sprout-700"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/' })}
                className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-100"
              >
                Log In
              </Link>
              <Link href="/signup" className="btn-primary whitespace-nowrap px-4 py-2">
                Join
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 xl:hidden"
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 xl:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  isActive(item.href)
                    ? 'bg-sprout-50 text-sprout-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {session?.user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full justify-center"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  My Dashboard
                </Link>
                {session.user.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="btn-navy w-full justify-center"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Control Center
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut({ callbackUrl: '/' });
                  }}
                  className="btn-secondary w-full justify-center"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({session.user.name})
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary justify-center"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary justify-center"
                >
                  Join
                </Link>
              </div>
            )}
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-sprout-700"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              Need help? Submit a request to GenAI Sprout
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
