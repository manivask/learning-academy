'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, RotateCw } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export function LabConsoleFrame({
  url,
  title,
  backHref,
}: {
  url: string;
  title: string;
  backHref: string;
}) {
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadTimedOut, setLoadTimedOut] = useState(false);

  useEffect(() => {
    setLoading(true);
    setLoadTimedOut(false);
    const timeout = window.setTimeout(() => setLoadTimedOut(true), 12000);
    return () => window.clearTimeout(timeout);
  }, [reloadKey]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" aria-label="GenAI Sprout Learning Academy home" className="shrink-0">
            <BrandLogo size={32} />
          </Link>
          <Link href={backHref} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900">
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Back to Labs</span>
          </Link>
          <span aria-hidden="true" className="hidden h-6 border-l border-slate-200 sm:block" />
          <h1 className="truncate font-heading text-base font-bold text-navy-900 sm:text-lg">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary px-3 py-2 text-xs sm:text-sm"
          >
            <ExternalLink className="h-4 w-4" /> Open in new tab
          </a>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="btn-secondary px-3 py-2 text-xs sm:text-sm"
            aria-label="Reload console"
          >
            <RotateCw className="h-4 w-4" /> <span className="hidden sm:inline">Reload</span>
          </button>
        </div>
      </header>
      <p className="border-b border-slate-200 bg-sprout-50 px-4 py-2 text-center text-xs text-sprout-900 sm:hidden">
        For the best experience, use a larger display. Open in new tab is available above.
      </p>
      <div className="relative min-h-[65vh] flex-1 bg-slate-100 lg:min-h-0">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
            Loading {title}…
          </div>
        )}
        {loadTimedOut && loading && (
          <div role="status" className="absolute left-4 right-4 top-4 z-20 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 shadow-sm">
            The console is taking longer than expected. Try reloading or open it in a new tab.
          </div>
        )}
        <iframe
          key={reloadKey}
          src={url}
          title={`${title} practice console`}
          className="h-full min-h-[65vh] w-full border-0 lg:min-h-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
          referrerPolicy="no-referrer"
          onLoad={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setLoadTimedOut(true);
          }}
        />
      </div>
      <p className="border-t border-slate-200 bg-white px-4 py-2 text-center text-xs text-slate-600">
        If the embedded console is blank or does not load, use <strong>Open in new tab</strong> above.
      </p>
    </div>
  );
}
