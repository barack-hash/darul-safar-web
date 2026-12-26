"use client";

import { Car, FileText, Hotel, MessageCircleQuestion, Plane, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { whatsappUrl } from '@/lib/site';

type Kind = 'economy' | 'premium';

/** Economy and Premium side by side. On a phone, one at a time with a switch. No prices, stars, distances or promises. */
export default function PackageTable() {
  const { t } = useLanguage();
  const text = t.umrah.packages;
  const [kind, setKind] = useState<Kind>('economy');

  const rows: { icon: LucideIcon; name: string; economy: string; premium: string }[] = [
    { icon: FileText, name: text.visa, economy: text.visaText, premium: text.visaText },
    { icon: Plane, name: text.flights, economy: text.flightsText, premium: text.flightsText },
    { icon: Hotel, name: text.hotel, economy: text.hotelText, premium: text.hotelText },
    { icon: Car, name: text.transport, economy: text.transportEconomy, premium: text.transportPremium },
    { icon: MessageCircleQuestion, name: text.extra, economy: text.extraEconomy, premium: text.extraPremium },
  ];
  // On a phone only the chosen one is there.
  const column = (which: Kind) => (which === kind ? '' : 'max-lg:hidden');

  return (
    <div>
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-sunk p-1 ring-1 ring-line lg:hidden">
        {(['economy', 'premium'] as const).map((which) => (
          <button
            key={which}
            type="button"
            aria-pressed={kind === which}
            onClick={() => setKind(which)}
            className={`min-h-13 rounded-xl px-2 py-2 font-semibold leading-tight transition-colors ${kind === which ? 'bg-white text-green-deep shadow-card' : 'text-ink-2'}`}
          >
            {text[which]}
          </button>
        ))}
      </div>

      <p className="mt-5 text-ink-2 lg:hidden">{text[`${kind}Text`]}</p>
      <table className="mt-2 w-full border-collapse text-start lg:mt-0">
        <thead>
          <tr className="border-b-2 border-green align-bottom max-lg:sr-only">
            <th scope="col" className="w-1/4">
              <span className="sr-only">{text.title}</span>
            </th>
            {(['economy', 'premium'] as const).map((which) => (
              <th key={which} scope="col" className={`pb-5 pe-6 text-start font-normal lg:w-[37.5%] ${column(which)}`}>
                <span className="h-section block">{text[which]}</span>
                <span className="mt-1 block text-ink-2">{text[`${which}Text`]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ icon: Icon, name, economy, premium }) => (
            <tr key={name} className="border-b border-line align-top">
              <th scope="row" className="w-2/5 py-4 pe-4 text-start font-semibold lg:w-auto">
                <span className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-green" strokeWidth={1.75} aria-hidden />
                  <span className="min-w-0">{name}</span>
                </span>
              </th>
              <td className={`py-4 pe-6 text-ink-2 [overflow-wrap:anywhere] ${column('economy')}`}>
                {economy}
              </td>
              <td className={`py-4 pe-6 text-ink-2 [overflow-wrap:anywhere] ${column('premium')}`}>
                {premium}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-6 lg:ms-[25%] lg:grid lg:grid-cols-2 lg:gap-6">
        {(['economy', 'premium'] as const).map((which) => (
          <a key={which} href={whatsappUrl(t.say[which])} target="_blank" rel="noopener noreferrer" className={`btn btn-line w-full ${column(which)}`}>
            <WhatsAppIcon className="h-6 w-6 shrink-0 text-green" />
            {which === 'economy' ? text.askEconomy : text.askPremium}
          </a>
        ))}
      </div>
      <p className="mt-6 max-w-2xl text-ink-2">{text.note}</p>
    </div>
  );
}
