import { t, type Lang } from '@/lib/i18n';

// Plain lon/lat → plane coordinates (lon 5–30°E, lat 46–61°N on a 1000×600 board). Positions are real; the board is a sketch.
const P = (lon: number, lat: number) => [((lon - 5) / 25) * 1000, ((61 - lat) / 15) * 600] as const;
const NUREMBERG = P(11.08, 49.45), TARTU = P(26.73, 58.38);
const WAY: [string, number, number][] = [['Berlin', 13.4, 52.52], ['Warszawa', 21.01, 52.23], ['Kaunas', 23.9, 54.9], ['Rīga', 24.11, 56.95]];
const KM = 1420; // great-circle distance Nuremberg–Tartu

/** "Nürnbergist Võru tänavale": a tilted map board with the route drawing itself when it scrolls into view. */
export default function GermanyRoute({ lang }: { lang: Lang }) {
  const d = t(lang).home;
  const [x1, y1] = NUREMBERG, [x2, y2] = TARTU;
  const route = `M${x1} ${y1} Q 470 150 ${x2} ${y2}`;
  return (
    <section id="saksamaa" className="section sheet route-sec" aria-labelledby="saksamaa-h">
      <div className="wrap route-grid">
        <div>
          <p className="label eyebrow">{d.deEyebrow}</p>
          <h2 id="saksamaa-h" className="contact-h">
            {d.deH} <span className="serif">{d.deHs}</span>
          </h2>
          <div className="route-copy">{d.deP.map((p) => <p key={p}>{p}</p>)}</div>
          <p className="route-km"><b>{KM.toLocaleString('et-EE')}</b> {d.deDistance}</p>
        </div>
        <div className="route-stage rv" role="img" aria-label={`${d.deFrom} → ${d.deTo}, ${KM} ${d.deDistance}`}>
          <svg className="route-board" viewBox="0 0 1000 600" aria-hidden="true">
            <defs>
              <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.6" fill="currentColor" opacity=".22" />
              </pattern>
              <radialGradient id="fade" cx="50%" cy="50%" r="60%">
                <stop offset="55%" stopColor="#fff" />
                <stop offset="100%" stopColor="#000" />
              </radialGradient>
              <mask id="board-fade"><rect width="1000" height="600" fill="url(#fade)" /></mask>
            </defs>
            <rect width="1000" height="600" fill="url(#dots)" mask="url(#board-fade)" />
            {WAY.map(([name, lon, lat]) => {
              const [x, y] = P(lon, lat);
              return (
                <g key={name} className="route-town">
                  <circle cx={x} cy={y} r="4" />
                  <text x={x + 10} y={y + 4}>{name}</text>
                </g>
              );
            })}
            <path className="route-line-bg" d={route} />
            <path className="route-line" d={route} pathLength={1} />
            <g className="route-pin">
              <circle cx={x1} cy={y1} r="22" className="halo" />
              <circle cx={x1} cy={y1} r="8" />
              <text x={x1 + 18} y={y1 + 44} className="route-city">{d.deFrom}</text>
            </g>
            <g className="route-pin end">
              <circle cx={x2} cy={y2} r="22" className="halo" />
              <circle cx={x2} cy={y2} r="8" />
              <text x={x2 - 20} y={y2 - 30} className="route-city" textAnchor="end">{d.deTo}</text>
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
