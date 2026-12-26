import type { Metadata } from 'next';
import { MapPin, UserPlus } from 'lucide-react';
import { CardPage, CardRow } from '@/components/card/CardPage';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import MiniCrossing from '@/components/scene/MiniCrossing';
import { SCENE_TEXTS } from '@/components/status/texts';
import { COMPANY_NAME } from '@/lib/cards';
import { MAP_PATH, OFFICE_ADDRESS, whatsappUrl } from '@/lib/site';
import BookNowButton from './BookNowButton';

// Opened by the "Tap at your own risk" NFC card in the office.
export const metadata: Metadata = {
  title: 'You tapped',
  description: `${COMPANY_NAME}, Addis Ababa`,
  robots: { index: false, follow: false }
};

export default function TapPage() {
  return (
    <CardPage
      scene={<MiniCrossing labels={SCENE_TEXTS.en} className="[--mini-h:15.5rem]" />}
      title="Warning: you may want to travel."
      text="You tapped at your own risk. We can help with the rest."
      action={<BookNowButton />}
    >
      <CardRow href={whatsappUrl()} icon={WhatsAppIcon} title="Message us on WhatsApp" />
      <CardRow href={MAP_PATH} icon={MapPin} title="Find our office" note={OFFICE_ADDRESS} />
      <CardRow href="/tap/contact.vcf" icon={UserPlus} title="Save our contact" />
    </CardPage>
  );
}
