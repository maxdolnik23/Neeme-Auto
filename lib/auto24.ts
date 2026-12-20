import { slugify, type Car } from './car.ts';
import { carName, origin, story, tidy, warranty } from './polish.ts';
import { SITE } from './site.ts';

/**
 * Neeme's stock, read from the feed auto24 gives him for his own website: the page behind "Sõidukid" on the old nemm.ee
 * (SITE.auto24Url forwards to it). He posts a car on auto24 and it shows up here. Only this feed is read, never
 * auto24's public pages, which their terms forbid. Photos load straight from auto24, nothing is copied.
 * Every function throws when the answer isn't the feed, so a hiccup never looks like an empty lot (see lib/cars.ts).
 */
type Row = { url: string; make: string; model: string; engine: string; powerKw: number; arriving: boolean };

const text = (h = '') =>
  h.replace(/<br\s*\/?>|<p[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
const num = (s = '') => Number(s.replace(/\D/g, ''));
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function parseList(html: string): Row[] {
  if (!html.includes('class="vehicles_list"')) throw new Error('auto24: no car list in the answer');
  const soon = html.indexOf('class="arriving_vehicles"'); // "Saabuvad sõidukid": every row below this heading
  return [...html.matchAll(/<tr class="vehicles_list_row\d">([\s\S]*?)<\/tr>/g)].flatMap((m) => {
    const span = (c: string) => text(m[1].match(new RegExp(`<span class="-${c}">([^<]*)`))?.[1]);
    const url = text(m[1].match(/href="(https:\/\/www\.auto24\.ee\/api\/\w+\/details\/[^"]+)"/)?.[1]);
    return url ? [{ url, make: span('make'), model: span('model'), engine: span('engine'), powerKw: num(span('kw')), arriving: soon > -1 && m.index > soon }] : [];
  });
}

function fields(html: string) {
  const table = html.slice(html.indexOf('class="vehicle_details"'), html.indexOf('class="images"'));
  const rows = [...table.matchAll(/<td class="name"[^>]*>([\s\S]*?)<\/td>\s*<td class="value[^"]*"[^>]*>([\s\S]*?)<\/td>/g)];
  if (!rows.length) throw new Error('auto24: no car details in the answer');
  return Object.fromEntries(rows.map((m) => [text(m[1]).replace(/:$/, ''), text(m[2])]));
}

/**
 * The equipment list, then whatever Neeme typed after it. Short bits ("2 orig. võtit puldiga!") are equipment he wants seen,
 * from the first item that reads like a sentence on it is text.
 */
function equipment(raw: string) {
  const items = raw.split(/,\s+(?![^(]*\))/).map((s) => s.trim().replace(/,$/, '')).filter(Boolean);
  const own = items.findIndex((s) => /[.!]/.test(s.replace(/\([^)]*\)/g, '')));
  if (own < 0) return { list: items.map(upper), typed: [], rest: '' };
  const n = items.slice(own).findIndex((s) => s.split(/\s+/).length > 5 || /[.]$/.test(s));
  const end = n < 0 ? items.length : own + n;
  const typed = items.slice(own, end).map((s) => upper(s.replace(/!+$/, '')));
  return { list: [...items.slice(0, own).map(upper), ...typed], typed, rest: items.slice(end).join(', ') };
}

export function parseCar(html: string, row: Row): Car {
  const f = fields(html);
  const [month, year] = f['Esmane reg.'].includes('/') ? f['Esmane reg.'].split('/') : ['', f['Esmane reg.']];
  const price = [...f['Hind'].matchAll(/(\d[\d ]*) EUR/g)].at(-1)?.[1]; // the last one: a reduced price follows the old one
  const photos = [...html.matchAll(/class="vehicleImageDiv\d"><a\s+href="(https:[^"]+)"[\s\S]*?<img src="(https:[^"]+)"/g)];
  const { list, typed, rest } = equipment(f['Varustus'] ?? '');
  const model = row.model.replace(/\s+(19|20)\d\d$/, ''); // the page adds the year itself
  const mileage = num(f['Odomeetri näit'].split('\n')[0]);

  // "Muu": auto24's standard lines, then his own sentences. The stock number and the lot's address are not for buyers.
  const lines = (f['Muu'] ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
  const std = /^(Eestis arvel|ülevaatus kuni|Toodud riigist|Garantii kehtib kuni|Vahetuse võimalus|Komisjonimüük|Nr\.|Sõiduki asukoht)/;
  const line = (k: string) => lines.find((s) => s.startsWith(k))?.slice(k.length).replace(/^:?\s*/, '');
  const promise = line('Garantii kehtib kuni'), swap = line('Vahetuse võimalus');
  const text3 = story([...lines.filter((s) => !std.test(s)), rest], origin(line('Toodud riigist'), line('Eestis arvel') !== undefined), promise ? warranty(promise) : undefined);

  return {
    id: row.url.match(/details\/(\w+)/)![1], slug: slugify(`${row.make} ${model} ${year} ${mileage} km`), status: 'active', arriving: row.arriving, source: row.url,
    make: row.make, ...carName(model), engine: row.engine, powerKw: row.powerKw,
    year: Number(year), firstReg: month ? `${year}-${month}` : '', mileage,
    fuel: f['Kütus'], gearbox: f['Käigukast'].split(' ')[0], drive: f['Vedav sild'] ?? '', color: (f['Värvus'] ?? '').replace(/\s*met\./, ' metallik'),
    body: f['Liik'] === 'maastur' ? 'maastur' : /kaubik/.test(f['Keretüüp']) ? 'kaubik' : f['Keretüüp'],
    price: num(price), vatIncluded: /sisaldab KM/.test(f['Hind']), carTax: 0,
    inspectionUntil: f['Muu']?.match(/ülevaatus kuni ([\d.]+\d)/)?.[1],
    exchange: swap === undefined ? undefined : /^odavama sõiduki vastu ?\+ ?komp\.?$/i.test(swap) ? 'odavama sõiduki vastu + kompensatsioon' : swap || 'võimalik',
    exportPrice: num(f['Eksporthind']) || undefined, commission: line('Komisjonimüük') !== undefined || undefined,
    description: text3.description, tr: { ru: text3.ru, en: text3.en }, equipment: list, typed, flaws: [], tour: [],
    photos: photos.map((m) => m[1]), thumbs: photos.map((m) => m[2]),
    portals: { auto24: false, autoportaal: false }, createdAt: '', updatedAt: '', // the feed has no dates, so the page shows none
  };
}

async function get(url: string) {
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`auto24: ${res.status}`);
  return res.text();
}

/** Newest first (photo numbers only go up), cars that are still on their way last. */
export async function auto24Cars(): Promise<Car[]> {
  const rows = parseList(await get(SITE.auto24Url));
  const cars = await Promise.all(rows.map(async (r) => parseCar(await get(r.url), r)));
  const newest = (c: Car) => Math.max(0, ...c.photos.map((p) => num(p.split('/').at(-1))));
  return cars.filter((c) => c.price && c.year).sort((a, b) => Number(a.arriving) - Number(b.arriving) || newest(b) - newest(a));
}

/** auto24 translates the colour and the equipment itself; what Neeme typed stays Estonian. `n` = length of the Estonian list. */
export async function auto24Words(source: string, lang: 'ru' | 'en', n: number) {
  const f = fields(await get(source.replace('language=EST', lang === 'ru' ? 'language=RUS' : 'language=ENG')));
  const items = (f['Оборудование'] ?? f['Equipment'] ?? '').split(/,\s+(?![^(]*\))/).map((s) => upper(s.trim()));
  const color = (f['Цвет'] ?? f['Color'] ?? '').replace(/\s*мет\./, ' металлик').replace(/\s*met\./, ' metallic').replace('gray', 'grey').replace(/^темно\s*-?/, 'тёмно-').replace(/черн/, 'чёрн');
  return { color, equipment: items.length >= n ? items.slice(0, n) : [] };
}
