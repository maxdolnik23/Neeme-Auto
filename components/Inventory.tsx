'use client';
import { useMemo, useState } from 'react';
import CarCard from './CarCard';
import type { Car } from '@/lib/car';
import { t, tv, type Lang } from '@/lib/i18n';

const SORTS = {
  new: (a: Car, b: Car) => b.createdAt.localeCompare(a.createdAt),
  cheap: (a: Car, b: Car) => a.price - b.price,
  dear: (a: Car, b: Car) => b.price - a.price,
  km: (a: Car, b: Car) => a.mileage - b.mileage,
  year: (a: Car, b: Car) => b.year - a.year,
};
type SortKey = keyof typeof SORTS;

/** `children` is an extra card after the cars. Filters only appear once there is something to filter. */
export default function Inventory({ cars, lang, children }: { cars: Car[]; lang: Lang; children?: React.ReactNode }) {
  const d = t(lang).cars;
  const [body, setBody] = useState<string>('');
  const [sort, setSort] = useState<SortKey>('new');
  const [touched, setTouched] = useState(false); // after the first filter/sort, cards appear instantly
  const bodies = useMemo(() => [...new Set(cars.map((c) => c.body))].sort(), [cars]);
  const shown = useMemo(() => cars.filter((c) => !body || c.body === body).sort(SORTS[sort]), [cars, body, sort]);

  return (
    <>
      {cars.length > 3 && <div className="filters" style={{ marginBottom: 28 }}>
        <button className="chip" aria-pressed={!body} onClick={() => (setBody(''), setTouched(true))}>
          {d.all}<sup>{cars.length}</sup>
        </button>
        {bodies.map((b) => (
          <button key={b} className="chip" aria-pressed={body === b} onClick={() => (setBody(b), setTouched(true))}>
            {tv(lang, b)}<sup>{cars.filter((c) => c.body === b).length}</sup>
          </button>
        ))}
        <select className="sort" style={{ marginLeft: 'auto' }} value={sort} onChange={(e) => (setSort(e.target.value as SortKey), setTouched(true))} aria-label={d.sortLabel}>
          {(Object.keys(SORTS) as SortKey[]).map((k) => (
            <option key={k} value={k}>{d.sorts[k]}</option>
          ))}
        </select>
      </div>}
      {shown.length ? (
        <div className="grid">
          {shown.map((c, i) => <CarCard key={c.id} car={c} lang={lang} priority={i === 0} reveal={!touched} h="h2" />)}
          {children}
        </div>
      ) : (
        <p className="empty">{d.empty}</p>
      )}
    </>
  );
}
