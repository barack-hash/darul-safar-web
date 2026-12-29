import type { Metadata, Viewport } from 'next';
import ToolsPage from '@/components/ToolsPage';

export const metadata: Metadata = {
  title: 'Travel tools',
  description: 'See the exchange rate, track a flight, see the time in Riyadh and Dubai, plan your days and count the cost.',
};

// The page starts with a bright morning: the browser bar of a phone takes the color of its top, as on Visas.
export const viewport: Viewport = { themeColor: '#fbfcfd' };

export default function ToolsRoutePage() {
  return <ToolsPage />;
}
