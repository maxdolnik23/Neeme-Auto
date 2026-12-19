import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import HeroFilm from '@/components/HeroFilm';
import CarsMarquee from '@/components/CarsMarquee';
import GermanyRoute from '@/components/GermanyRoute';
import TradeIn from '@/components/TradeIn';
import BookingForm from '@/components/BookingForm';
import { ContactLines, Actions } from '@/components/Contact';
import { ReviewFigure } from '@/components/Reviews';
import { activeCars, eur, title } from '@/lib/cars';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { dealer, ld } from '@/lib/schema';
import { GERMANY_ICON } from '@/lib/europe';
import { QUOTES } from '@/lib/google-reviews';
import { openState } from '@/lib/open';
import { SITE, siteUrl, tel } from '@/lib/site';

export const dynamic = 'force-dynamic'; // stock changes from the admin show up at once
type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang).meta;
  return { title: { absolute: d.homeTitle }, description: d.homeDesc, alternates: alternates(lang, '/'), openGraph: { title: d.homeTitle, description: d.homeDesc, url: href(lang) } };
}

const ico = { width: 30, height: 30, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, 'aria-hidden': true } as const;
// The five feature icons and their stills from the opening film (same order as hero.feats).
const ICONS = [
  <svg key="1" {...ico}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.2 2" /></svg>,
  // Germany's outline, traced from Natural Earth and simplified to fit a 24px icon.
  <svg key="2" {...ico}><path d={GERMANY_ICON} strokeLinejoin="round" /></svg>,
  <svg key="3" {...ico}><path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6z" /><path d="m9 12 2 2 4-4" /></svg>,
  <svg key="4" {...ico}><path d="M3.5 16.5v-3.2c0-.8.4-1.5 1.1-1.9L7 10l1.8-3.4A2 2 0 0 1 10.6 5.5h4.6a2 2 0 0 1 1.7 1l2 3.5 1.4.8c.7.4 1.2 1.2 1.2 2v3.7" /><path d="M2.5 16.5h2.3M10 16.5h4M19.2 16.5h2.3M7 10h12.3" /><circle cx="7.4" cy="16.8" r="2" /><circle cx="16.6" cy="16.8" r="2" /></svg>,
  <svg key="5" {...ico}><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></svg>,
];
const STILLS = ['sign', 'row', 'wheel', 'paint', 'office'];

