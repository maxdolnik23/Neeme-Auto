import { QUOTES, type Quote } from '@/lib/google-reviews';
import { DATE_LOCALE, t, type Lang } from '@/lib/i18n';
import { SITE } from '@/lib/site';

const Star = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
);

/** One review, word for word, in the page language. */
export function ReviewFigure({ q, lang }: { q: Quote; lang: Lang }) {
  const tr = q.lang === lang ? undefined : q.tr[lang];
  return (
    <figure>
      <p className="stars-gold" role="img" aria-label={`${q.rating}/5`}>{Array.from({ length: q.rating }, (_, i) => <Star key={i} />)}</p>
      <blockquote lang={tr ? lang : q.lang}>“{tr ?? q.text}”</blockquote>
      <figcaption>
        {q.author} · <time dateTime={q.date}>{new Date(q.date).toLocaleDateString(DATE_LOCALE[lang], { month: 'long', year: 'numeric' })}</time>
        {tr && <span className="rev-tr">{t(lang).reviews.tr[q.lang]}</span>}
      </figcaption>
    </figure>
  );
}

/** Real Google reviews with name and date, in the page language; a translation says so (Neeme, 2026-12-10). */
export default function Reviews({ lang, light = false }: { lang: Lang; light?: boolean }) {
  const d = t(lang).reviews;
  return (
    <section className={`section sheet${light ? ' sheet-light' : ''} reviews`} id="arvustused" aria-labelledby="arvustused-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="arvustused-h">{d.h} <span className="serif">{d.hs}</span></h2>
          <a className="btn btn-glass" href={SITE.googleReviewUrl} target="_blank" rel="noopener">{d.write} <span className="arrow" aria-hidden="true">↗</span></a>
        </div>
        <ul className="rev-grid">
          {QUOTES.map((q) => <li key={q.author} className="rev rv"><ReviewFigure q={q} lang={lang} /></li>)}
        </ul>
      </div>
    </section>
  );
}
