import type { Metadata } from 'next';
import ToolsPage from '@/components/ToolsPage';

export const metadata: Metadata = {
  title: 'Travel tools',
  description: 'See the exchange rate, track a flight, see the time in Riyadh and Dubai, plan your days and count the cost.',
};

export default function ToolsRoutePage() {
  return <ToolsPage />;
}
