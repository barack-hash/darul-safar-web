"use client";

// DRAFT, NOT YET APPROVED. Waiting for the owner's answers and a legal review before the website goes live:
//   1. Who exactly can read a request: all staff, or only some of them?
//   2. How long are requests kept? Today nothing is removed by itself, so the text says "until we delete it".
//      Job applications are different: the portal deletes them by itself (owner, 30 December 2026).
//   3. Are the numbers ever used for news or offers? The text does not mention it, so it must not happen.
//   4. Who answers a request to delete, and how fast?
//   5. Must the page name the companies that run the website and the staff system, and the legal name of the agency?
import { Phone } from 'lucide-react';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { telHref, whatsappUrl } from '@/lib/site';

export default function PrivacyPage() {
  const { t } = useLanguage();
  const text = t.privacy;
  const parts = [
    { title: text.what.title, words: [text.what.text, text.what.never] },
    { title: text.jobs.title, words: [text.jobs.text, text.jobs.email, text.jobs.long] },
    { title: text.why.title, words: [text.why.text] },
    { title: text.who.title, words: [text.who.text, text.who.whatsapp] },
    { title: text.long.title, words: [text.long.text] },
    { title: text.phone.title, words: [text.phone.text] },
  ];

  return (
    <article className="wrap pb-20 pt-8 lg:pb-32 lg:pt-16">
      <h1 className="h-hero max-w-[18ch]">{text.title}</h1>
      <p className="mt-4 max-w-read text-lead text-ink-2">{text.intro}</p>

      <div className="mt-10 max-w-4xl lg:mt-16">
        {parts.map(({ title, words }) => (
          <section key={title} className="grid gap-x-10 gap-y-2 border-t border-line py-7 md:grid-cols-[14rem_1fr]">
            <h2 className="h-card">{title}</h2>
            <div className="grid max-w-read gap-3 text-ink-2">
              {words.map((word) => (
                <p key={word}>{word}</p>
              ))}
            </div>
          </section>
        ))}
        <section className="grid gap-x-10 gap-y-2 border-y border-line py-7 md:grid-cols-[14rem_1fr]">
          <h2 className="h-card">{text.remove.title}</h2>
          <div>
            <p className="max-w-read text-ink-2">{text.remove.text}</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a href={whatsappUrl(text.remove.message)} target="_blank" rel="noopener noreferrer" className="btn btn-green">
                <WhatsAppIcon className="h-6 w-6 shrink-0" />
                {text.remove.button}
              </a>
              <a href={telHref} className="btn btn-line">
                <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
                {t.contact.call}
              </a>
            </div>
          </div>
        </section>
        <p className="mt-6 text-muted">{text.updated}</p>
      </div>
    </article>
  );
}
