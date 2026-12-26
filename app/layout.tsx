import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import Providers from './providers';
import SiteShell from '@/components/layout/SiteShell';
import { StatusHelpers } from '@/components/status/StatusHelpers';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.darulsafar.com'),
  title: {
    default: 'Darul Safar | Flights, visas and Umrah from Addis Ababa',
    template: '%s | Darul Safar'
  },
  description: 'Darul Safar is a travel office in Addis Ababa. We help with air tickets, visa papers and Umrah trips. Ask us on WhatsApp.'
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#04231c'
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* The two Latin files every page needs. Amharic and Arabic letters are fetched only when a page shows them. */}
        <link rel="preload" href="/fonts/ds-head-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/ds-text-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* Apply the saved language and text direction before the page paints. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var l=localStorage.getItem('darulsafar-lang');if(l==='am'||l==='ar'||l==='om'){document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr'}}catch(e){}"
          }}
        />
      </head>
      <body>
        <Providers>
          <SiteShell>{children}</SiteShell>
          <StatusHelpers />
        </Providers>
      </body>
    </html>
  );
}
