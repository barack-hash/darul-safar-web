import type { MetadataRoute } from 'next';

const BASE = 'https://www.darulsafar.com';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/pilgrimage', '/ticketing', '/visas', '/tools', '/privacy'].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: 'monthly',
    priority: path === '' ? 1 : path === '/privacy' ? 0.3 : 0.8
  }));
}