export default async function Home({ params }: Props) {
  const { lang } = await params;
  const d = t(lang), h = d.hero, hm = d.home;
  const cars = activeCars();
  const base = siteUrl();
  const now = openState();

  const schema = ld(
    dealer(lang),
    { '@type': 'WebSite', '@id': `${base}/#site`, url: base + href(lang), name: 'Nemm Autokeskus', inLanguage: lang, publisher: { '@id': `${base}/#dealer` } },
    { '@type': 'FAQPage', inLanguage: lang, mainEntity: hm.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    {
      '@type': 'ItemList', name: hm.carsH,
      itemListElement: cars.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: base + href(lang, `/autod/${c.slug}`), name: `${title(c)} ${c.variant} ${c.year}, ${eur(c.price)}` })),
    },
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={schema} />
      <HeroFilm points={h.feats.map(([x]) => x)} labels={h.film} alt={d.about.lotAlt}>
        <h1 id="avaleht-h">
          {h.h1} <span className="serif">{h.h1s}</span>
        </h1>
        <p className="sub">{h.sub}</p>
        <div className="ctas">
          <Link className="btn btn-solid" href={href(lang, '/autod')}>{h.cta} <span className="arrow" aria-hidden="true">→</span></Link>
          <a className="btn btn-glass" href="#vahetus">{h.cta2}</a>
        </div>
        <a className={`hero-open${now?.when === 'open' ? ' is-open' : ''}`} href={SITE.mapUrl} target="_blank" rel="noopener">
          <span>{now ? h.open[now.when](now.time) : `${d.contact.mf} ${SITE.hours.weekdays}, ${d.contact.sat} ${SITE.hours.saturday}`}</span>
          <span>{SITE.address}, {SITE.city}</span>
        </a>
      </HeroFilm>

      <section id="autod" className="section sheet" aria-labelledby="autod-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="autod-h">
              {hm.carsH}<sup>{cars.length}</sup>
            </h2>
            <div className="sec-side">
              <Link className="btn btn-glass" href={href(lang, '/autod')}>{hm.allCars} <span className="arrow" aria-hidden="true">→</span></Link>
              <p className="muted">{hm.carsHint}</p>
            </div>
          </div>
        </div>
        <CarsMarquee cars={cars} lang={lang} />
      </section>

      {/* The two reviews that answer "can I trust a car lot?", straight after the prices. */}
      <section className="section sheet sheet-light proof" aria-labelledby="arvustused-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="arvustused-h">{d.reviews.h} <span className="serif">{d.reviews.hs}</span></h2>
            <Link className="btn btn-glass" href={`${href(lang, '/meist')}#arvustused`}>{d.reviews.all} <span className="arrow" aria-hidden="true">→</span></Link>
          </div>
          <div className="proof-grid">
            {QUOTES.slice(0, 2).map((q) => <div key={q.author} className="rv"><ReviewFigure q={q} lang={lang} /></div>)}
          </div>
        </div>
      </section>

      <section className="section sheet why" aria-labelledby="miks-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="miks-h">{h.head} <span className="serif">{h.headS}</span></h2>
          </div>
          <ul className="why-grid">
            {h.feats.map(([title_, text], i) => (
              <li key={title_} className="why-card rv">
                <Image src={`/media/lot-${STILLS[i]}.jpg`} alt="" fill sizes={i < 2 ? '(max-width: 860px) 100vw, 50vw' : '(max-width: 860px) 100vw, 33vw'} />
                <div>
                  {ICONS[i]}
                  <h3>{title_}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="ctas why-ctas">
            <Link className="btn btn-solid" href={href(lang, '/autod')}>{h.cta} <span className="arrow" aria-hidden="true">→</span></Link>
            <a className="btn btn-glass" href={tel(SITE.phone)}>{d.car.call} {SITE.phone}</a>
          </div>
        </div>
      </section>

      <GermanyRoute lang={lang} />

      <TradeIn lang={lang} />

      <section id="kuidas" className="section sheet sheet-light" aria-labelledby="kuidas-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="kuidas-h">{hm.howH}</h2>
          </div>
          <ol className="steps" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {hm.steps.map(([hd, p], i) => (
              <li key={hd} className="step rv" style={{ ['--d' as string]: `${i * 120}ms` }}>
                <span className="label">0{i + 1}</span>
                <h3>{hd}</h3>
                <p>{p}</p>
              </li>
            ))}
          </ol>

          <div className="faq">
            <h2 className="faq-h">{hm.faqH} <span className="serif">{hm.faqHs}</span></h2>
            <div>
              {hm.faq.map(([q, a]) => (
                <details key={q} className="rv">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="kontakt" className="section sheet arrive" aria-labelledby="kontakt-h">
        <div className="arrive-bg" data-clear aria-hidden="true"><Image src="/media/lot-office.jpg" alt="" fill sizes="100vw" quality={80} /></div>
        <div className="wrap contact">
          <div>
            <h2 id="kontakt-h" className="contact-h">
              {d.contact.h} <span className="serif">{d.contact.hs}</span>
            </h2>
            <p className="muted" style={{ maxWidth: 420 }}>{d.contact.p}</p>
            <Actions lang={lang} waText={d.contact.wa} />
            <ContactLines lang={lang} />
          </div>
          <BookingForm lang={lang} cars={cars.map((c) => ({ value: `${title(c)} ${c.year}`, label: `${title(c)} ${c.variant} ${c.year}` }))} />
        </div>
      </section>
    </>
  );
}
