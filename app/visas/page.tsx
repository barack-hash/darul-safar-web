import type { Metadata, Viewport } from 'next';
import VisaPage from '@/components/VisaPage';

export const metadata: Metadata = {
  title: 'Visas',
  description: 'See which papers you need for your visa, and ask our office in Addis Ababa for help on WhatsApp.',
};

// The page starts with a bright morning: the browser bar of a phone takes the color of its top, as on Air tickets.
export const viewport: Viewport = { themeColor: '#fbfcfd' };

export default function VisasRoutePage() {
  return <VisaPage />;
}
