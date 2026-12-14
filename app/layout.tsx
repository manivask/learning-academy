import type { Metadata } from 'next';
import { Inter, Sora, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { SiteChrome } from '@/components/SiteChrome';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://genaisprout.com'),
  title: {
    default: 'GenAI Sprout Learning Academy | Learn AI. Grow Like a Sprout.',
    template: '%s | GenAI Sprout Learning Academy',
  },
  description:
    'GenAI Sprout Learning Academy — Learn AI. Grow Like a Sprout. Master Tamil Heritage, Thirukkural, AI Video Creation, Databases, Fitness, and Coding through 20+ live self-hosted apps at genaisprout.com.',
  keywords: [
    'GenAI Sprout Learning Academy',
    'GenAI Sprout',
    'genaisprout.com',
    'Learn AI Grow Like a Sprout',
    'Tamil Heritage',
    'Thirukkural Search',
    'AI Video Creation',
    'PostgreSQL',
    'Docker Home Server',
  ],
  openGraph: {
    title: 'GenAI Sprout Learning Academy | Learn AI. Grow Like a Sprout.',
    description:
      'Hands-on AI, coding, database, fitness, and Tamil heritage academy powered by 20+ live home-server apps.',
    url: 'https://www.genaisprout.com',
    siteName: 'GenAI Sprout Learning Academy',
    type: 'website',
    images: [{ url: '/og-banner.png', width: 1200, height: 630, alt: 'GenAI Sprout Learning Academy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GenAI Sprout Learning Academy | Learn AI. Grow Like a Sprout.',
    description:
      'Hands-on AI, coding, database, fitness, and Tamil heritage academy powered by 20+ live home-server apps.',
    images: ['/og-banner.png'],
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable} ${jakarta.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <Providers>
          <SiteChrome position="header" />
          <main className="flex-1">{children}</main>
          <SiteChrome position="footer" />
        </Providers>
      </body>
    </html>
  );
}
