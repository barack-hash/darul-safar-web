"use client";

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { LogoLockup } from '@/components/brand/LogoLockup';
import { LanguagePicker } from './LanguagePicker';
import css from './menu.module.css';
import { barFrom, MENU, type MenuKey } from './pages';
import { SHELL_TEXTS } from './shell-texts';

type HeaderProps = {
  current: MenuKey | null;
  /** Over the picture at the top of a page: no background. White letters on the dark pictures, dark letters on the light top of the home page, the Umrah page, the Air tickets page, the Visas page and the Tools page. */
  over: boolean;
  menuOpen: boolean;
  onMenu: () => void;
  /** The main button: "Book Now", or on a page with its own form "Ask for a price". */
  word: string;
  /** Every word the main button can show. The button is always as wide as the longest, so the menu words and the language button stand at the same place on every page. */
  words: readonly string[];
  /** Only an outline while the page shows another main button: the one on the top picture, or the one of the form. */
  quiet: boolean;
  onPress: () => void;
};

export function Header({ current, over, menuOpen, onMenu, word, words, quiet, onPress }: HeaderProps) {
  const { lang, t } = useLanguage();
  const text = SHELL_TEXTS[lang];
  // Written out in full, because the styles are collected from the words in this file.
  const late = barFrom(lang) === 1280, room = late ? 'px-2 after:inset-x-2' : 'px-2 after:inset-x-2 xl:px-4 xl:after:inset-x-4';
  // The home page, the Umrah page, the Air tickets page, the Visas page and the Tools page start with a light day; the other pages with a dark picture.
  const sky = over && (current === 'home' || current === 'pilgrimage' || current === 'ticketing' || current === 'visas' || current === 'tools'), dark = over && !sky;
  // On the home page the white bar comes in at once, not softly: the dark wings of the logo in the picture must never show through behind the menu words. It still leaves softly at the top.
  // The Air tickets page, the Visas page and the Tools page do the same: there the form or the tool comes up under the menu at once.
  const hover = sky ? 'hover:bg-white/60' : dark ? 'hover:bg-white/15' : 'hover:bg-sunk';
  return (
    <header
      data-top-bar
      className={`fixed inset-x-0 top-0 z-50 transition-colors ${(current === 'home' || current === 'ticketing' || current === 'visas' || current === 'tools') && !over ? 'duration-0' : 'duration-300'} ${dark ? 'on-dark text-white' : sky ? 'text-ink' : 'border-b border-line bg-white text-ink'} ${over ? 'border-b border-transparent' : ''}`}
    >
      {dark ? <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#04231c]/75 to-transparent lg:h-36 lg:from-[#04231c]/85" /> : null}
      <div className="wrap relative flex h-16 items-center justify-between gap-3 max-[359px]:gap-1 lg:h-20">
        <Link href="/" className={`flex min-h-11 items-center ${dark ? 'text-white' : 'text-green'}`} aria-label="Darul Safar">
          <LogoLockup size={36} className="h-9 w-auto max-[359px]:h-7 lg:h-11" />
        </Link>

        <nav className={late ? 'hidden xl:block' : 'hidden lg:block'} aria-label={text.openMenu}>
          <ul className="flex items-center gap-1">
            {MENU.filter((page) => page.key !== 'home').map(({ key, href }) => (
              <li key={key}>
                <Link
                  href={href}
                  aria-current={current === key ? 'page' : undefined}
                  className={`relative flex min-h-11 items-center whitespace-nowrap rounded-full text-body font-semibold transition-colors ${room} ${hover} ${current === key ? `after:absolute after:bottom-1 after:h-[3px] after:rounded-full ${dark ? 'after:bg-white' : 'text-green-deep after:bg-green'}` : ''}`}
                >
                  {key === 'careers' ? text.careers : t.nav[key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 lg:gap-3">
          <LanguagePicker light={dark} />
          <button type="button" onClick={onPress} className={`btn btn-sm whitespace-nowrap !hidden lg:!inline-flex ${dark ? 'btn-glass' : quiet ? 'btn-line' : 'btn-green'}`}>
            <span className="grid text-center">
              {words.map((one) => (
                <span key={one} data-bar-word={one === word ? '' : undefined} aria-hidden={one === word ? undefined : true} className={`col-start-1 row-start-1 ${one === word ? '' : 'invisible'}`}>
                  {one}
                </span>
              ))}
            </span>
          </button>
          <button
            type="button"
            data-menu-button
            onClick={onMenu}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? 'site-menu' : undefined}
            aria-label={menuOpen ? text.closeMenu : text.openMenu}
            className={`-me-2 grid h-12 w-12 place-items-center rounded-full ${late ? 'xl:hidden' : 'lg:hidden'} ${hover}`}
          >
            {/* three lines that turn into an X, and back */}
            <span aria-hidden className={css.lines} data-open={menuOpen || undefined}>
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
