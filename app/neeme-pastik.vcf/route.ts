import { SITE, siteUrl } from '@/lib/site';

// "Salvesta kontakt": a vCard, so a buyer's phone (and WhatsApp, which shows phone contacts by name) lists
// Neeme as "Neeme Pastik Nemm Autokeskus". A wa.me link cannot save a contact by itself.
// N carries the whole name (given "Neeme Pastik", family "Nemm Autokeskus") because iPhones build the shown name from N, not FN.
const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1');

export function GET() {
  const card = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${esc(SITE.name)};${esc(SITE.owner)};;;`,
    `FN:${esc(`${SITE.owner} ${SITE.name}`)}`,
    `ORG:${esc(SITE.legalName)}`,
    'TITLE:Tegevjuht',
    `TEL;TYPE=CELL,VOICE:${SITE.phone.replace(/\s/g, '')}`,
    `EMAIL;TYPE=WORK:${SITE.email}`,
    `ADR;TYPE=WORK:;;${esc(SITE.address)};${SITE.city};;${SITE.postalCode};Eesti`,
    `URL:${siteUrl()}`,
    'END:VCARD',
    '',
  ].join('\r\n');
  return new Response(card, {
    headers: {
      'content-type': 'text/vcard; charset=utf-8',
      'content-disposition': 'attachment; filename="neeme-pastik-nemm-autokeskus.vcf"',
      'cache-control': 'public, max-age=86400',
    },
  });
}
