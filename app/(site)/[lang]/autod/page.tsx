import type { Metadata } from 'next';
import Image from 'next/image';
import Inventory from '@/components/Inventory';
import StockCard from '@/components/StockCard';
import TradeIn from '@/components/TradeIn';
import { activeCars, eur, title } from '@/lib/cars';
import { auto24Listings } from '@/lib/auto24';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ auto24?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang).meta;
  // A listing opened inside the auto24 block is the same page with a query: keep one canonical, don't index variants.
  const sub = !!(await searchParams).auto24;
  return { title: d.carsTitle, description: d.carsDesc, alternates: alternates(lang, '/autod'), ...(sub && { robots: { index: false, follow: true } }) };
}

export default async function Cars({ params, searchParams }: Props) {
  const { lang } = await params;
  const d = t(lang), c = d.cars;
  const cars = activeCars();
  const a24 = await auto24Listings((await searchParams).auto24 || '');
  const base = siteUrl();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          dealer(lang),
          breadcrumb([[d.nav.home, href(lang)], [d.nav.cars, href(lang, '/autod')]]),
          {
            '@type': 'ItemList', name: d.meta.carsTitle,
            itemListElement: cars.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: base + href(lang, `/autod/${x.slug}`), name: `${title(x)} ${x.variant} ${x.year}, ${eur(x.price)}` })),
          },
        )}
      />
      <section className="section page-top cars-top" aria-labelledby="autod-h">
        {/* The row of cars from the home page film behind the heading. */}
        <div className="cars-top-bg" data-clear aria-hidden="true">
          <Image src="/media/lot-row.jpg" alt="" fill priority sizes="100vw" quality={80} />
        </div>
        <div className="wrap">
          <div className="sec-head">
            <h1 id="autod-h" className="page-h">
              {c.h} <span className="serif">{c.hs}</span><sup>{cars.length}</sup>
            </h1>
          </div>
          <Inventory cars={cars} lang={lang}>{!a24 && <StockCard lang={lang} />}</Inventory>
        </div>
      </section>

      {a24 && (
        <section className="section sheet" aria-labelledby="auto24-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="auto24-h">{c.auto24H}</h2>
              <p className="muted" style={{ maxWidth: 340 }}>{c.auto24P}</p>
            </div>
            <div id="auto24Content" className="auto24" dangerouslySetInnerHTML={{ __html: a24 }} />
          </div>
        </section>
      )}

      <TradeIn lang={lang} />
    </>
  );
}
