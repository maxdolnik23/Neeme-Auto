import Image from 'next/image';
import Link from 'next/link';
import { eur, km, title, type Car } from '@/lib/car';
import { href, t, tv, type Lang } from '@/lib/i18n';

/** Hovering a card swaps the exterior for the first interior photo: a peek inside before the click. */
export default function CarCard({ car, lang, priority = false, reveal = true, h = 'h3' }: { car: Car; lang: Lang; priority?: boolean; reveal?: boolean; h?: 'h2' | 'h3' }) {
  const H = h;
  const inside = car.tour[0]?.src;
  const d = t(lang).car;
  return (
    <Link href={href(lang, `/autod/${car.slug}`)} className={reveal ? 'card rv' : 'card'}>
      <div className="card-media">
        {car.photos[0] && (
          <Image src={car.photos[0]} alt={`${title(car)} ${car.variant} ${car.year}`} fill sizes="(max-width: 860px) 100vw, 50vw" priority={priority} />
        )}
        {inside && <Image className="inside" src={inside} alt="" fill sizes="(max-width: 860px) 100vw, 50vw" />}
        {car.status === 'sold' && <span className="pill card-tag">{d.sold}</span>}
      </div>
      <div className="card-body">
        <p className="label" style={{ gridColumn: '1 / -1', marginBottom: 6 }}>
          {car.year} · {km(car.mileage)} · {tv(lang, car.gearbox)}
        </p>
        <H className="card-h">
          {title(car)} <span className="serif muted">{car.variant}</span>
        </H>
        <p className="price">{eur(car.price)}</p>
        <p className="meta">{tv(lang, car.fuel)} · {tv(lang, car.drive)}</p>
        <p className="meta right">{car.vatIncluded ? d.vatIn.replace(/[()]/g, '') : d.vatOut.replace(/[()]/g, '')}</p>
      </div>
    </Link>
  );
}
