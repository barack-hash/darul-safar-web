import { createHash } from 'node:crypto';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import Providers from './providers';
import SiteShell from '@/components/layout/SiteShell';
import { StatusHelpers } from '@/components/status/StatusHelpers';
import am from '@/context/translations/am';
import ar from '@/context/translations/ar';
import om from '@/context/translations/om';

/** Changes when a word changes, so nobody keeps old words. The words themselves come from app/words/[lang]. */
const WORDS_VERSION = createHash('sha1').update(JSON.stringify([am, ar, om])).digest('hex').slice(0, 10);

/**
 * Runs before the page is painted. For somebody who chose another language it turns the page, asks for the words at once
 * (LanguageContext takes them from window.dsWords), and hides the English ones. After 3 seconds without words, or 7 when the
 * words are here but the page is not ready for them, the page is English.
 */
const LANGUAGE_FIRST = `try{var l=localStorage.getItem('darulsafar-lang');if(l==='am'||l==='ar'||l==='om'){var d=document.documentElement,h=0;d.lang=l;d.dir=l==='ar'?'rtl':'ltr';d.dataset.words='wait';window.dsWords={lang:l,words:fetch('/words/'+l+'?v=${WORDS_VERSION}',{priority:'high'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(w){h=1;return w})};window.dsWords.words.catch(function(){});var e=function(){if(d.dataset.words){delete d.dataset.words;d.lang='en';d.dir='ltr'}};setTimeout(function(){if(h)setTimeout(e,4000);else e()},3000)}}catch(e){}`;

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
        {/* The saved language and direction, before the page paints. Until its words are there, globals.css shows only
            the colors and pictures, so nothing jumps. */}
        <script dangerouslySetInnerHTML={{ __html: LANGUAGE_FIRST }} />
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
