import { highlights } from './polish.ts';

export type Hotspot = { x: number; y: number; label: string }; // x,y = 0..1 of the photo
export type TourStop = { src: string; caption: string; hotspots: Hotspot[] };
export type Flaw = { label: string; photo?: string };
/** Optional translations of Neeme's Estonian text. `equipment` and `captions` follow the order of the Estonian lists. */
export type CarTr = { description?: string; rest?: string; equipment?: string[]; captions?: string[] }; // rest: sentences without a translation, in Estonian

export type Car = {
  id: string;
  slug: string;
  status: 'active' | 'sold';
  demo?: boolean; // stand-in data: never sent to the portals
  arriving?: boolean; // for sale, but not on the lot yet
  source?: string; // his auto24 advert, when the car comes from there
  make: string;
  model: string;
  variant: string;
  year: number;
  firstReg: string; // YYYY-MM
  mileage: number; // km
  fuel: string;
  gearbox: string;
  drive: string;
  body: string;
  engine: string;
  powerKw: number;
  color: string;
  price: number; // EUR
  vatIncluded: boolean;
  carTax: number; // yearly motor vehicle tax, EUR
  inspectionUntil?: string;
  vin?: string;
  regNr?: string;
  description: string;
  equipment: string[];
  typed?: string[]; // the items Neeme added to auto24's equipment list himself
  exchange?: string;
  exportPrice?: number; // EUR
  commission?: boolean; // sold for its owner
  flaws: Flaw[];
  photos: string[]; // exterior / general, first one is the cover
  thumbs?: string[]; // small versions, in the same order
  tour: TourStop[]; // captioned interior photos with equipment pins, shown after `photos`
  portals: { auto24: boolean; autoportaal: boolean };
  tr?: { ru?: CarTr; en?: CarTr };
  createdAt: string;
  updatedAt: string;
};

export const FUELS = ['bensiin', 'diisel', 'hübriid', 'pistikhübriid', 'elekter', 'bensiin + CNG', 'bensiin + LPG'];
export const GEARBOXES = ['automaat', 'manuaal'];
export const DRIVES = ['esivedu', 'tagavedu', 'nelikvedu'];
export const BODIES = ['luukpära', 'universaal', 'sedaan', 'maastur', 'mahtuniversaal', 'kupee', 'kabriolett', 'kaubik'];

export function slugify(s: string) {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '') // strip accents: ä -> a, š -> s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Buyers read dates the Estonian way: "märts 2019", "31.05.2027". Data and JSON-LD stay ISO.
export const fmtMonth = (ym?: string, locale = 'et-EE') =>
  ym && /^\d{4}-\d{2}$/.test(ym)
    ? new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-01T00:00:00Z`))
    : ym;
export const fmtDate = (ymd?: string) =>
  ymd && /^\d{4}-\d{2}-\d{2}$/.test(ymd)
    ? new Intl.DateTimeFormat('et-EE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ymd}T00:00:00Z`))
    : ymd;

export const title = (c: Pick<Car, 'make' | 'model'>) => `${c.make} ${c.model}`;
export const fullName = (c: Car) => [c.make, c.model, c.variant, c.year].filter(Boolean).join(' ');

/**
 * The car's own words in the page language, falling back to Estonian where there is no translation.
 * Interior hotspots may only name items from the car's equipment list (Neeme, 2026-12-10): any other pin is dropped.
 */
export function carText(c: Car, lang: 'et' | 'ru' | 'en') {
  const tr = lang === 'et' ? undefined : c.tr?.[lang];
  const eq = (e: string) => tr?.equipment?.[c.equipment.indexOf(e)]?.trim();
  const all = c.equipment.map((e) => ({ text: eq(e) || e, lang: eq(e) ? lang : ('et' as const) }));
  const best = c.source ? highlights(c.equipment, c.typed, lang) : []; // a hand-made page already has the short list
  return {
    description: tr?.description?.trim() || c.description,
    descLang: tr?.description?.trim() ? lang : ('et' as const),
    rest: tr?.description?.trim() ? tr.rest : undefined,
    equipment: best.length ? best : all,
    allEquipment: best.length ? all : [],
    tour: c.tour.map((s, i) => ({
      ...s,
      caption: tr?.captions?.[i]?.trim() || s.caption,
      hotspots: s.hotspots.filter((h) => c.equipment.includes(h.label)).map((h) => ({ ...h, label: eq(h.label) || h.label })),
    })),
  };
}
// Manual grouping (not toLocaleString) so server and browser render identical text.
const NBSP = String.fromCharCode(160); // no-break space
const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
export const km = (n: number) => `${group(n)}${NBSP}km`;
export const eur = (n: number) => `${group(n)}${NBSP}€`;
