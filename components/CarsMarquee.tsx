import CarCard from './CarCard';
import type { Car } from '@/lib/car';
import type { Lang } from '@/lib/i18n';

/**
 * The cars rolling past, as on ferati.ee. Pure CSS: the list is drawn twice and slides by half its width,
 * pauses on hover or keyboard focus, and becomes a plain swipeable row with reduced motion.
 * The second copy is hidden from screen readers and the keyboard.
 */
export default function CarsMarquee({ cars, lang }: { cars: Car[]; lang: Lang }) {
  if (!cars.length) return null;
  const loop = cars.length < 4 ? [...cars, ...cars] : cars; // a short list still fills a wide screen
  const secs = Math.max(48, loop.length * 14); // slow and steady (Neeme, 2026-12-10): ~14 s per car
  return (
    <div className="marquee" style={{ ['--secs' as string]: `${secs}s` }}>
      <div className="marquee-track">
        <ul className="marquee-row">
          {loop.map((c, i) => <li key={`${c.id}-${i}`} aria-hidden={i >= cars.length || undefined} inert={i >= cars.length || undefined}><CarCard car={c} lang={lang} reveal={false} /></li>)}
        </ul>
        <ul className="marquee-row" aria-hidden="true" inert>
          {loop.map((c, i) => <li key={`b-${c.id}-${i}`}><CarCard car={c} lang={lang} reveal={false} /></li>)}
        </ul>
      </div>
    </div>
  );
}
