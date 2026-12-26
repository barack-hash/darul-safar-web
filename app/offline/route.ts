import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { offlineHtml } from '@/components/status/offline-html';

// Made once, when the site is built. public/sw.js stores it on the device. To look at it: /offline?show
export const dynamic = 'force-static';

export async function GET() {
  const logo = await readFile(path.join(process.cwd(), 'public/logo/mark-white-gold-plane.svg'), 'utf8');
  const head = await readFile(path.join(process.cwd(), 'public/fonts/ds-head-latin.woff2'), 'base64');
  return new Response(offlineHtml(logo, head), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' } });
}
