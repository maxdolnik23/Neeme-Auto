import { t, type Lang } from '@/lib/i18n';
import { SITE } from '@/lib/site';

/** Neeme's whole stock on his own auto24 page. Shows when the site has fewer than four cars, e.g. while auto24 can't be read. */
export default function StockCard({ lang }: { lang: Lang }) {
  const c = t(lang).cars;
  return (
    <a className="card stock-card" href={SITE.auto24Url} target="_blank" rel="noopener">
      <div className="card-media">
        <img className="ph" src="/brand/nemm-logo.png" alt="" />
      </div>
      <div className="card-body">
        <p className="card-h">{c.stockH} <span className="arrow" aria-hidden="true">↗</span></p>
        <p className="spec">{c.stockP}</p>
      </div>
    </a>
  );
}
