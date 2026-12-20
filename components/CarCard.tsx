import Image from 'next/image';
import Link from 'next/link';
import { eur, fullName, km, title, type Car } from '@/lib/car';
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
          <Image src={car.photos[0]} alt={fullName(car)} fill sizes="(max-width: 860px) 100vw, 50vw" priority={priority} unoptimized={car.photos[0].startsWith('http')} />
        )}
        {!car.photos[0] && <img className="ph" src="/brand/nemm-logo.png" alt="" />}
        {inside && <Image className="inside" src={inside} alt="" fill sizes="(max-width: 860px) 100vw, 50vw" />}
        {(car.status === 'sold' || car.arriving) && <span className="pill card-tag">{car.arriving ? d.arriving : d.sold}</span>}
      </div>
      <div className="card-body">
        <H className="card-h">{title(car)} {car.variant}</H>
        <p className="price">{eur(car.price)}</p>
        {car.vatIncluded && <p className="vat">{d.vatShort}</p>}
        <p className="spec">
          {car.year} · {km(car.mileage)} · {tv(lang, car.gearbox)} · {tv(lang, car.fuel)} · {tv(lang, car.drive)}
        </p>
      </div>
    </Link>
  );
}
