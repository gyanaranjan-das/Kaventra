import type { MetadataRoute } from 'next';
import { GUIDES_CATALOG, SOLUTIONS_CATALOG, TEMPLATES_CATALOG } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3003';
  const staticRoutes = [
    '',
    '/features',
    '/product',
    '/solutions',
    '/guides',
    '/templates',
    '/pricing',
    '/resources',
    '/about',
    '/contact',
    '/login',
    '/signup',
    '/invitations/accept',
    '/privacy',
    '/terms',
    '/cookies',
  ];

  const dynamicRoutes = [
    ...GUIDES_CATALOG.map((g) => `/guides/${g.slug}`),
    ...TEMPLATES_CATALOG.map((t) => `/templates/${t.slug}`),
    ...SOLUTIONS_CATALOG.map((s) => `/solutions/${s.slug}`),
  ];

  return [...staticRoutes, ...dynamicRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));
}
