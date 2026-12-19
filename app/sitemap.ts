import type { MetadataRoute } from 'next';

const BASE = 'https://www.darulsafar.com';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/pilgrimage', '/ticketing', '/visas', '/tools'].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: 'monthly',
    priority: path === '' ? 1 : 0.8
  }));
}
