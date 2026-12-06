import type { Metadata } from 'next';
import Link from 'next/link';
import { ARTICLES } from '@/lib/blog';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { breadcrumb, ld } from '@/lib/schema';
import { siteUrl } from '@/lib/site';

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang).meta;
  return { title: d.blogTitle, description: d.blogDesc, alternates: alternates(lang, '/blogi') };
}

export default async function Blog({ params }: Props) {
  const { lang } = await params;
  const d = t(lang), b = d.blog;
  const base = siteUrl();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          {
            '@type': 'Blog', url: base + href(lang, '/blogi'), name: d.meta.blogTitle, inLanguage: 'et', publisher: { '@id': `${base}/#dealer` },
            blogPost: ARTICLES.map((a) => ({ '@type': 'BlogPosting', headline: a.title, url: base + `/blogi/${a.slug}`, datePublished: a.date })),
          },
          breadcrumb([[d.nav.home, href(lang)], [d.nav.blog, href(lang, '/blogi')]]),
        )}
      />
      <section className="section page-top" aria-labelledby="blogi-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="label eyebrow">{b.eyebrow}</p>
              <h1 id="blogi-h" className="page-h">{b.h} <span className="serif">{b.hs}</span></h1>
            </div>
            {b.onlyEt && <p className="muted" style={{ maxWidth: 340 }}>{b.onlyEt}</p>}
          </div>
          <ul className="posts">
            {ARTICLES.map((a) => (
              <li key={a.slug} className="rv">
                <Link href={`/blogi/${a.slug}`} hrefLang="et" className="post">
                  <span className="label">{a.minutes} {b.min}</span>
                  <span className="post-h" lang="et">{a.title}</span>
                  <span className="muted" lang="et">{a.description}</span>
                  <span className="post-more">{b.read} <span className="arrow" aria-hidden="true">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
