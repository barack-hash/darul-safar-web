"use client";

import { CircleAlert, Phone, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { telHref, whatsappUrl } from '@/lib/site';
import { FORM_TEXTS } from './texts';
import { BROKE_TEXTS } from './texts-small';

/** Under a form that could not be sent. `message` is the ready WhatsApp text, so nobody has to type it twice. */
export function FormProblem({ message, onRetry }: { message?: string; onRetry: () => void }) {
  const { lang, t } = useLanguage();
  const [offline, setOffline] = useState(false);
  const text = FORM_TEXTS[lang];
  const Icon = offline ? WifiOff : CircleAlert;

  useEffect(() => {
    const look = () => setOffline(!navigator.onLine);
    look();
    window.addEventListener('online', look);
    window.addEventListener('offline', look);
    return () => {
      window.removeEventListener('online', look);
      window.removeEventListener('offline', look);
    };
  }, []);

  return (
    <div role="alert" className="rounded-2xl bg-gold-soft p-5 text-ink">
      <p className="flex items-center gap-2 font-semibold">
        <Icon className="h-5 w-5 shrink-0 text-gold-ink" aria-hidden />
        {text.title}
      </p>
      <p className="mt-1 text-ink-2">{offline ? text.offline : text.text}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={onRetry} className="btn btn-green btn-sm">
          {BROKE_TEXTS[lang].again}
        </button>
        <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-sm">
          <WhatsAppIcon className="h-5 w-5 shrink-0 text-green" />
          {t.contact.whatsapp}
        </a>
        <a href={telHref} className="btn btn-line btn-sm">
          <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
          {t.contact.call}
        </a>
      </div>
    </div>
  );
}
