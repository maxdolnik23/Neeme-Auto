import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Reviews from '@/components/Reviews';
import { ContactLines } from '@/components/Contact';
import { ARTICLES } from '@/lib/blog';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { siteUrl } from '@/lib/site';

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
          breadcrumb([[d.nav.home, href(lang)], [d.nav.about, href(lang, '/meist')]]),
        )}
      />
      <section className="section page-top" aria-labelledby="meist-h">
        <div className="wrap about">
          <div>
            <p className="label eyebrow">{a.eyebrow}</p>
            <h1 id="meist-h" className="page-h">{a.h} <span className="serif">{a.hs}</span></h1>
            <div className="about-copy">{a.p.map((p) => <p key={p}>{p}</p>)}</div>
            <ContactLines lang={lang} />
          </div>
          <figure className="about-photo rv">
            <Image src="/brand/nemm-plats.jpg" alt={a.lotAlt} width={850} height={418} sizes="(max-width: 960px) 100vw, 46vw" />
          </figure>
        </div>
      </section>

      <section className="section sheet" aria-labelledby="miks-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="miks-h">{a.factsH} <span className="serif">{a.factsHs}</span></h2>
            <p className="muted">{a.factsHint}</p>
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
            <Link className="btn btn-glass" href={href(lang, '/blogi')}>{d.nav.blog} <span className="arrow" aria-hidden="true">→</span></Link>
          </div>
          <ul className="posts">
            {ARTICLES.slice(0, 3).map((x) => (
              <li key={x.slug} className="rv">
                <Link href={href('et', `/blogi/${x.slug}`)} hrefLang="et" className="post">
                  <span className="label">{x.minutes} {d.blog.min}</span>
                  <span className="post-h" lang="et">{x.title}</span>
                  <span className="muted" lang="et">{x.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
