'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, RotateCw } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export function LabConsoleFrame({
  slug,
  title,
  backHref,
}: {
  slug: string;
  title: string;
  backHref: string;
}) {
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const [launchUrl, setLaunchUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchLaunchUrl = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch(`/api/labs/${encodeURIComponent(slug)}/launch-token`, {
      cache: 'no-store',
      signal,
    });
    if (!response.ok) throw new Error('The console could not be opened right now.');

    const result = (await response.json()) as { launchUrl?: unknown };
    if (typeof result.launchUrl !== 'string') {
      throw new Error('The console could not be opened right now.');
    }

    const parsedUrl = new URL(result.launchUrl);
    const isLocalDevelopmentUrl =
      parsedUrl.protocol === 'http:' && parsedUrl.hostname === 'localhost';
    if (parsedUrl.protocol !== 'https:' && !isLocalDevelopmentUrl) {
      throw new Error('The console could not be opened right now.');
    }

    return parsedUrl.toString();
  }, [slug]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadTimedOut(false);
    setLaunchUrl(null);
    setError(null);
    const timeout = window.setTimeout(() => setLoadTimedOut(true), 12000);

    void fetchLaunchUrl(controller.signal)
      .then((url) => setLaunchUrl(url))
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
          setError('We could not prepare the console. Please reload or try opening it again.');
        }
      });

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [fetchLaunchUrl, reloadKey]);

  async function openInNewTab() {
    const popup = window.open('about:blank', '_blank');
    if (!popup) {
      setError('Allow pop-ups for this site to open the console in a new tab.');
      return;
    }

    popup.opener = null;
    setError(null);
    try {
      const freshLaunchUrl = await fetchLaunchUrl();
      popup.location.replace(freshLaunchUrl);
    } catch {
      popup.close();
      setError('We could not prepare the console. Please reload or try again.');
    }
  }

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
          <button type="button" onClick={openInNewTab} className="btn-primary px-3 py-2 text-xs sm:text-sm">
            <ExternalLink className="h-4 w-4" /> Open in new tab
          </button>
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
        {loading && !error && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
            Loading {title}…
          </div>
        )}
        {error && (
          <div role="alert" className="absolute inset-x-4 top-4 z-20 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 shadow-sm">
            {error}
          </div>
        )}
        {loadTimedOut && loading && !error && (
          <div role="status" className="absolute left-4 right-4 top-4 z-20 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 shadow-sm">
            The console is taking longer than expected. Try reloading or open it in a new tab.
          </div>
        )}
        {launchUrl && (
          <iframe
            key={reloadKey}
            src={launchUrl}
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
        )}
      </div>
      <p className="border-t border-slate-200 bg-white px-4 py-2 text-center text-xs text-slate-600">
        If the embedded console is blank or does not load, use <strong>Open in new tab</strong> above.
      </p>
    </div>
  );
}
