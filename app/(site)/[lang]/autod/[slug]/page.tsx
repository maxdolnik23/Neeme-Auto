import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PhotoViewer from '@/components/PhotoViewer';
import BookingForm from '@/components/BookingForm';
import CarCard from '@/components/CarCard';
import TradeIn from '@/components/TradeIn';
import { Actions } from '@/components/Contact';
import { activeCars, carText, eur, fmtDate, fmtMonth, fullName, getCar, km, title } from '@/lib/cars';
import { DATE_LOCALE, alternates, href, t, tv, type Lang } from '@/lib/i18n';
import { visitDays } from '@/lib/open';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ lang: Lang; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const car = await getCar(slug, lang);
  if (!car) return { title: t(lang).meta.notFound, robots: { index: false } };
  const name = fullName(car);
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
  const car = await getCar(slug, lang);
  if (!car) notFound();
  const d = t(lang), c = d.car;
  const base = siteUrl();
  const name = `${title(car)} ${car.variant}`.trim();
  const path = `/autod/${car.slug}`;
  const url = base + href(lang, path);
  const allPhotos = [...car.photos, ...car.tour.map((s) => s.src)];
  const txt = carText(car, lang);
  const day = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(DATE_LOCALE[lang], { ...o, timeZone: 'UTC' });
  const updated = car.updatedAt && new Date(car.updatedAt).toLocaleDateString(DATE_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' });
  // One self-contained, fact-dense paragraph near the top: the passage search snippets and AI answers quote.
  const summary = c.summary({
    name, year: car.year, sold: car.status === 'sold', arriving: car.arriving, price: eur(car.price), km: km(car.mileage),
    fuel: tv(lang, car.fuel), gearbox: tv(lang, car.gearbox), drive: tv(lang, car.drive), kw: car.powerKw,
  });
  const similar = (await activeCars())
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
      color: tv(lang, car.color),
      vehicleEngine: { '@type': 'EngineSpecification', name: car.engine, enginePower: { '@type': 'QuantitativeValue', value: car.powerKw, unitCode: 'KWT' } },
      ...(car.vin && { vehicleIdentificationNumber: car.vin }),
      itemCondition: 'https://schema.org/UsedCondition',
      image: allPhotos.map((p) => new URL(p, base).href),
      description: txt.description || summary,
      offers: {
        '@type': 'Offer',
        url,
        price: car.price,
        priceCurrency: 'EUR',
        availability: `https://schema.org/${car.status === 'sold' ? 'SoldOut' : car.arriving ? 'PreOrder' : 'InStock'}`,
        itemCondition: 'https://schema.org/UsedCondition',
        seller: { '@id': `${base}/#dealer` },
        ...(car.vatIncluded && { priceSpecification: { '@type': 'UnitPriceSpecification', price: car.price, priceCurrency: 'EUR', valueAddedTaxIncluded: true } }),
      },
    },
    dealer(lang),
    { '@type': 'WebPage', url, name: `${name} ${car.year}`, ...(car.updatedAt && { datePublished: car.createdAt, dateModified: car.updatedAt }), inLanguage: lang, primaryImageOfPage: car.photos[0] ? new URL(car.photos[0], base).href : undefined },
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
  const facts: [string, string | number | false | undefined][] = [
    [c.engine, car.engine],
    [c.body, tv(lang, car.body)],
    [c.color, tv(lang, car.color)],
    [c.firstReg, fmtMonth(car.firstReg, DATE_LOCALE[lang])],
    [c.inspection, fmtDate(car.inspectionUntil)],
    [c.regNr, car.regNr],
    [c.vin, car.vin],
    [c.price, eur(car.price)],
    [c.exportPrice, car.exportPrice && eur(car.exportPrice)],
    [c.exchange, car.exchange && tv(lang, car.exchange)],
    [c.sale, car.commission && tv(lang, 'komisjonimüük')],
  ];
  const ask = `${fullName(car)}, ${eur(car.price)}`; // with the price: he can have two of the same model
  const waText = c.wa(ask);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={schema} />
      <section className="wrap car-top" aria-labelledby="auto-h">
        <div className="car-head">
          <div>
            <h1 id="auto-h">
              {title(car)} {car.variant && <span>{car.variant}</span>}
            </h1>
            <p className="spec">{car.year} · {km(car.mileage)} · {tv(lang, car.gearbox)} · {tv(lang, car.fuel)}</p>
          </div>
          <div>
            <p className="price">{car.status === 'sold' ? c.sold : eur(car.price)}</p>
            {car.vatIncluded && <p className="vat">{c.vatIn}</p>}
            {car.arriving && <p className="pill on">{c.arriving}</p>}
          </div>
        </div>
        {allPhotos.length > 0 && (
          <PhotoViewer
            slug={car.slug} name={fullName(car)} ask={ask} lang={lang}
            photos={[...car.photos.map((src, i) => ({ src, thumb: car.thumbs?.[i] })), ...txt.tour.map((s) => ({ src: s.src, caption: s.caption, pins: s.hotspots }))]}
            days={car.status === 'sold' || car.arriving ? null : visitDays().map((v) => ({
              label: day(v.iso, { weekday: 'short', day: 'numeric', month: 'numeric' }),
              long: day(v.iso, { weekday: 'long', day: 'numeric', month: 'long' }),
              times: v.times,
            }))}
          />
        )}
      </section>

      <div className="wrap">
        <dl className="specs">
          {specs.map(([k, v]) => (
            <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="lead rv">{summary}</p>
      </div>

      <section id="detailid" className="section" aria-label={c.data}>
        <div className="wrap car-cols">
          <div>
            <nav className="crumbs label" aria-label={c.crumbs}>
              <Link href={href(lang, '/autod')}>{d.nav.cars}</Link><span aria-hidden="true">/</span><span>{title(car)}</span>
              {updated && <span style={{ marginLeft: 'auto' }}>{c.updated} <time dateTime={car.updatedAt}>{updated}</time></span>}
            </nav>
            {txt.description && (
              <>
                <h2 className="h3">{c.desc}{txt.descLang !== lang && c.inEt && <span className="muted"> ({c.inEt})</span>}</h2>
                <p className="prose rv" lang={txt.descLang}>{txt.description}</p>
                {txt.rest && <p className="prose muted rv" lang="et">{txt.rest} <span lang={lang}>({c.inEt})</span></p>}
              </>
            )}
            {txt.equipment.length > 0 && (
              <>
                <h2 className="h3">{c.equipment}</h2>
                <ul className="tags rv">{txt.equipment.map((e) => <li key={e.text} lang={e.lang}>{e.text}</li>)}</ul>
                {txt.allEquipment.length > 0 && (
                  <details className="all-eq">
                    <summary>{c.allEquipment} <span className="muted">({txt.allEquipment.length})</span></summary>
                    <ul>{txt.allEquipment.map((e, i) => <li key={i} lang={e.lang}>{e.text}</li>)}</ul>
                  </details>
                )}
              </>
            )}
            <h2 className="h3">{c.data}</h2>
            <dl className="facts">
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
          <aside className="side" aria-label={c.sideH}>
            <p className="label">{car.status === 'sold' ? c.sold : c.price}</p>
            <p className="side-price">{eur(car.price)}</p>
            {car.vatIncluded && <p className="vat">{c.vatIn}</p>}
            <h2 className="side-h">{c.sideH}</h2>
            <p className="muted">{car.arriving ? c.arriveP : c.sideP}</p>
            <Actions lang={lang} waText={waText} mailSubject={ask} offerHref="#pakkumine" />
            <a className="vcard-link" href="/neeme-pastik.vcf" download>{c.saveContact} <span aria-hidden="true">↓</span></a>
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
            <h2 id="pakkumine-h" className="contact-h">
              {c.offerH} <span className="serif">{c.offerHs}</span>
            </h2>
            <p className="muted" style={{ maxWidth: 420 }}>{c.offerP}</p>
          </div>
          <BookingForm lang={lang} cars={[ask]} preselect={ask} />
        </div>
      </section>

      <TradeIn lang={lang} />
    </>
  );
}
