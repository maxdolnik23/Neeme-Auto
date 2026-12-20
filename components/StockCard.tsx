import Image from 'next/image';
import { t, type Lang } from '@/lib/i18n';
import { SITE } from '@/lib/site';

/** The rest of Neeme's stock, one click away on his own auto24 page, until the listings arrive here by themselves (AUTO24_API_KEY). */
export default function StockCard({ lang }: { lang: Lang }) {
  const c = t(lang).cars;
  return (
    <a className="card stock-card" href={SITE.auto24Url} target="_blank" rel="noopener">
      <div className="card-media">
        <Image src="/media/lot-row.jpg" alt="" fill sizes="(max-width: 860px) 100vw, 33vw" />
      </div>
      <div className="card-body">
        <p className="card-h">{c.stockH} <span className="arrow" aria-hidden="true">↗</span></p>
        <p className="spec">{c.stockP}</p>
      </div>
    </a>
  );
}
