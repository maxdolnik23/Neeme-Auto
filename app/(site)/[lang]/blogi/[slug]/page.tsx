import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Actions } from '@/components/Contact';
import { articles, getArticle } from '@/lib/blog';
import { DATE_LOCALE, LANGS, alternates, href, t, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { SITE, siteUrl } from '@/lib/site';

type Props = { params: Promise<{ lang: Lang; slug: string }> };

export const generateStaticParams = () => LANGS.flatMap((lang) => articles(lang).map((a) => ({ lang, slug: a.slug })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const a = getArticle(slug, lang);
  if (!a) return { title: t(lang).meta.notFound, robots: { index: false } };
  return {
    title: a.title,
    description: a.description,
    alternates: alternates(lang, `/blogi/${a.slug}`),
    openGraph: { type: 'article', title: a.title, description: a.description, publishedTime: a.date },
  };
}

// One font throughout the article, and the closing line "Küsimusi? Helista ja küsi üle." (Neeme, 2026-12-10).
export default async function ArticlePage({ params }: Props) {
  const { lang, slug } = await params;
  const a = getArticle(slug, lang);
  if (!a) notFound();
  const d = t(lang), b = d.blog;
  const base = siteUrl();
  const path = href(lang, `/blogi/${a.slug}`);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          {
            '@type': 'BlogPosting', headline: a.title, description: a.description, url: base + path, inLanguage: lang,
            datePublished: a.date, dateModified: a.date, mainEntityOfPage: base + path, image: `${base}/media/og.jpg`,
            author: { '@type': 'Person', name: SITE.owner }, publisher: { '@id': `${base}/#dealer` },
          },
          dealer(lang),
          breadcrumb([[d.nav.home, href(lang)], [d.nav.blog, href(lang, '/blogi')], [a.title, path]]),
        )}
      />
      <article className="section page-top article" aria-labelledby="art-h">
        <div className="wrap article-in">
          <nav className="crumbs" aria-label={d.car.crumbs}>
            <Link href={href(lang, '/blogi')}>{d.nav.blog}</Link><span aria-hidden="true">/</span><span>{a.minutes} {b.min}</span>
          </nav>
          <h1 id="art-h" className="article-h">{a.title}</h1>
          <p className="article-by">
            {SITE.owner} · <time dateTime={a.date}>{new Date(a.date).toLocaleDateString(DATE_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' })}</time>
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
            <p className="h3">{b.ctaQ} {b.ctaA}</p>
            <Actions lang={lang} waText={d.contact.wa} />
            <Link className="link-back" href={href(lang, '/blogi')}>← {b.back}</Link>
          </div>
        </div>
      </article>
    </>
  );
}
