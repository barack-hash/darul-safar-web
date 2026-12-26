import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import { COMPANY_NAME } from '@/lib/cards';

type CardPageProps = {
  /** The picture at the top: the live little sea, or its still version. */
  scene: ReactNode;
  title: string;
  text: string;
  /** The one main button. */
  action: ReactNode;
  /** The other ways, as CardRow. */
  children: ReactNode;
};

/** What an NFC card opens: made for a phone held in one hand. On a computer it stands as a card in the middle of the page. */
export function CardPage({ scene, title, text, action, children }: CardPageProps) {
  return (
    <div dir="ltr" lang="en" className="mx-auto w-full max-w-md md:my-12">
      <article className="overflow-hidden bg-white md:rounded-3xl md:shadow-card md:ring-1 md:ring-line">
        <header className="on-dark bg-[linear-gradient(#03110f,var(--color-night))] text-center text-white">
          {scene}
          <div className="px-5 pb-8 pt-4">
            <p className="text-[15px] font-semibold text-gold-light">{COMPANY_NAME}</p>
            <h1 className="h-hero mt-2 text-balance !text-[2.125rem]">{title}</h1>
            <p className="mx-auto mt-2 max-w-sm text-balance text-lg leading-snug text-white/90">{text}</p>
            <div className="mt-6">{action}</div>
          </div>
        </header>
        <ul className="divide-y divide-line px-5 pb-6 pt-2 md:pb-4">{children}</ul>
      </article>
    </div>
  );
}

type CardRowProps = { href: string; icon: LucideIcon | ComponentType<{ className?: string }>; title: string; note?: string };

/** One more way to reach the office: the whole line can be pressed. */
export function CardRow({ href, icon: Icon, title, note }: CardRowProps) {
  return (
    <li>
      <a href={href} className="group -mx-2 flex min-h-[4.5rem] items-center gap-4 rounded-2xl px-2 py-3 transition-colors hover:bg-sunk active:bg-sunk">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-green-soft text-green" aria-hidden>
          <Icon className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[1.0625rem] font-semibold leading-snug [overflow-wrap:anywhere]">{title}</span>
          {note ? <span className="block text-[15px] leading-snug text-ink-2">{note}</span> : null}
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-green transition-transform group-hover:translate-x-0.5" aria-hidden />
      </a>
    </li>
  );
}
