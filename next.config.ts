import type { NextConfig } from 'next';

// Where www.darulsafar.com/map sends visitors.
// Replace with the exact Google Maps pin of the office when ready.
const OFFICE_MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=9.0136318,38.7175245';

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp']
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
