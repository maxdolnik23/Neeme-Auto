import { QUOTES } from '@/lib/google-reviews';
import { DATE_LOCALE, t, type Lang } from '@/lib/i18n';
import { SITE } from '@/lib/site';

const Star = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
);

/** Real Google reviews, word for word, with name and date. Gold stars, as Neeme asked. */
export default function Reviews({ lang, light = false }: { lang: Lang; light?: boolean }) {
  const d = t(lang).reviews;
  return (
    <section className={`section sheet${light ? ' sheet-light' : ''} reviews`} aria-labelledby="arvustused-h">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="label eyebrow">Google</p>
            <h2 id="arvustused-h">{d.h} <span className="serif">{d.hs}</span></h2>
          </div>
          <div className="rev-links">
            <a className="btn btn-glass" href={SITE.googleMapsUrl} target="_blank" rel="noopener">{d.all} <span className="arrow" aria-hidden="true">↗</span></a>
            <a className="btn btn-glass" href={SITE.googleReviewUrl} target="_blank" rel="noopener">{d.write}</a>
          </div>
        </div>
        <ul className="rev-grid">
          {QUOTES.map((q) => (
            <li key={q.author} className="rev rv">
              <figure>
                <p className="stars-gold" role="img" aria-label={`${q.rating}/5`}>{Array.from({ length: q.rating }, (_, i) => <Star key={i} />)}</p>
                <blockquote lang={q.lang}>“{q.text}”</blockquote>
                <figcaption>
                  {q.author} · <time dateTime={q.date}>{new Date(q.date).toLocaleDateString(DATE_LOCALE[lang], { month: 'long', year: 'numeric' })}</time>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
