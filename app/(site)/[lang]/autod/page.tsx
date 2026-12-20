import type { Metadata } from 'next';
import Inventory from '@/components/Inventory';
import StockCard from '@/components/StockCard';
import TradeIn from '@/components/TradeIn';
import { activeCars, eur, fullName } from '@/lib/cars';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang).meta;
  return { title: d.carsTitle, description: d.carsDesc, alternates: alternates(lang, '/autod') };
}

export default async function Cars({ params }: Props) {
  const { lang } = await params;
  const d = t(lang), c = d.cars;
  const cars = await activeCars();
  // The list runs in the browser: send it what a card shows, not every car's full text.
  const cards = cars.map((x) => ({ ...x, description: '', equipment: [], typed: undefined, photos: x.photos.slice(0, 1), thumbs: [], tour: x.tour.slice(0, 1), tr: undefined, source: undefined }));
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
            itemListElement: cars.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: base + href(lang, `/autod/${x.slug}`), name: `${fullName(x)}, ${eur(x.price)}` })),
          },
        )}
      />
      <section className="section page-top" aria-labelledby="autod-h">
        <div className="wrap">
          <div className="sec-head">
            <h1 id="autod-h" className="page-h">
              {c.h} <span className="serif">{c.hs}</span><sup>{cars.length}</sup>
            </h1>
          </div>
          <Inventory cars={cards} lang={lang}>{cars.length < 4 && <StockCard lang={lang} />}</Inventory>
        </div>
      </section>

      <TradeIn lang={lang} />
    </>
  );
}
