export type Hotspot = { x: number; y: number; label: string }; // x,y = 0..1 of the photo
export type TourStop = { src: string; caption: string; hotspots: Hotspot[] };
export type Flaw = { label: string; photo?: string };

export type Car = {
  id: string;
  slug: string;
  status: 'active' | 'sold';
  demo?: boolean; // stand-in data: never sent to the portals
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
  flaws: Flaw[];
  photos: string[]; // exterior / general, first one is the cover
  tour: TourStop[]; // interior tour, in order
  portals: { auto24: boolean; autoportaal: boolean };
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
export const fmtMonth = (ym?: string) =>
  ym && /^\d{4}-\d{2}$/.test(ym)
    ? new Intl.DateTimeFormat('et-EE', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-01T00:00:00Z`))
    : ym;
export const fmtDate = (ymd?: string) =>
  ymd && /^\d{4}-\d{2}-\d{2}$/.test(ymd)
    ? new Intl.DateTimeFormat('et-EE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ymd}T00:00:00Z`))
    : ymd;

export const title = (c: Pick<Car, 'make' | 'model'>) => `${c.make} ${c.model}`;
// Manual grouping (not toLocaleString) so server and browser render identical text.
const NBSP = String.fromCharCode(160); // no-break space
const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
export const km = (n: number) => `${group(n)}${NBSP}km`;
export const eur = (n: number) => `${group(n)}${NBSP}€`;
