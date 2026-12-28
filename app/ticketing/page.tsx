import type { Metadata, Viewport } from 'next';
import TicketingPage from '@/components/TicketingPage';

export const metadata: Metadata = {
  title: 'Air tickets',
  description: 'International air tickets from Addis Ababa. Tell us your trip and we send you the price on WhatsApp.',
};

// The page starts with a bright sky: the browser bar of a phone takes the color of its top. The pages with a dark top keep the dark one (app/layout.tsx).
export const viewport: Viewport = { themeColor: '#eff6fa' };

export default function TicketingRoutePage() {
  return <TicketingPage />;
}
