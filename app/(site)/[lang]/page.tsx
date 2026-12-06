import type { Metadata } from 'next';
import Link from 'next/link';
import HeroScroll from '@/components/HeroScroll';
import CarsMarquee from '@/components/CarsMarquee';
import GermanyRoute from '@/components/GermanyRoute';
import TradeIn from '@/components/TradeIn';
import BookingForm from '@/components/BookingForm';
import { ContactLines, Actions } from '@/components/Contact';
import { activeCars, eur, title } from '@/lib/cars';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { dealer, ld } from '@/lib/schema';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic'; // stock changes from the admin show up at once
type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang).meta;
  return { title: { absolute: d.homeTitle }, description: d.homeDesc, alternates: alternates(lang, '/'), openGraph: { title: d.homeTitle, description: d.homeDesc, url: href(lang) } };
}

const ico = { width: 30, height: 30, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, 'aria-hidden': true } as const;
// The five feature icons that stay with the scroll film (same order as hero.feats).
const ICONS = [
  <svg key="1" {...ico}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M12 13.5v3l2 1" /></svg>,
  <svg key="2" {...ico}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.7 2.6 15.3 0 18M12 3c-2.6 2.7-2.6 15.3 0 18" /></svg>,
  <svg key="3" {...ico}><path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6z" /><path d="m9 12 2 2 4-4" /></svg>,
  <svg key="4" {...ico}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>,
  <svg key="5" {...ico}><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></svg>,
];
const POS = ['l f1', 'r f2', 'l f3', 'r f4', 'c f5'];

export default async function Home({ params }: Props) {
  const { lang } = await params;
  const d = t(lang), h = d.hero, hm = d.home;
  const cars = activeCars();
  const base = siteUrl();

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
      <HeroScroll
        first={
          <>
            <div>
              <p className="label eyebrow">{h.eyebrow}</p>
              <h1 style={{ marginTop: 18 }}>
                {h.h1} <span className="serif">{h.h1s}</span>
              </h1>
              <p className="sub">{h.sub}</p>
              <div className="ctas">
                <Link className="btn btn-solid" href={href(lang, '/autod')}>{h.cta} <span className="arrow" aria-hidden="true">→</span></Link>
                <a className="btn btn-glass" href="#vahetus">{h.cta2}</a>
              </div>
            </div>
            <div className="scroll-cue label" aria-hidden="true">
              {h.cue} <span className="line" />
            </div>
          </>
        }
      >
        <h2 className="hero-head" aria-label={`${h.headA} ${h.headB} ${h.headC}`}>
          <span>{h.headA}</span>
          <span>{h.headB}</span>
          <span className="serif">{h.headC}</span>
        </h2>
        {h.feats.map(([title_, text], i) => (
          <div key={title_} className={`feat ${POS[i]}`}>
            {ICONS[i]}
            <h3>{title_}</h3>
            <p>{text}</p>
          </div>
        ))}
      </HeroScroll>

      <section id="autod" className="section sheet" aria-labelledby="autod-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="label eyebrow">{hm.carsEyebrow}</p>
              <h2 id="autod-h">
                {hm.carsH}<sup>{cars.length}</sup>
              </h2>
            </div>
            <div className="sec-side">
              <p className="muted">{hm.carsHint}</p>
              <Link className="btn btn-glass" href={href(lang, '/autod')}>{hm.allCars} <span className="arrow" aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
        <CarsMarquee cars={cars} lang={lang} />
      </section>

      <GermanyRoute lang={lang} />

      <TradeIn lang={lang} />

      <section id="kuidas" className="section sheet sheet-light" aria-labelledby="kuidas-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="label">{hm.howEyebrow}</p>
              <h2 id="kuidas-h">
                {hm.howH} <span className="serif">{hm.howHs}</span>
              </h2>
            </div>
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

      <section id="kontakt" className="section sheet" aria-labelledby="kontakt-h">
        <div className="wrap contact">
          <div>
            <p className="label eyebrow">{d.contact.eyebrow}</p>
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
