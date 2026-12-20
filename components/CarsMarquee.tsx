import CarCard from './CarCard';
import StockCard from './StockCard';
import type { Car } from '@/lib/car';
import type { Lang } from '@/lib/i18n';

/**
 * The cars rolling past, as on ferati.ee. Pure CSS: the list is drawn twice and slides by half its width,
 * pauses on hover or keyboard focus, and becomes a plain swipeable row with reduced motion.
 * The second copy is hidden from screen readers and the keyboard. Fewer than four cars stand still beside a link to the
 * rest of the stock: the same car rolling past again and again would look like more cars than there are.
 */
export default function CarsMarquee({ cars, lang }: { cars: Car[]; lang: Lang }) {
  if (cars.length < 4) return <div className="wrap grid">{cars.map((c) => <CarCard key={c.id} car={c} lang={lang} />)}<StockCard lang={lang} /></div>;
  const secs = Math.max(48, cars.length * 14); // slow and steady (Neeme, 2026-12-10): ~14 s per car
  return (
    <div className="marquee" style={{ ['--secs' as string]: `${secs}s` }}>
      <div className="marquee-track">
        <ul className="marquee-row">
          {cars.map((c) => <li key={c.id}><CarCard car={c} lang={lang} reveal={false} /></li>)}
        </ul>
        <ul className="marquee-row" aria-hidden="true" inert>
          {cars.map((c) => <li key={c.id}><CarCard car={c} lang={lang} reveal={false} /></li>)}
        </ul>
      </div>
    </div>
  );
}
