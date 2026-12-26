import type { Metadata } from 'next';
import TicketingPage from '@/components/TicketingPage';

export const metadata: Metadata = {
  title: 'Air tickets',
  description: 'International air tickets from Addis Ababa. Tell us your trip and we send you the price on WhatsApp.',
};

export default function TicketingRoutePage() {
  return <TicketingPage />;
}
