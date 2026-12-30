import type { MetadataRoute } from 'next';
import { openJobs } from '@/lib/jobs';

const BASE = 'https://www.darulsafar.com';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/pilgrimage', '/ticketing', '/visas', '/tools', '/careers', ...openJobs().map(({ slug }) => `/careers/${slug}`), '/privacy'].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: 'monthly',
    priority: path === '' ? 1 : path === '/privacy' ? 0.3 : 0.8
  }));
}
