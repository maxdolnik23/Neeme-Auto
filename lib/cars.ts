import fs from 'node:fs';
import path from 'node:path';
import { unstable_cache } from 'next/cache';
import { auto24Cars, auto24Words } from './auto24';
import type { Car } from './car';

export * from './car';

// ponytail: JSON file store, fine for one admin on one server. Move to a DB (InsForge/Postgres) when deployed.
const FILE = path.join(process.cwd(), 'data', 'cars.json');

/** Cars typed in by hand. What visitors see is activeCars(). */
export function getCars(): Car[] {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8')) as Car[];
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw e; // a corrupt file must fail loudly, never be overwritten with []
  }
}

// Read again after 30 minutes, while the visitor who triggers it still gets the last good list.
const auto24 = unstable_cache(auto24Cars, ['auto24-cars-2'], { revalidate: 1800 });
const words = unstable_cache(auto24Words, ['auto24-words-2'], { revalidate: 86400 });

const hasPhoto = (c: Car) => c.photos.length > 0;

/**
 * Everything for sale: Neeme's auto24 adverts plus real cars typed in by hand. A hand-made page (pins, captions, translations)
 * replaces the same car's advert but takes its price and mileage, and goes when the advert goes.
 * A car shows once it has a photo (Max, 2026-12-21): Neeme adds one on auto24 and the car appears by itself.
 * If auto24 can't be read and nothing is cached, only the hand-made cars show, next to a link to his auto24 page.
 */
export async function activeCars(): Promise<Car[]> {
  const own = getCars().filter((c) => c.status === 'active');
  const live = await auto24().catch((e) => { console.error(e); return null; });
  if (!live) return own.filter(hasPhoto);
  const same = (a: Car, b: Car) => a.make === b.make && a.firstReg === b.firstReg && a.powerKw === b.powerKw;
  return [
    ...own.filter((c) => !c.demo && !live.some((x) => same(c, x))),
    ...live.map((x) => {
      const mine = own.find((c) => same(c, x));
      return mine ? { ...mine, price: x.price, vatIncluded: x.vatIncluded, mileage: x.mileage, arriving: x.arriving, exchange: x.exchange, exportPrice: x.exportPrice, createdAt: '', updatedAt: '' } : x;
    }),
  ].filter(hasPhoto);
}

export async function getCar(slug: string, lang: 'et' | 'ru' | 'en' = 'et'): Promise<Car | undefined> {
  const car = (await activeCars()).find((c) => c.slug === slug) ?? getCars().find((c) => c.slug === slug && c.status === 'sold');
  if (!car?.source || lang === 'et') return car;
  const w = await words(car.source, lang, car.equipment.length).catch(() => null); // no translation: Estonian, marked as such
  return w ? { ...car, color: w.color || car.color, tr: { [lang]: { ...car.tr?.[lang], equipment: w.equipment } } } : car;
}

export function saveCars(cars: Car[]) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(cars, null, 2));
  fs.renameSync(tmp, FILE); // atomic: a crash mid-write never leaves half a file
}
