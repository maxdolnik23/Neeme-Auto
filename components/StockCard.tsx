import { t, type Lang } from '@/lib/i18n';
import { SITE } from '@/lib/site';

/** The rest of Neeme's stock, one click away on his own auto24 page, until the listings arrive here by themselves (AUTO24_API_KEY). */
export default function StockCard({ lang }: { lang: Lang }) {
  const c = t(lang).cars;
  return (
    <a className="card stock-card" href={SITE.auto24Url} target="_blank" rel="noopener">
      <div className="card-media">
        <img src="/brand/nemm-logo.png" alt="" />
      </div>
      <div className="card-body">
        <p className="card-h">{c.stockH} <span className="arrow" aria-hidden="true">↗</span></p>
        <p className="spec">{c.stockP}</p>
      </div>
    </a>
  );
}
