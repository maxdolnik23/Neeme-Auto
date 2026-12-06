import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import InteriorTour from '@/components/InteriorTour';
import BookingForm from '@/components/BookingForm';
import CarCard from '@/components/CarCard';
import TradeIn from '@/components/TradeIn';
import { Actions } from '@/components/Contact';
import { activeCars, eur, fmtDate, fmtMonth, getCar, km, title } from '@/lib/cars';
import { DATE_LOCALE, alternates, href, t, tv, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ lang: Lang; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const car = getCar(slug);
  if (!car) return { title: t(lang).meta.notFound, robots: { index: false } };
  const name = `${title(car)} ${car.variant} ${car.year}`.replace(/\s+/g, ' ');
  const tail = { et: 'Tartu', ru: 'Тарту', en: 'Tartu' }[lang];
  const desc = {
    et: `${name}: ${car.fuel}, ${car.gearbox}, ${car.drive}, ${km(car.mileage)}, ${eur(car.price)}. Fotod ja andmed. Vaata Võru tn 173, Tartu, või küsi pakkumist.`,
    ru: `${name}: ${tv('ru', car.fuel)}, ${tv('ru', car.gearbox)}, ${tv('ru', car.drive)}, ${km(car.mileage)}, ${eur(car.price)}. Фото и данные. Смотрите на Võru tn 173, Тарту.`,
    en: `${name}: ${tv('en', car.fuel)}, ${tv('en', car.gearbox)}, ${tv('en', car.drive)}, ${km(car.mileage)}, ${eur(car.price)}. Photos and details. See it at Võru tn 173, Tartu.`,
  }[lang];
  return {
    title: `${name}, ${km(car.mileage)}, ${eur(car.price)} · ${tail}`,
    description: desc,
    alternates: alternates(lang, `/autod/${car.slug}`),
    openGraph: { title: name, description: desc, images: car.photos[0] ? [car.photos[0]] : undefined },
    ...(car.status === 'sold' && { robots: { index: false, follow: true } }),
  };
}

