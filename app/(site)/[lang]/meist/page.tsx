import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Reviews from '@/components/Reviews';
import { ContactLines, MailIcon, PhoneIcon, WaIcon } from '@/components/Contact';
import { articles } from '@/lib/blog';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { SITE, mailto, siteUrl, tel, wa } from '@/lib/site';

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang).meta;
  return { title: d.aboutTitle, description: d.aboutDesc, alternates: alternates(lang, '/meist') };
}

export default async function About({ params }: Props) {
  const { lang } = await params;
  const d = t(lang), a = d.about;
  const base = siteUrl();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          dealer(lang),
          { '@type': 'AboutPage', url: base + href(lang, '/meist'), name: d.meta.aboutTitle, inLanguage: lang, about: { '@id': `${base}/#dealer` } },
          { '@type': 'Person', name: SITE.owner, jobTitle: a.role, telephone: SITE.phone, email: SITE.email, worksFor: { '@id': `${base}/#dealer` } },
          breadcrumb([[d.nav.home, href(lang)], [d.nav.about, href(lang, '/meist')]]),
        )}
      />
      <section className="section page-top" aria-labelledby="meist-h">
        <div className="wrap about">
          <div>
            <h1 id="meist-h" className="page-h">{a.h}</h1>
            <div className="about-copy">
              {a.story.map((part, i) => (
                <div key={i} className="about-part">
                  {part.h && <h2 className="about-sub">{part.h}</h2>}
                  {part.p.map((p) => <p key={p}>{p}</p>)}
                </div>
              ))}
            </div>
            <ContactLines lang={lang} />
          </div>
          <div className="about-side">
            <figure className="about-photo rv">
              <Image src="/brand/nemm-plats.jpg" alt={a.lotAlt} width={850} height={418} sizes="(max-width: 960px) 100vw, 46vw" />
            </figure>
            {/* Who you talk to: Neeme himself, with his direct lines (Neeme, 2026-12-10). */}
            <div className="person rv">
              <p className="person-name">{SITE.owner}</p>
              <p className="muted">{a.role}, {SITE.name}</p>
              <dl className="nap">
                <dt>{d.contact.phone}</dt><dd><a href={tel(SITE.phone)}>{SITE.phone}</a></dd>
                <dt>{d.contact.email}</dt><dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd>
              </dl>
              <div className="ctas">
                <a className="btn btn-glass" href={tel(SITE.phone)}><PhoneIcon /> {d.car.call}</a>
                <a className="btn btn-wa" href={wa(d.contact.wa)} target="_blank" rel="noopener"><WaIcon /> {d.car.whatsapp}</a>
                <a className="btn btn-glass" href={mailto()}><MailIcon /> {d.car.mail}</a>
              </div>
              <a className="vcard-link" href="/neeme-pastik.vcf" download>{d.car.saveContact} <span aria-hidden="true">↓</span></a>
            </div>
          </div>
        </div>
      </section>

      <section className="section sheet" aria-labelledby="miks-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="miks-h">{a.factsH} <span className="serif">{a.factsHs}</span></h2>
          </div>
          <div className="facts-boxes">
            {a.facts.map(([h, p], i) => (
              <details key={h} className="fact-box rv" style={{ ['--d' as string]: `${i * 90}ms` }}>
                <summary><span className="label">0{i + 1}</span><span className="fact-h">{h}</span></summary>
                <p>{p}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Reviews lang={lang} light />

      <section className="section sheet" aria-labelledby="blogi-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="blogi-h">{a.blogH} <span className="serif">{a.blogHs}</span></h2>
            <Link className="btn btn-glass" href={href(lang, '/blogi')}>{a.blogBtn} <span className="arrow" aria-hidden="true">→</span></Link>
          </div>
          <ul className="posts">
            {articles(lang).slice(0, 3).map((x) => (
              <li key={x.slug} className="rv">
                <Link href={href(lang, `/blogi/${x.slug}`)} className="post">
                  <span className="post-min">{x.minutes} {d.blog.min}</span>
                  <span className="post-h">{x.title}</span>
                  <span className="muted">{x.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
