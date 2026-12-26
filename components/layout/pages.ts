import { FileText, House, MoonStar, Plane, Wrench, type LucideIcon } from 'lucide-react';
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

export function serviceOf(page: PageKey | null): BookNowServiceName {
  return page === 'visas' ? 'Visa' : page === 'pilgrimage' ? 'Pilgrimage' : 'Flight';
}