export default async function CarPage({ params }: Props) {
  const { lang, slug } = await params;
  const car = getCar(slug);
  if (!car) notFound();
  const d = t(lang), c = d.car;
  const base = siteUrl();
  const name = `${title(car)} ${car.variant}`.trim();
  const path = `/autod/${car.slug}`;
  const url = base + href(lang, path);
  const allPhotos = [...car.photos, ...car.tour.map((s) => s.src)];
  const updated = new Date(car.updatedAt).toLocaleDateString(DATE_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' });
  // One self-contained, fact-dense paragraph near the top: the passage search snippets and AI answers quote.
  const summary = c.summary({
    name, year: car.year, sold: car.status === 'sold', price: eur(car.price), km: km(car.mileage),
    fuel: tv(lang, car.fuel), gearbox: tv(lang, car.gearbox), drive: tv(lang, car.drive), kw: car.powerKw,
  });
  const similar = activeCars()
    .filter((x) => x.id !== car.id)
    .sort((a, b) => Math.abs(a.price - car.price) - Math.abs(b.price - car.price))
    .slice(0, 2);

  const schema = ld(
    {
      '@type': 'Car',
      name: `${name} ${car.year}`,
      url,
      brand: { '@type': 'Brand', name: car.make },
      model: car.model,
      vehicleModelDate: String(car.year),
      ...(car.firstReg && { dateVehicleFirstRegistered: car.firstReg }),
      mileageFromOdometer: { '@type': 'QuantitativeValue', value: car.mileage, unitCode: 'KMT' },
      fuelType: tv(lang, car.fuel),
      vehicleTransmission: tv(lang, car.gearbox),
      driveWheelConfiguration: tv(lang, car.drive),
      bodyType: tv(lang, car.body),
      color: car.color,
      vehicleEngine: { '@type': 'EngineSpecification', name: car.engine, enginePower: { '@type': 'QuantitativeValue', value: car.powerKw, unitCode: 'KWT' } },
      ...(car.vin && { vehicleIdentificationNumber: car.vin }),
      itemCondition: 'https://schema.org/UsedCondition',
      image: allPhotos.map((p) => base + p),
      description: car.description || summary,
      offers: {
        '@type': 'Offer',
        url,
        price: car.price,
        priceCurrency: 'EUR',
        availability: car.status === 'sold' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/UsedCondition',
        seller: { '@id': `${base}/#dealer` },
      },
    },
    dealer(lang),
    { '@type': 'WebPage', url, name: `${name} ${car.year}`, datePublished: car.createdAt, dateModified: car.updatedAt, inLanguage: lang, primaryImageOfPage: car.photos[0] ? base + car.photos[0] : undefined },
    breadcrumb([[d.nav.home, href(lang)], [d.nav.cars, href(lang, '/autod')], [`${name} ${car.year}`, href(lang, path)]]),
  );

  const specs: [string, string][] = [
    [c.year, String(car.year)],
    [c.mileage, km(car.mileage)],
    [c.fuel, tv(lang, car.fuel)],
    [c.gearbox, tv(lang, car.gearbox)],
    [c.drive, tv(lang, car.drive)],
    [c.power, `${car.powerKw} kW`],
  ];
  const facts: [string, string | undefined][] = [
    [c.engine, car.engine],
    [c.body, tv(lang, car.body)],
    [c.color, car.color],
    [c.firstReg, fmtMonth(car.firstReg)],
    [c.inspection, fmtDate(car.inspectionUntil)],
    [c.regNr, car.regNr],
    [c.vin, car.vin],
    [c.price, `${eur(car.price)} ${car.vatIncluded ? c.vatIn : c.vatOut}`],
  ];
  const waText = c.wa(`${name} ${car.year}`);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={schema} />
      <section className="car-hero" aria-label={name}>
        {car.photos[0] && <Image src={car.photos[0]} alt={`${name} ${car.year}`} fill priority sizes="100vw" quality={85} />}
        <div className="car-hero-in">
          <div>
            <p className="label eyebrow">{car.status === 'sold' ? c.sold : c.forSale} · {car.year} · {km(car.mileage)}</p>
            <h1 style={{ marginTop: 16 }}>
              {title(car)}
              {car.variant && <span className="serif">{car.variant}</span>}
            </h1>
          </div>
          <div>
            <p className="price">{eur(car.price)}</p>
            <Actions lang={lang} waText={waText} offerHref="#pakkumine" />
          </div>
        </div>
      </section>

      <div className="wrap" style={{ paddingTop: 8 }}>
        <dl className="specs">
          {specs.map(([k, v]) => (
            <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="lead rv">{summary}</p>
      </div>

      {car.tour.length > 0 && (
        <>
          <div style={{ height: 'clamp(48px, 8vw, 120px)' }} />
          <InteriorTour stops={car.tour} name={name} text={{ label: c.tourLabel, head: [d.hero.headA.replace(/,$/, ''), ''], intro: c.tourIntro, skip: c.tourSkip }} />
        </>
      )}

      <section id="detailid" className="section" aria-label={c.data}>
        <div className="wrap car-cols">
          <div>
            <nav className="crumbs label" aria-label={c.crumbs}>
              <Link href={href(lang, '/autod')}>{d.nav.cars}</Link><span aria-hidden="true">/</span><span>{title(car)}</span>
              <span style={{ marginLeft: 'auto' }}>{c.updated} <time dateTime={car.updatedAt}>{updated}</time></span>
            </nav>
            {car.description && (
              <>
                <h2 className="h3">{c.desc}</h2>
                <p className="prose rv" lang="et">{car.description}</p>
              </>
            )}
            {car.equipment.length > 0 && (
              <>
                <h2 className="h3">{c.equipment}</h2>
                <ul className="tags rv" lang="et">{car.equipment.map((e) => <li key={e}>{e}</li>)}</ul>
              </>
            )}
            <h2 className="h3">{c.condition}</h2>
            {car.flaws.length ? (
              <ul className="flaws rv" lang="et">
                {car.flaws.map((f) => (
                  <li key={f.label}>
                    <span>{f.label}</span>
                    {f.photo && (
                      <a href={f.photo} target="_blank" rel="noreferrer" style={{ marginLeft: 'auto' }}>
                        <Image src={f.photo} alt={f.label} width={72} height={54} />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">{c.noFlaws}</p>
            )}
            <h2 className="h3">{c.data}</h2>
            <dl className="facts">
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            {allPhotos.length > 1 && (
              <>
                <h2 className="h3">{c.photos}</h2>
                <div className="gallery">
                  {allPhotos.map((p, i) => (
                    <a key={p} href={p} target="_blank" rel="noreferrer" className="rv" style={{ ['--d' as string]: `${(i % 3) * 80}ms` }}>
                      <Image src={p} alt={`${name}, ${c.photo} ${i + 1}`} fill sizes="(max-width: 760px) 50vw, 22vw" />
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>
          <aside className="side" aria-label={c.sideH}>
            <p className="label">{car.status === 'sold' ? c.sold : c.forSale}</p>
            <p className="side-price">{eur(car.price)}</p>
            <p className="muted side-vat">{car.vatIncluded ? c.vatIn : c.vatOut}</p>
            <h2 className="side-h">{c.sideH}</h2>
            <p className="muted">{c.sideP}</p>
            <Actions lang={lang} waText={waText} offerHref="#pakkumine" />
          </aside>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="section" aria-labelledby="vaata-ka-h" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2 id="vaata-ka-h" className="h3">{c.seeAlso} <span className="serif muted">{c.seeAlsoS}</span></h2>
            <div className="grid">{similar.map((x) => <CarCard key={x.id} car={x} lang={lang} />)}</div>
          </div>
        </section>
      )}

      <section id="pakkumine" className="section sheet" aria-labelledby="pakkumine-h" style={{ background: 'var(--bg-2)' }}>
        <div className="wrap contact">
          <div>
            <p className="label eyebrow">{c.offerEyebrow}</p>
            <h2 id="pakkumine-h" className="contact-h">
              {c.offerH} <span className="serif">{c.offerHs}</span>
            </h2>
            <p className="muted" style={{ maxWidth: 420 }}>{c.offerP}</p>
          </div>
          <BookingForm lang={lang} cars={[{ value: `${name} ${car.year}`, label: `${name} ${car.year}` }]} preselect={`${name} ${car.year}`} />
        </div>
      </section>

      <TradeIn lang={lang} />
    </>
  );
}
