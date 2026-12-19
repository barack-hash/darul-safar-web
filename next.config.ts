import type { NextConfig } from 'next';

// Where www.darulsafar.com/map sends visitors.
// Replace with the exact Google Maps pin of the office when ready.
const OFFICE_MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=9.0136318,38.7175245';

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    // Keep converted images cached for 31 days so they are not re-made on every visit.
    minimumCacheTTL: 60 * 60 * 24 * 31
  },
  async headers() {
    // Content-Security-Policy is only sent in production; the dev server needs looser rules.
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "img-src 'self' data: blob:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'"
    ].join('; ');

    return [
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
