"use client";

import { Phone } from 'lucide-react';
import LightCourt from '@/components/scene/LightCourt';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { telHref, whatsappUrl } from '@/lib/site';
import PackageTable from './pilgrimage/PackageTable';
import PackingList from './pilgrimage/PackingList';
import { HalqDrawing, IhramDrawing, SaiDrawing, TawafDrawing } from './pilgrimage/UmrahDrawings';
import ContactPanel from './ui/ContactPanel';

export default function PilgrimagePage() {
  const { t } = useLanguage();
  const text = t.umrah;
  const guide = [
    { ...text.guide.ihram, count: '', Drawing: IhramDrawing },
    { ...text.guide.tawaf, Drawing: TawafDrawing },
    { ...text.guide.sai, Drawing: SaiDrawing },
    { ...text.guide.halq, count: '', Drawing: HalqDrawing },
  ];

  return (
    <>
      <LightCourt>
        <div className="wrap relative pb-10 pt-2 lg:pb-16">
          <h1 className="h-hero max-w-[16ch]">{text.title}</h1>
          <p className="mt-3 max-w-md text-lead">{text.sub}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href={whatsappUrl(t.say.umrah)} target="_blank" rel="noopener noreferrer" className="btn btn-green">
              <WhatsAppIcon className="h-6 w-6 shrink-0" />
              {t.contact.whatsapp}
            </a>
            <a href={telHref} className="btn btn-line">
              <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
              {t.contact.call}
            </a>
          </div>
        </div>
      </LightCourt>

      <section className="wrap section">
        <h2 className="h-section">{text.packages.title}</h2>
        <p className="mt-2 max-w-read text-lead text-ink-2">{text.packages.sub}</p>
        <div className="mt-7 lg:mt-12">
          <PackageTable />
        </div>
      </section>

      <section className="border-t border-line">
        <div className="wrap section">
          <h2 className="h-section">{text.guide.title}</h2>
          <p className="mt-2 max-w-read text-lead text-ink-2">{text.guide.sub}</p>
          <ol className="mt-8 grid gap-10 md:grid-cols-2 md:gap-x-16 md:gap-y-14 lg:mt-14">
            {guide.map(({ title, text: words, count, Drawing }, i) => (
              <li key={title} className="grid grid-cols-[5rem_1fr] gap-5 sm:grid-cols-[7rem_1fr] sm:gap-8">
                <Drawing className="h-auto w-full text-green" />
                <div className="min-w-0">
                  <h3 className="h-card flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>
                      <span className="text-green-deep">{i + 1}.</span> {title}
                    </span>
                    {count ? <span className="rounded-full bg-green-soft px-3 py-1 text-small font-semibold text-green-deep">{count}</span> : null}
                  </h3>
                  <p className="mt-2 text-ink-2">{words}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="packing" className="scroll-mt-20 border-t border-line">
        <div className="wrap section">
          <h2 className="h-section">{text.packing.title}</h2>
          <p className="mb-6 mt-2 max-w-read text-lead text-ink-2">{text.packing.sub}</p>
          <PackingList />
        </div>
      </section>

      <ContactPanel title={text.ask.title} text={text.ask.text} message={t.say.umrah} />
    </>
  );
}
