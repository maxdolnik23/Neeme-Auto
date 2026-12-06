import type { Metadata } from 'next';
import Image from 'next/image';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { PARTNERS, siteUrl, tel } from '@/lib/site';

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang).meta;
  return { title: d.partnersTitle, description: d.partnersDesc, alternates: alternates(lang, '/partnerid') };
}

export default async function Partners({ params }: Props) {
  const { lang } = await params;
  const d = t(lang), p = d.partners;
  const base = siteUrl();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          { ...dealer(lang), ...{ '@id': `${base}/#dealer` } },
          ...PARTNERS.map((x) => ({
            '@type': x.address ? 'AutoDealer' : 'Organization', name: x.name, url: x.url, telephone: x.phone, email: x.email,
            ...(x.address && { address: { '@type': 'PostalAddress', streetAddress: 'Võru tn 173', postalCode: '50115', addressLocality: 'Tartu', addressCountry: 'EE' } }),
          })),
          breadcrumb([[d.nav.home, href(lang)], [d.nav.partners, href(lang, '/partnerid')]]),
        )}
      />
      <section className="section page-top" aria-labelledby="partnerid-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="label eyebrow">{p.eyebrow}</p>
              <h1 id="partnerid-h" className="page-h">{p.h} <span className="serif">{p.hs}</span></h1>
            </div>
          </div>
          <p className="lead">{p.p}</p>
          <div className="partners">
            {PARTNERS.map((x) => (
              <article key={x.id} className="partner rv" aria-labelledby={`${x.id}-h`}>
                <a className="partner-logo" href={x.url} target="_blank" rel="noopener" aria-label={`${x.name}: ${p.visit}`}>
                  <Image src={x.logo} alt={`${x.name} logo`} width={240} height={64} />
                </a>
                <h2 id={`${x.id}-h`}>{x.name}</h2>
                <p className="muted">{p.texts[x.id]}</p>
                <dl className="nap">
                  <dt>{p.phone}</dt><dd><a href={tel(x.phone)}>{x.phone}</a></dd>
                  <dt>{p.email}</dt><dd><a href={`mailto:${x.email}`}>{x.email}</a></dd>
                  {x.address && <><dt>{p.address}</dt><dd>{x.address}</dd></>}
                  <dt>{p.site}</dt><dd><a href={x.url} target="_blank" rel="noopener">{x.url.replace(/^https?:\/\/(www\.)?|\/$/g, '')}</a></dd>
                </dl>
                <a className="btn btn-glass" href={x.url} target="_blank" rel="noopener">{p.visit} <span className="arrow" aria-hidden="true">↗</span></a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
