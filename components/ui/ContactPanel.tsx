"use client";

import { Phone } from 'lucide-react';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { telHref, whatsappUrl } from '@/lib/site';

type ContactPanelProps = {
  title: string;
  text?: string;
  /** First line of the WhatsApp message. */
  message: string;
  /** The page has another main button, so this one stays quiet. */
  quiet?: boolean;
};

/** The end of a page: write or call. Light, because the dark footer follows. */
export default function ContactPanel({ title, text, message, quiet = false }: ContactPanelProps) {
  const { t } = useLanguage();
  return (
    <section className="border-t border-line bg-sunk">
      <div className="wrap grid gap-6 py-12 lg:grid-cols-[1fr_auto] lg:items-center lg:py-16">
        <div className="max-w-2xl">
          <h2 className="h-section">{title}</h2>
          {text ? <p className="mt-2 max-w-read text-lead text-ink-2">{text}</p> : null}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className={`btn ${quiet ? 'btn-line' : 'btn-green'}`}>
            <WhatsAppIcon className={`h-6 w-6 shrink-0 ${quiet ? 'text-green' : ''}`} />
            {t.contact.whatsapp}
          </a>
          <a href={telHref} className="btn btn-line">
            <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
            {t.contact.call}
          </a>
        </div>
      </div>
    </section>
  );
}
