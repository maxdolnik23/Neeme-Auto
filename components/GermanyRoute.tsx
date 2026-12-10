import { t, type Lang } from '@/lib/i18n';
import { EUROPE, P } from '@/lib/europe';

const NUREMBERG = P(11.08, 49.45), TARTU = P(26.73, 58.38);
// Towns along the drive, labelled on the map; the route is a smooth line through them.
const WAY: [string, number, number][] = [['Berlin', 13.4, 52.52], ['Warszawa', 21.01, 52.23], ['Kaunas', 23.9, 54.9], ['Rīga', 24.11, 56.95]];

/** Catmull-Rom through the points, written as cubic Béziers. */
function smooth(pts: (readonly [number, number])[]) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
const ROUTE = smooth([NUREMBERG, ...WAY.map(([, lon, lat]) => P(lon, lat)), TARTU]);

/** "Nürnbergist Tartu autoturule": the story on the left; a tilted map of Europe with the route and two figures on the right. */
export default function GermanyRoute({ lang }: { lang: Lang }) {
  const d = t(lang).home;
  const [x1, y1] = NUREMBERG, [x2, y2] = TARTU;
  return (
    <section id="saksamaa" className="section sheet route-sec" aria-labelledby="saksamaa-h">
      <div className="wrap route-grid">
        <div>
          <h2 id="saksamaa-h" className="contact-h">
            {d.deH} <span className="serif">{d.deHs}</span>
          </h2>
          <div className="route-copy">{d.deP.map((p) => <p key={p}>{p}</p>)}</div>
        </div>
        <div className="route-side">
          <div className="route-stage rv" role="img" aria-label={d.deMap}>
            <svg className="route-board" viewBox="0 0 1000 600" aria-hidden="true">
              <defs>
                <radialGradient id="fade" cx="50%" cy="50%" r="62%">
                  <stop offset="52%" stopColor="#fff" />
                  <stop offset="100%" stopColor="#000" />
                </radialGradient>
                <mask id="board-fade"><rect x="-60" y="-60" width="1120" height="720" fill="url(#fade)" /></mask>
              </defs>
              <g className="route-map" mask="url(#board-fade)">
                <path d={EUROPE.others} />
                <path className="hl" d={EUROPE.de} />
                <path className="hl" d={EUROPE.ee} />
              </g>
              {WAY.map(([name, lon, lat]) => {
                const [x, y] = P(lon, lat);
                return (
                  <g key={name} className="route-town">
                    <circle cx={x} cy={y} r="4" />
                    <text x={x + 10} y={y + 5}>{name}</text>
                  </g>
                );
              })}
              <path className="route-line-bg" d={ROUTE} />
              <path className="route-line" d={ROUTE} pathLength={1} />
              <g className="route-pin">
                <circle cx={x1} cy={y1} r="22" className="halo" />
                <circle cx={x1} cy={y1} r="8" />
                <text x={x1 - 18} y={y1 + 46} className="route-city">{d.deFrom}</text>
              </g>
              <g className="route-pin end">
                <circle cx={x2} cy={y2} r="22" className="halo" />
                <circle cx={x2} cy={y2} r="8" />
                <text x={x2 + 18} y={y2 - 26} className="route-city">{d.deTo}</text>
              </g>
            </svg>
          </div>
          <div className="route-stats">
            {d.stats.map((s, i) => (
              <div key={s.h} className="stat rv" style={{ ['--d' as string]: `${i * 120}ms` }}>
                <p className="stat-n">{s.n}{s.unit && <span> {s.unit}</span>}</p>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
                <p className="stat-src">{s.src}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
