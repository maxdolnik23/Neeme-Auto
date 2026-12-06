import type { Car } from './car';

export const PORTALS = ['auto24', 'autoportaal'] as const;
export type Portal = (typeof PORTALS)[number];

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const tag = (name: string, v: unknown, attrs = '') =>
  v === undefined || v === '' ? '' : `    <${name}${attrs}>${esc(v)}</${name}>\n`;

/** Cars this portal should list: for sale, ticked for that portal, and not demo data. */
export const carsFor = (cars: Car[], portal: Portal) =>
  cars.filter((c) => c.status === 'active' && !c.demo && c.portals[portal]);

/**
 * Stock feed the portal fetches on its own schedule. A car that leaves the feed
 * (sold, unticked, deleted) is removed from the portal on its next fetch.
 * ponytail: one neutral schema for both portals. Map field names to each portal's
 * own spec once auto24 (AllePal OÜ) and Autoportaal OÜ send their import docs.
 */
export function buildFeed(cars: Car[], portal: Portal, baseUrl: string): string {
  const abs = (p: string) => (p.startsWith('http') ? p : baseUrl.replace(/\/$/, '') + p);
  const items = carsFor(cars, portal)
    .map((c) => {
      const images = [...c.photos, ...c.tour.map((t) => t.src)]
        .map((p) => `      <image>${esc(abs(p))}</image>\n`)
        .join('');
      return (
        `  <vehicle id="${esc(c.id)}">\n` +
        tag('url', abs(`/autod/${c.slug}`)) +
        tag('make', c.make) +
        tag('model', c.model) +
        tag('variant', c.variant) +
        tag('year', c.year) +
        tag('first_registration', c.firstReg) +
        tag('mileage', c.mileage, ' unit="km"') +
        tag('fuel', c.fuel) +
        tag('gearbox', c.gearbox) +
        tag('drive', c.drive) +
        tag('body', c.body) +
        tag('engine', c.engine) +
        tag('power', c.powerKw, ' unit="kW"') +
        tag('color', c.color) +
        tag('price', c.price, ` currency="EUR" vat_included="${c.vatIncluded}"`) +
        tag('inspection_until', c.inspectionUntil) +
        tag('vin', c.vin) +
        tag('reg_number', c.regNr) +
        tag('description', c.description) +
        `    <equipment>\n${c.equipment.map((e) => `      <item>${esc(e)}</item>\n`).join('')}    </equipment>\n` +
        `    <images>\n${images}    </images>\n` +
        tag('updated', c.updatedAt) +
        `  </vehicle>\n`
      );
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<vehicles portal="${portal}" generated="${new Date().toISOString()}">\n${items}</vehicles>\n`;
}
