import type { Metadata } from 'next';
import Link from 'next/link';
import { articles } from '@/lib/blog';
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
  const list = articles(lang);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          {
            '@type': 'Blog', url: base + href(lang, '/blogi'), name: d.meta.blogTitle, inLanguage: lang, publisher: { '@id': `${base}/#dealer` },
            blogPost: list.map((a) => ({ '@type': 'BlogPosting', headline: a.title, url: base + href(lang, `/blogi/${a.slug}`), datePublished: a.date })),
          },
          breadcrumb([[d.nav.home, href(lang)], [d.nav.blog, href(lang, '/blogi')]]),
        )}
      />
      <section className="section page-top" aria-labelledby="blogi-h">
        <div className="wrap">
          <div className="sec-head">
            <h1 id="blogi-h" className="page-h">{b.h} <span className="serif">{b.hs}</span></h1>
          </div>
          <ul className="posts">
            {list.map((a) => (
              <li key={a.slug} className="rv">
                <Link href={href(lang, `/blogi/${a.slug}`)} className="post">
                  <span className="post-min">{a.minutes} {b.min}</span>
                  <span className="post-h">{a.title}</span>
                  <span className="muted">{a.description}</span>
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
