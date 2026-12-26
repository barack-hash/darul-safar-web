import { findCard } from '@/lib/cards';
import { GOOGLE_WALLET_LINKS } from '@/lib/wallet-links';

// Short address for NFC cards: the Google Wallet link itself is too long for a chip.
// Android phones go to Google Wallet, every other phone to the normal card page.
export async function GET(request: Request, { params }: { params: Promise<{ person: string }> }) {
  const { person } = await params;
  if (!findCard(person)) return new Response('Not found', { status: 404 });
  const isAndroid = /Android/i.test(request.headers.get('user-agent') ?? '');
  const walletLink = Object.hasOwn(GOOGLE_WALLET_LINKS, person) ? GOOGLE_WALLET_LINKS[person] : undefined;
  const location = isAndroid && walletLink ? walletLink : `/card/${person}`;
  return new Response(null, {
    status: 302,
    headers: { Location: location, 'Cache-Control': 'no-store', Vary: 'User-Agent' }
  });
}
