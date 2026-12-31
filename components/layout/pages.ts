import { FileText, House, MoonStar, Plane, Wrench, type LucideIcon } from 'lucide-react';
import type { Lang } from '@/context/LanguageContext';
import type { BookNowServiceName } from '@/lib/site';

export type PageKey = 'home' | 'ticketing' | 'visas' | 'pilgrimage' | 'tools';

export const PAGES: readonly { key: PageKey; href: string; icon: LucideIcon }[] = [
  { key: 'home', href: '/', icon: House },
  { key: 'ticketing', href: '/ticketing', icon: Plane },
  { key: 'visas', href: '/visas', icon: FileText },
  { key: 'pilgrimage', href: '/pilgrimage', icon: MoonStar },
  { key: 'tools', href: '/tools', icon: Wrench },
];

const clean = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

/** null on a page that is not in the menu, such as Privacy. Those have no dark picture at the top. */
export function pageOf(pathname: string): PageKey | null {
  const path = clean(pathname) === '/visa' ? '/visas' : clean(pathname);
  return PAGES.find((page) => page.href === path)?.key ?? null;
}

/** The rows of the menu: the card on a phone, and the bar on a computer (without Home, there the logo leads home). Careers is one of them, but not one of PAGES: it has no picture at the top. */
export type MenuKey = PageKey | 'careers';
export const MENU: readonly { key: MenuKey; href: string }[] = [...PAGES, { key: 'careers', href: '/careers' }];

/** The row of the page the visitor is on. The page of one job belongs to Careers. */
export function menuPageOf(pathname: string): MenuKey | null {
  return /^\/careers(\/|$)/.test(pathname) ? 'careers' : pageOf(pathname);
}

/** From this width of the window all words of the menu stand in the bar. Below it there is the menu button. The words in Afaan Oromo are longer and need more room to stay on one line. */
export const barFrom = (lang: Lang): 1024 | 1280 => (lang === 'om' ? 1280 : 1024);

export function serviceOf(page: PageKey | null): BookNowServiceName {
  return page === 'visas' ? 'Visa' : page === 'pilgrimage' ? 'Pilgrimage' : 'Flight';
}
