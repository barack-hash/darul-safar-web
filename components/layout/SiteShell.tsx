"use client";

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { BOOK_NOW_EVENT, openWhatsApp, requestAsk, type BookNowServiceName } from '@/lib/site';
import { Footer } from './Footer';
import { Header } from './Header';
import { WhitePlane } from './MenuArt';
import { MobileMenu } from './MobileMenu';
import { menuPageOf, pageOf, serviceOf } from './pages';
import { SHELL_TEXTS } from './shell-texts';
import { ThumbBar } from './ThumbBar';
import { usePageChange } from './travel';

type BookForm = ComponentType<{ isOpen: boolean; onClose: () => void; initialService?: BookNowServiceName }>;
const loadBookForm = () => import('@/components/BookNowModal').then((module) => module.default as BookForm);

/** Is this part of the page on the screen, under the top bar? `first` is the answer until the browser has looked. */
function useOnScreen(find: string, pathname: string, first: boolean): boolean {
  const [seen, setSeen] = useState(first);
  useEffect(() => {
    const part = document.querySelector(find);
    if (!part) return setSeen(false);
    const watch = new IntersectionObserver((all) => setSeen(all[all.length - 1].isIntersecting), { rootMargin: '-64px 0px 0px' });
    watch.observe(part);
    return () => watch.disconnect();
  }, [find, pathname]);
  return seen;
}

export default function SiteShell({ children }: { children: ReactNode }) {
  const { lang, t } = useLanguage();
  const pathname = usePathname() || '/';
  const current = pageOf(pathname);
  // The menu belongs to the page it was opened on: on another page it is closed in the same moment, without a second drawing.
  const [menuOn, setMenuOn] = useState<string | null>(null);
  const menuOpen = menuOn === pathname;
  const here = useRef(pathname);
  here.current = pathname;
  const setMenuOpen = useCallback((open: boolean) => setMenuOn(open ? here.current : null), []);
  // It stays a moment longer while its card folds away.
  const [menuShown, setMenuShown] = useState(false);
  usePageChange(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [service, setService] = useState<BookNowServiceName | null>(null);
  const [lastService, setLastService] = useState<BookNowServiceName>('Flight');
  const [BookForm, setBookForm] = useState<BookForm | null>(null);
  const opener = useRef<Element | null>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), [setMenuOpen]);
  const escapeMenu = useCallback(() => {
    setMenuOpen(false);
    document.querySelector<HTMLElement>('[data-menu-button]')?.focus({ preventScroll: true });
  }, [setMenuOpen]);

  // The form is not part of the first load. When it cannot be fetched (weak connection), WhatsApp opens instead.
  const book = useCallback((wanted: BookNowServiceName) => {
    opener.current = document.activeElement;
    setMenuOpen(false);
    setLastService(wanted);
    setService(wanted);
    loadBookForm().then(
      (form) => setBookForm(() => form),
      () => {
        setService(null);
        openWhatsApp('Salam Darul Safar, I would like to make a booking.');
      },
    );
  }, [setMenuOpen]);

  const closeBook = useCallback(() => {
    setService(null);
    // When the window is gone. The button that opened it can be gone too, with the menu it was in: then to the menu button.
    window.setTimeout(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      const back = opener.current instanceof HTMLElement && opener.current !== document.body && opener.current.isConnected ? opener.current : document.querySelector<HTMLElement>('[data-menu-button]');
      back?.focus({ preventScroll: true });
    }, 60);
  }, []);

  useEffect(() => {
    const look = () => setScrolled(window.scrollY > 24);
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, []);

  useEffect(() => {
    setMenuOn(null);
    setMenuShown(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) return setMenuShown(true);
    const timer = window.setTimeout(() => setMenuShown(false), 240);
    return () => window.clearTimeout(timer);
  }, [menuOpen]);

  // Pages open the Book Now form by sending an event (see requestBookNow in lib/site.ts).
  useEffect(() => {
    const onBook = (event: Event) => book((event as CustomEvent<BookNowServiceName>).detail ?? 'Flight');
    window.addEventListener(BOOK_NOW_EVENT, onBook);
    return () => window.removeEventListener(BOOK_NOW_EVENT, onBook);
  }, [book]);

  // Links such as /?book=pilgrimage open the form on arrival. Read after load, so pages can still be made in advance.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wanted = params.get('book');
    if (!wanted) return;
    book(wanted === 'pilgrimage' ? 'Pilgrimage' : wanted === 'visa' ? 'Visa' : 'Flight');
    params.delete('book');
    window.history.replaceState(null, '', window.location.pathname + (params.size ? `?${params}` : ''));
  }, [book]);

  // Ready in advance once the page is quiet, so the first press opens it at once.
  useEffect(() => {
    const timer = window.setTimeout(() => void loadBookForm().catch(() => undefined), 6000);
    return () => window.clearTimeout(timer);
  }, []);

  // The pages in the menu start with a picture; the header lies over it until the visitor scrolls. The small menu of a phone leaves the bar as it is.
  const over = current !== null && !scrolled;
  const pictureSeen = useOnScreen('#main > section:first-of-type', pathname, current !== null) && current !== null;

  // Air tickets and Visas have their own form. There the main button goes to that form, and is quiet or away while the form can be seen.
  const own = current === 'ticketing' ? t.flights.send : current === 'visas' ? t.visas.send : null;
  const formSeen = useOnScreen('[data-request-form]', pathname, own !== null) && own !== null;
  const mainWord = own ?? t.hero.cta;
  const mainPress = own ? requestAsk : () => book(serviceOf(current));
  const pressInMenu = () => {
    if (!own) return mainPress();
    // The page can move again only when the menu is gone.
    setMenuOpen(false);
    window.setTimeout(requestAsk, 60);
  };

  return (
    // clip, not hidden: hidden would make this a scroll box and break anything sticky inside.
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      {/* The menu keeps the keyboard, so it closes first. */}
      <a href="#main" onClick={() => setMenuOpen(false)} className="btn btn-green btn-sm fixed start-3 top-3 z-[60] -translate-y-24 focus:translate-y-0">
        {SHELL_TEXTS[lang].skip}
      </a>
      <Header current={menuPageOf(pathname)} over={over} menuOpen={menuOpen} onMenu={() => setMenuOpen(!menuOpen)} word={mainWord} words={[t.hero.cta, t.flights.send, t.visas.send]} quiet={pictureSeen || formSeen || /^\/(tap|card)(\/|$)/.test(pathname)} onPress={mainPress} />
      {menuOpen || (menuShown && menuOn === null) ? <MobileMenu current={menuPageOf(pathname)} open={menuOpen} onClose={closeMenu} onEscape={escapeMenu} word={mainWord} onPress={pressInMenu} /> : null}
      {/* While the menu is open, the keyboard stays in the menu and the bar above it. */}
      <main id="main" inert={menuOpen} className={`w-full grow ${current ? '' : 'pt-16 lg:pt-20'}`}>
        {children}
      </main>
      <div inert={menuOpen}>
        <Footer />
      </div>
      <ThumbBar word={mainWord} away={formSeen || menuOpen || /^\/careers(\/|$)/.test(pathname)} onPress={mainPress} />
      {/* The white plane that crosses the top of a new page once (travel.ts). It is only seen during a page change. */}
      <div id="go-plane" aria-hidden className="go-plane">
        <span>
          <i />
          <WhitePlane />
        </span>
      </div>
      {BookForm ? <BookForm isOpen={service !== null} onClose={closeBook} initialService={service ?? lastService} /> : null}
    </div>
  );
}
