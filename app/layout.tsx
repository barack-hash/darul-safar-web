import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Manrope } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import SiteShell from '@/components/layout/SiteShell';

// Fonts are downloaded at build time and served from our own domain,
// so phones do not have to connect to Google before text can show.
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const manrope = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-manrope' });

export const metadata: Metadata = {
  metadataBase: new URL('https://www.darulsafar.com'),
  title: {
    default: 'Darul Safar | Premium Travel & Pilgrimage for Ethiopian Travelers',
    template: '%s | Darul Safar'
  },
  description:
    'Darul Safar helps Ethiopian travelers with premium pilgrimage planning, global ticketing, visa services, and modern travel tools with a refined digital experience.'
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${manrope.variable}`}>
      <head>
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
        </Providers>
      </body>
    </html>
  );
}
