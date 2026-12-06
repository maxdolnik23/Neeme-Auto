import { getCars } from '@/lib/cars';
import { buildFeed, PORTALS, type Portal } from '@/lib/feed';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

// /feeds/auto24.xml and /feeds/autoportaal.xml — the URLs each portal imports stock from.
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const portal = file.replace(/\.xml$/, '') as Portal;
  if (!file.endsWith('.xml') || !PORTALS.includes(portal)) return new Response('Not found', { status: 404 });
  return new Response(buildFeed(getCars(), portal, siteUrl()), {
    headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'no-store' },
  });
}
