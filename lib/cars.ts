import fs from 'node:fs';
import path from 'node:path';
import type { Car } from './car';

export * from './car';

// ponytail: JSON file store, fine for one admin on one server. Move to a DB (InsForge/Postgres) when deployed.
const FILE = path.join(process.cwd(), 'data', 'cars.json');

export function getCars(): Car[] {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8')) as Car[];
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw e; // a corrupt file must fail loudly, never be overwritten with []
  }
}

export const activeCars = () => getCars().filter((c) => c.status === 'active');
export const getCar = (slug: string) => getCars().find((c) => c.slug === slug);

export function saveCars(cars: Car[]) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(cars, null, 2));
  fs.renameSync(tmp, FILE); // atomic: a crash mid-write never leaves half a file
}
