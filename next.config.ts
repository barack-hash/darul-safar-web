import type { NextConfig } from 'next';

// Where www.darulsafar.com/map sends visitors.
// The office pin, taken by the owner on 2026-12-26.
const OFFICE_MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=9.0130844,38.7173773';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // The only sizes and qualities that are made. lib/pictures.ts uses the same numbers.
    deviceSizes: [480, 640, 828, 1080, 1280, 1536],
    imageSizes: [128, 256, 384],
    qualities: [60, 75],
    // Converted pictures are kept for 31 days, filed under their address. Pictures from lib/pictures.ts have a fingerprint
    // in the address, so a new file is shown at once. Files in public/ do not: give those a new name when they change.
    minimumCacheTTL: 60 * 60 * 24 * 31
  },
  async headers() {
    // The careers form sends CVs straight to the staff portal's private file store: this one address, only when it is switched on.
    const files = process.env.CAREERS_STORE === 'portal' ? process.env.CAREERS_FILES_ORIGIN?.trim() : undefined;
    const cvStore = files && URL.canParse(files) ? ` ${new URL(files).origin}` : '';
    // Content-Security-Policy is only sent in production; the dev server needs looser rules.
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "img-src 'self' data: blob:",
      `connect-src 'self'${cvStore}`,
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'"
    ].join('; ');

    return [
      // The browser always asks for the newest version of the offline helper.
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      // The words of a language: their address changes when a word changes (app/layout.tsx).
      { source: '/words/:lang', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }, { key: 'X-Robots-Tag', value: 'noindex' }] },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          ...(process.env.NODE_ENV === 'production' ? [{ key: 'Content-Security-Policy', value: csp }] : [])
        ]
      }
    ];
  },
  async redirects() {
    return [
      // Short link to the office on Google Maps (302 = temporary, so it can be changed later).
      // "/map/" is first normalized to "/map" by Next.js, then lands here.
      { source: '/map', destination: OFFICE_MAP_URL, statusCode: 302 }
    ];
  }
};

export default nextConfig;
