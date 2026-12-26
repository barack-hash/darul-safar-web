import type { Metadata } from 'next';
import PilgrimagePage from '@/components/PilgrimagePage';

export const metadata: Metadata = {
  title: 'Umrah',
  description: 'Plan your Umrah from Addis Ababa: visa, flights, hotel and transport. With a short guide and a packing list.',
};

export default function PilgrimageRoutePage() {
  return <PilgrimagePage />;
}
