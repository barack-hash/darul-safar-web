import type { Metadata } from 'next';
import VisaPage from '@/components/VisaPage';

export const metadata: Metadata = {
  title: 'Visas',
  description: 'See which papers you need for your visa, and ask our office in Addis Ababa for help on WhatsApp.',
};

export default function VisasRoutePage() {
  return <VisaPage />;
}
