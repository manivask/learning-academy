import type { MetadataRoute } from 'next';
import { DATABASE_LABS, LABS_INDEX_LINK } from '@/lib/lab-registry';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://genaisprout.com';
  const existingPages = ['/', '/about', '/courses', '/products', '/services', '/solutions', '/apps', '/labs', '/benefits', '/contact'];
  const labPages = [
    LABS_INDEX_LINK.href,
    ...DATABASE_LABS.map((lab) => `${LABS_INDEX_LINK.href}/${lab.slug}`),
  ];

  return [...existingPages, ...labPages].map((path) => ({
    url: `${baseUrl}${path}`,
  }));
}
