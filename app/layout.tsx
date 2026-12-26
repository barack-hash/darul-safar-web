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
        {/* Apply the saved language and text direction before the page paints. Its words come a moment later: until then,
            but never longer than 3 seconds, globals.css shows only the colors and pictures, so nothing jumps. After that the page is English. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var l=localStorage.getItem('darulsafar-lang');if(l==='am'||l==='ar'||l==='om'){var d=document.documentElement;d.lang=l;d.dir=l==='ar'?'rtl':'ltr';d.dataset.words='wait';setTimeout(function(){if(d.dataset.words){delete d.dataset.words;d.lang='en';d.dir='ltr'}},3000)}}catch(e){}"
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
