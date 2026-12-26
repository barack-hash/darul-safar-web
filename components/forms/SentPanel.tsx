"use client";

import { CircleCheck, Loader2, MessageCircleWarning, Phone, RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { PHONE_DISPLAY, telHref, whatsappUrl } from '@/lib/site';
import type { SendState } from './requests';

type Props = { state: Exclude<SendState, 'idle'>; message: string; onRetry: (() => void) | null; onChange: () => void };

/** What the visitor reads after pressing the button. "We received your request" only when the server said so. */
export function SentPanel({ state, message, onRetry, onChange }: Props) {
  const { t } = useLanguage();
  const box = useRef<HTMLDivElement>(null);
  const text = t.sent[state];
  const saved = state === 'saved';

  useEffect(() => {
    box.current?.focus({ preventScroll: true });
    box.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  return (
    <div ref={box} tabIndex={-1} className="scroll-mt-28 rounded-2xl outline-none">
      <div role="status" className="flex flex-col items-start gap-4">
        <span className={`grid h-16 w-16 place-items-center rounded-full ${state === 'failed' ? 'bg-gold-soft text-gold-ink' : 'bg-green-soft text-green'}`}>
          {saved ? <CircleCheck className="h-8 w-8" aria-hidden /> : state === 'failed' ? <MessageCircleWarning className="h-8 w-8" aria-hidden /> : <Loader2 className="h-8 w-8 animate-spin" aria-hidden />}
        </span>
        <div>
          <h3 className="h-section">{text.title}</h3>
          <p className="mt-2 max-w-md text-ink-2">{text.text}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className={`btn ${saved ? 'btn-line' : 'btn-green'}`}>
          <WhatsAppIcon className={`h-6 w-6 shrink-0 ${saved ? 'text-green' : ''}`} />
          {t.sent.open}
        </a>
        <a href={telHref} className="btn btn-line">
          <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
          <span>
            <span className="sr-only">{t.contact.call} </span>
            <span dir="ltr" className="whitespace-nowrap">
              {PHONE_DISPLAY}
            </span>
          </span>
        </a>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-6">
        {state === 'failed' && onRetry ? (
          <button type="button" onClick={onRetry} className="inline-flex min-h-11 items-center gap-2 font-semibold text-green-deep underline decoration-2 underline-offset-4 hover:text-green">
            <RotateCcw className="h-5 w-5" aria-hidden />
            {t.sent.again}
          </button>
        ) : null}
        {state === 'opening' ? null : (
          <button type="button" onClick={onChange} className="inline-flex min-h-11 items-center font-semibold text-green-deep underline decoration-2 underline-offset-4 hover:text-green">
            {saved ? t.sent.another : t.sent.change}
          </button>
        )}
      </div>
    </div>
  );
}
