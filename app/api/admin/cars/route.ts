import { NextResponse } from 'next/server';
import { getCars, saveCars, slugify, type Car } from '@/lib/cars';
import type { CarTr } from '@/lib/car';
import { adminOnly } from '@/lib/guard';
import { pingIndexNow } from '@/lib/indexnow';

const str = (v: unknown, max = 200) => String(v ?? '').trim().slice(0, max);
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const isPath = (p: unknown) => typeof p === 'string' && /^\/(cars|uploads)\/[\w./-]+$/.test(p) && !p.includes('..');

/** Optional translation: lists follow the Estonian equipment and tour order; nothing kept when all of it is empty. */
function trOf(v: unknown, eq: number, tour: number): CarTr | undefined {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const list = (a: unknown, n: number) => (Array.isArray(a) ? a.slice(0, n).map((x) => str(x, 80)) : []);
  const t = { description: str(o.description, 5000), equipment: list(o.equipment, eq), captions: list(o.captions, tour) };
  return t.description || [...t.equipment, ...t.captions].some(Boolean) ? t : undefined;
}

/** Whitelists and normalises what the editor sends, so only known fields reach the store. */
function clean(input: Record<string, unknown>, existing?: Car): Car {
  const now = new Date().toISOString();
  const make = str(input.make, 40);
  const model = str(input.model, 60);
  const year = num(input.year);
  const tour = Array.isArray(input.tour) ? input.tour : [];
  return {
    id: existing?.id ?? crypto.randomUUID().slice(0, 8),
    slug: existing?.slug ?? '',
    status: input.status === 'sold' ? 'sold' : 'active',
    demo: existing?.demo && input.demo !== false ? true : undefined,
    make,
    model,
    variant: str(input.variant, 80),
    year,
    firstReg: str(input.firstReg, 7),
    mileage: num(input.mileage),
    fuel: str(input.fuel, 30),
    gearbox: str(input.gearbox, 20),
    drive: str(input.drive, 20),
    body: str(input.body, 30),
    engine: str(input.engine, 60),
    powerKw: num(input.powerKw),
    color: str(input.color, 40),
    price: num(input.price),
    vatIncluded: Boolean(input.vatIncluded),
    carTax: num(input.carTax),
    inspectionUntil: str(input.inspectionUntil, 10) || undefined,
    vin: str(input.vin, 17).toUpperCase() || undefined,
    regNr: str(input.regNr, 12).toUpperCase() || undefined,
    description: str(input.description, 5000),
    equipment: (Array.isArray(input.equipment) ? input.equipment : []).map((e) => str(e, 80)).filter(Boolean).slice(0, 80),
    flaws: (Array.isArray(input.flaws) ? input.flaws : [])
      .map((f: { label?: unknown; photo?: unknown }) => ({ label: str(f?.label, 200), photo: isPath(f?.photo) ? (f.photo as string) : undefined }))
      .filter((f) => f.label),
    photos: (Array.isArray(input.photos) ? input.photos : []).filter(isPath) as string[],
    tour: tour
      .filter((t: { src?: unknown }) => isPath(t?.src))
      .map((t: { src: string; caption?: unknown; hotspots?: unknown }) => ({
        src: t.src,
        caption: str(t.caption, 80),
        hotspots: (Array.isArray(t.hotspots) ? t.hotspots : [])
          .map((h: { x?: unknown; y?: unknown; label?: unknown }) => ({
            x: Math.min(1, Math.max(0, num(h?.x))),
            y: Math.min(1, Math.max(0, num(h?.y))),
            label: str(h?.label, 60),
          }))
          .filter((h) => h.label)
          .slice(0, 6),
      })),
    portals: {
      auto24: Boolean((input.portals as Car['portals'])?.auto24),
      autoportaal: Boolean((input.portals as Car['portals'])?.autoportaal),
    },
    tr: undefined,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export async function POST(req: Request) {
  const stop = adminOnly(req);
  if (stop) return stop;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const cars = getCars();
  const idx = cars.findIndex((c) => c.id === body.id);
  const car = clean(body, idx >= 0 ? cars[idx] : undefined);
  const tr = (body.tr ?? {}) as Record<string, unknown>;
  const ru = trOf(tr.ru, car.equipment.length, car.tour.length), en = trOf(tr.en, car.equipment.length, car.tour.length);
  car.tr = ru || en ? { ru, en } : undefined;
  if (!car.make || !car.model || !car.year || !car.price) {
    return NextResponse.json({ error: 'Mark, mudel, aasta ja hind on kohustuslikud.' }, { status: 400 });
  }
  if (!car.slug) {
    const base = slugify(`${car.make} ${car.model} ${car.year}`);
    car.slug = cars.some((c) => c.slug === base) ? `${base}-${car.id}` : base;
  }
  if (idx >= 0) cars[idx] = car;
  else cars.unshift(car);
  saveCars(cars);
  await pingIndexNow([`/autod/${car.slug}`, '/', '/sitemap.xml']);
  return NextResponse.json(car);
}

export async function DELETE(req: Request) {
  const stop = adminOnly(req);
  if (stop) return stop;
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  const cars = getCars();
  const next = cars.filter((c) => c.id !== id);
  if (next.length === cars.length) return NextResponse.json({ error: 'Autot ei leitud.' }, { status: 404 });
  saveCars(next);
  const gone = cars.find((c) => c.id === id)!;
  await pingIndexNow([`/autod/${gone.slug}`, '/']); // search engines drop the page sooner
  return NextResponse.json({ ok: true });
}
