'use client';

import { usePathname } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export function SiteChrome({ position }: { position: 'header' | 'footer' }) {
  const pathname = usePathname();
  const isConsolePage = /^\/labs\/[^/]+\/console\/?$/.test(pathname);

  if (isConsolePage) return null;

  return position === 'header' ? <Navbar /> : <Footer />;
}
