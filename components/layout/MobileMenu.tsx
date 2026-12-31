"use client";

import { Phone } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { PHONE_DISPLAY, telHref, whatsappUrl } from '@/lib/site';
import { MenuArt, WhitePlane } from './MenuArt';
import css from './menu.module.css';
import { barFrom, MENU, type MenuKey } from './pages';
import { SHELL_TEXTS } from './shell-texts';
import { WhatsAppIcon } from './WhatsAppIcon';

type MobileMenuProps = {
  current: MenuKey | null;
  /** false for the short moment in which the card folds away again */
  open: boolean;
  onClose: () => void;
  /** Closed with Escape or with a tap beside the card: the cursor goes back to the menu button. */
  onEscape: () => void;
  word: string;
  onPress: () => void;
};

/**
 * The menu on a phone: a small white card that unfolds out of the menu button. It covers about half of the screen; the page stays behind it, a little lighter, and does not scroll.
 * Each page has its own small thing (MenuArt). The white plane of the logo sits beside the page the visitor is on and flies to the row they tap, while that page is already loading (travel.ts).
 * It closes with the X, a tap beside it, Escape, a page change, a turned phone and a wide window.
 */
export function MobileMenu({ current, open, onClose, onEscape, word, onPress }: MobileMenuProps) {
  const { lang, t } = useLanguage();
  const text = SHELL_TEXTS[lang];
  const card = useRef<HTMLDivElement>(null);
  const here = MENU.findIndex((page) => page.key === current);
  const [to, setTo] = useState<number | null>(null);
  // A slow page: the card closes after a third of a second, before the sign "One moment…" comes (StatusHelpers, 0.6 s). A page that is there leaves with the menu anyway.
  const slow = useRef(0);
  useEffect(() => () => window.clearTimeout(slow.current), []);

  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape();
    };
    // A larger window has the full top bar again; on a turned phone the card would no longer fit as it was.
    const wide = window.matchMedia(`(min-width: ${barFrom(lang)}px)`), turned = window.matchMedia('(orientation: portrait)');
    wide.addEventListener('change', onClose);
    turned.addEventListener('change', onClose);
    document.addEventListener('keydown', escape);
    card.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = before;
      wide.removeEventListener('change', onClose);
      turned.removeEventListener('change', onClose);
      document.removeEventListener('keydown', escape);
    };
  }, [open, onClose, onEscape, lang]);

  return (
    <div className={barFrom(lang) === 1280 ? 'xl:hidden' : 'lg:hidden'} inert={!open}>
      <div aria-hidden className={css.veil} data-open={open} onClick={onEscape} />
      <div ref={card} id="site-menu" data-plane={here < 0 ? undefined : ''} className={css.card} data-open={open}>
        <nav aria-label={text.openMenu}>
          <ul className={css.rows}>
            {MENU.map(({ key, href }, i) => (
              <li key={key}>
                <Link
                  href={href}
                  aria-current={current === key ? 'page' : undefined}
                  className={css.row}
                  style={{ '--i': i } as CSSProperties}
                  // The page change itself has already taken this tap (travel.ts): the plane flies to the row. Without movement the link works as any link.
                  onClick={(event) => {
                    if (current === key) return onClose();
                    if (event.defaultPrevented && here >= 0) setTo(i);
                    window.clearTimeout(slow.current);
                    slow.current = window.setTimeout(onClose, 330);
                  }}
                >
                  <span className={css.art}>
                    <MenuArt page={key} />
                  </span>
                  {key === 'careers' ? text.careers : t.nav[key]}
                </Link>
              </li>
            ))}
            {here < 0 ? null : (
              <li aria-hidden className={css.plane} style={{ '--at': to ?? here } as CSSProperties} data-fly={to === null ? undefined : to > here ? 'down' : 'up'}>
                <WhitePlane />
              </li>
            )}
          </ul>
        </nav>
        <div className={css.foot}>
          <button type="button" onClick={onPress} className="btn btn-green">
            {word}
          </button>
          <a href={whatsappUrl('Salam Darul Safar, I have a question.')} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-sm">
            <WhatsAppIcon className="h-5 w-5 shrink-0 text-green" />
            {text.whatsappShort}
          </a>
          <a href={telHref} aria-label={`${text.call}: ${PHONE_DISPLAY}`} className="btn btn-line btn-sm">
            <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
            {text.callShort}
          </a>
        </div>
      </div>
    </div>
  );
}
