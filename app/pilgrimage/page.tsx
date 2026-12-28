import type { Metadata, Viewport } from 'next';
import PilgrimagePage from '@/components/PilgrimagePage';

export const metadata: Metadata = {
  title: 'Umrah',
  description: 'Plan your Umrah from Addis Ababa: visa, flights, hotel and transport. With a short guide and a packing list.',
};

// The page starts with a hall of pale stone: the browser bar of a phone takes the color of its top. The other pages keep the dark one (app/layout.tsx).
export const viewport: Viewport = { themeColor: '#fafbfa' };

export default function PilgrimageRoutePage() {
  return <PilgrimagePage />;
}
