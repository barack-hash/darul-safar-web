import type { Metadata, Viewport } from 'next';
import HomePage from '@/components/home/HomePage';
import OfficeJsonLd from '@/components/seo/OfficeJsonLd';

export const metadata: Metadata = {
  title: { absolute: 'Darul Safar | Umrah, air tickets and visas from Addis Ababa' },
  description: 'Umrah, air tickets and visa help from our travel office in Torhailoch, Addis Ababa. Write to us on WhatsApp or call.',
  // Link preview card (WhatsApp, Facebook, X, etc.)
  openGraph: {
    title: 'Darul Safar Travel & Trading',
    description: 'Umrah and international air tickets from our travel office in Addis Ababa.',
    url: 'https://www.darulsafar.com',
    type: 'website',
    images: [
      {
        url: 'https://www.darulsafar.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Darul Safar Travel & Trading logo'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Darul Safar Travel & Trading',
    description: 'Umrah and international air tickets from our travel office in Addis Ababa.',
    images: ['https://www.darulsafar.com/og-image.png']
  }
};

// The home page starts with a light morning sky: the browser bar of a phone takes the color of its top. The other pages keep the dark one (app/layout.tsx).
export const viewport: Viewport = { themeColor: '#8cc3e3' };

export default function Page() {
  return (
    <>
      <OfficeJsonLd />
      <HomePage />
    </>
  );
}
