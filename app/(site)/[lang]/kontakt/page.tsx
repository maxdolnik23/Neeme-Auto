import type { Metadata } from 'next';
import BookingForm from '@/components/BookingForm';
import { Actions, ContactLines } from '@/components/Contact';
import { activeCars, title } from '@/lib/cars';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { SITE, siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang).meta;
  return { title: d.contactTitle, description: d.contactDesc, alternates: alternates(lang, '/kontakt') };
}

export default async function Contact({ params }: Props) {
  const { lang } = await params;
  const d = t(lang), c = d.contact;
  const cars = activeCars();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          dealer(lang),
          { '@type': 'ContactPage', url: siteUrl() + href(lang, '/kontakt'), name: d.meta.contactTitle, inLanguage: lang, about: { '@id': `${siteUrl()}/#dealer` } },
          breadcrumb([[d.nav.home, href(lang)], [d.nav.contact, href(lang, '/kontakt')]]),
        )}
      />
      <section className="section page-top" aria-labelledby="kontakt-h">
        <div className="wrap contact">
          <div>
            <p className="label eyebrow">{c.eyebrow}</p>
            <h1 id="kontakt-h" className="contact-h">{c.h} <span className="serif">{c.hs}</span></h1>
            <p className="muted" style={{ maxWidth: 420 }}>{c.p}</p>
            <Actions lang={lang} waText={c.wa} />
            <ContactLines lang={lang} />
            <a className="btn btn-glass map-link" href={SITE.mapUrl} target="_blank" rel="noopener">{c.directions} <span className="arrow" aria-hidden="true">↗</span></a>
          </div>
          <div>
            <h2 className="h3">{c.formH}</h2>
            <BookingForm lang={lang} cars={cars.map((x) => ({ value: `${title(x)} ${x.year}`, label: `${title(x)} ${x.variant} ${x.year}` }))} />
          </div>
        </div>
      </section>
    </>
  );
}
