import am from '@/context/translations/am';
import ar from '@/context/translations/ar';
import om from '@/context/translations/om';

const WORDS: Record<string, unknown> = { am, ar, om };

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(WORDS).map((lang) => ({ lang }));
}

/** The words of one language, as plain data. The head of the page (app/layout.tsx) asks for them before the large files, so the page speaks sooner. */
export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  return Response.json(WORDS[(await params).lang]);
}
