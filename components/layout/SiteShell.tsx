"use client";

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { BOOK_NOW_EVENT, openWhatsApp, type BookNowServiceName } from '@/lib/site';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileMenu } from './MobileMenu';
import { pageOf, serviceOf } from './pages';
import { SHELL_TEXTS } from './shell-texts';
import { ThumbBar } from './ThumbBar';

type BookForm = ComponentType<{ isOpen: boolean; onClose: () => void; initialService?: BookNowServiceName }>;
const loadBookForm = () => import('@/components/BookNowModal').then((module) => module.default as BookForm);

export default function SiteShell({ children }: { children: ReactNode }) {
  const { lang } = useLanguage();
  const pathname = usePathname() || '/';
  const current = pageOf(pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [service, setService] = useState<BookNowServiceName | null>(null);
  const [lastService, setLastService] = useState<BookNowServiceName>('Flight');
  const [BookForm, setBookForm] = useState<BookForm | null>(null);
  const opener = useRef<Element | null>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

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
  }, []);

  const closeBook = useCallback(() => {
    setService(null);
    if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const look = () => setScrolled(window.scrollY > 24);
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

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

  // The pages in the menu start with a dark picture; the header lies over it until the visitor scrolls.
  const over = current !== null && !scrolled && !menuOpen;
  const bookHere = () => book(serviceOf(current));

  return (
    // clip, not hidden: hidden would make this a scroll box and break anything sticky inside.
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <a href="#main" className="btn btn-green btn-sm fixed start-3 top-3 z-[60] -translate-y-24 focus:translate-y-0">
        {SHELL_TEXTS[lang].skip}
      </a>
      <Header current={current} over={over} menuOpen={menuOpen} onMenu={() => setMenuOpen(!menuOpen)} onBook={bookHere} />
      {menuOpen ? <MobileMenu current={current} onClose={closeMenu} onBook={bookHere} /> : null}
      <main id="main" className={`w-full grow ${current ? '' : 'pt-16 lg:pt-20'}`}>
        {children}
      </main>
      <Footer />
      <ThumbBar onBook={bookHere} />
      {BookForm ? <BookForm isOpen={service !== null} onClose={closeBook} initialService={service ?? lastService} /> : null}
    </div>
  );
}
