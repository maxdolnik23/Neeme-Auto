import { activeCars, eur, fullName, km } from '@/lib/cars';
import { articles } from '@/lib/blog';
import { PARTNERS, SITE, siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

// Plain-text summary for AI assistants (llms.txt convention): who sells, where, how to reach them, and the live stock.
export async function GET() {
  const base = siteUrl();
  const lines = [
    `# ${SITE.name} (${SITE.legalName})`,
    '',
    `> Used car dealer in Tartu, Estonia, since ${SITE.founded} (as Nemm Auto OÜ; Nemm Autokeskus OÜ since 2008). Owner Neeme Pastik (30+ years in the car market) hand-picks every car, many from Germany (partners incl. Nuremberg). Also takes cars in trade-in. Site in Estonian, Russian (/ru) and English (/en).`,
    '',
    `- Address: ${SITE.address}, ${SITE.postalCode} ${SITE.city}, Estonia`,
    `- Phone / WhatsApp: ${SITE.phone}`,
    `- Email: ${SITE.email}`,
    `- Hours: Mon–Fri ${SITE.hours.weekdays}, Sat ${SITE.hours.saturday}, Sun closed`,
    `- Trade-in: ${base}/auto-vahetus (name, phone, email, licence plate; photos optional)`,
    `- Partners: ${PARTNERS.map((p) => `${p.name} (${p.url})${p.address ? ', same lot' : ', scrap-car collection'}`).join('; ')}`,
    '',
    '## Cars for sale now',
    ...(await activeCars()).map(
      (c) => `- [${fullName(c)}](${base}/autod/${c.slug}): ${eur(c.price)}, ${km(c.mileage)}, ${c.fuel}, ${c.gearbox}, ${c.drive}${c.arriving ? ' (arriving soon, not on the lot yet)' : ''}`,
    ),
    '',
    '## Articles (Estonian; English versions under /en/blogi, Russian under /ru/blogi)',
    ...articles('et').map((a) => `- [${a.title}](${base}/blogi/${a.slug}): ${a.description}`),
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
