import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Actions } from '@/components/Contact';
import { ARTICLES, getArticle } from '@/lib/blog';
import { alternates, t, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { SITE, siteUrl } from '@/lib/site';

type Props = { params: Promise<{ lang: Lang; slug: string }> };

// Articles exist in Estonian only, so /ru/blogi/… and /en/blogi/… are 404s and hreflang lists Estonian alone.
export const generateStaticParams = () => ARTICLES.map((a) => ({ lang: 'et', slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const a = getArticle(slug);
  if (!a || lang !== 'et') return { title: t(lang).meta.notFound, robots: { index: false } };
  return {
    title: a.title,
    description: a.description,
    alternates: alternates('et', `/blogi/${a.slug}`, ['et']),
    openGraph: { type: 'article', title: a.title, description: a.description, publishedTime: a.date },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { lang, slug } = await params;
  const a = getArticle(slug);
  if (!a || lang !== 'et') notFound();
  const d = t('et');
  const base = siteUrl();
  const url = `${base}/blogi/${a.slug}`;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          {
            '@type': 'BlogPosting', headline: a.title, description: a.description, url, inLanguage: 'et',
            datePublished: a.date, dateModified: a.date, mainEntityOfPage: url, image: `${base}/media/og.jpg`,
            author: { '@type': 'Person', name: SITE.owner }, publisher: { '@id': `${base}/#dealer` },
          },
          dealer('et'),
          breadcrumb([[d.nav.home, '/'], [d.nav.blog, '/blogi'], [a.title, `/blogi/${a.slug}`]]),
        )}
      />
      <article className="section page-top article" aria-labelledby="art-h">
        <div className="wrap article-in">
          <nav className="crumbs label" aria-label="Asukoht">
            <Link href="/blogi">{d.nav.blog}</Link><span aria-hidden="true">/</span><span>{a.minutes} {d.blog.min}</span>
          </nav>
          <h1 id="art-h" className="article-h">{a.title}</h1>
          <p className="label">
            {SITE.owner} · <time dateTime={a.date}>{new Date(a.date).toLocaleDateString('et-EE', { day: 'numeric', month: 'long', year: 'numeric' })}</time>
          </p>
          <p className="lead">{a.intro}</p>
          {a.sections.map((s) => (
            <section key={s.h}>
              <h2 className="h3">{s.h}</h2>
              {s.p.map((p) => <p key={p} className="prose">{p}</p>)}
              {s.list && <ul className="ticks">{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
            </section>
          ))}
          <div className="article-cta">
            <p className="h3">Küsimusi? <span className="serif">Helista Neemele.</span></p>
            <Actions lang="et" waText={d.contact.wa} />
            <Link className="link-back" href="/blogi">← {d.blog.back}</Link>
          </div>
        </div>
      </article>
    </>
  );
}
