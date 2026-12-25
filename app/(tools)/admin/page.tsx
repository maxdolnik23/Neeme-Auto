import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { eur, getCars, km, title } from '@/lib/cars';
import { carsFor, PORTALS } from '@/lib/feed';
import { isAdmin } from '@/lib/guard';
import { siteUrl } from '@/lib/site';
import type { Lead } from '@/lib/leads';
import ReviewRequestForm from '@/components/ReviewRequestForm';
import { getRequests } from '@/lib/reviews';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false } };

const PORTAL_INFO = {
  auto24: {
    name: 'auto24.ee',
    how: 'XML-import vajab AllePal OÜ-ga ärilepingut (kuutasu lisandub kuulutuste hinnale). Kui leping on olemas, saada neile allolev link: nad loevad seda ise ja uuendavad kuulutusi.',
  },
  autoportaal: {
    name: 'autoportaal.ee',
    how: 'Ettevõtte kuulutused on tasuta, vaja on registrikoodi. Liitu lehel autoportaal.ee/automuugiettevottele ja saada neile allolev link automaatseks impordiks.',
  },
};

export default async function Admin() {
  if (!isAdmin(await headers())) notFound(); // second lock, behind the middleware
  const cars = getCars();
  const base = siteUrl();
  const leads: Lead[] = (() => {
    try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'leads.json'), 'utf8')); } catch { return []; }
  })();

  return (
    <div className="admin wrap">
      <div className="admin-top">
        <div>
          <p className="label">Haldus</p>
          <h1>Autod</h1>
        </div>
        <Link className="btn btn-solid" href="/admin/uus">Lisa auto <span className="arrow" aria-hidden="true">+</span></Link>
      </div>

      <div className="panel" style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr><th /><th>Auto</th><th>Hind</th><th>Staatus</th><th>auto24</th><th>autoportaal</th><th /></tr>
          </thead>
          <tbody>
            {cars.map((c) => (
              <tr key={c.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <td>{c.photos[0] && <img src={c.photos[0]} alt="" />}</td>
                <td>
                  <strong>{title(c)} {c.variant}</strong>
                  <div className="muted">{c.year} · {km(c.mileage)}{c.demo && ' · näidisauto'}</div>
                </td>
                <td>{eur(c.price)}</td>
                <td><span className={`pill${c.status === 'active' ? ' on' : ''}`}>{c.status === 'active' ? 'Müügis' : 'Müüdud'}</span></td>
                {PORTALS.map((p) => (
                  <td key={p}>
                    <span className={`pill${carsFor([c], p).length ? ' on' : ''}`}>
                      {c.demo ? 'näidis, ei saadeta' : carsFor([c], p).length ? 'Feedis' : 'Väljas'}
                    </span>
                  </td>
                ))}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Link className="btn btn-glass mini" href={`/admin/${c.id}`}>Muuda</Link>{' '}
                  <Link className="btn btn-glass mini" href={`/autod/${c.slug}`} target="_blank">Vaata</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="h3">Portaalid</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        {PORTALS.map((p) => (
          <div className="panel" key={p}>
            <h2>{PORTAL_INFO[p].name} <span className="pill on" style={{ marginLeft: 8 }}>{carsFor(cars, p).length} autot feedis</span></h2>
            <p className="muted" style={{ marginBottom: 14 }}>{PORTAL_INFO[p].how}</p>
            <p><code>{base}/feeds/{p}.xml</code></p>
            <p style={{ marginTop: 12 }}><a className="btn btn-glass mini" href={`/feeds/${p}.xml`} target="_blank">Ava feed</a></p>
          </div>
        ))}
      </div>
      <p className="muted" style={{ fontSize: 14 }}>
        Auto lisamine, hinna muutmine või müüduks märkimine muudab feedi kohe. Portaal võtab muudatuse oma järgmise lugemisega.
        Näidisautosid portaalidesse ei saadeta.
      </p>

      <h2 className="h3">Tagasiside ja arvustused</h2>
      <div className="panel">
        <p className="muted" style={{ marginBottom: 16 }}>
          Kui auto on üle antud, saada ostjale isiklik link. Iga ostja näeb lõpus sama Google&apos;i arvustuse nuppu, olenemata hindest.
          Hinne 3 või alla selle annab Neemele kohe teada, et ta saaks helistada.
        </p>
        <ReviewRequestForm cars={cars.map((c) => `${c.make} ${c.model} ${c.year}`)} />
      </div>
      {(() => {
        const reqs = getRequests();
        const rated = reqs.filter((r) => r.rating);
        const avg = rated.length ? (rated.reduce((s, r) => s + (r.rating || 0), 0) / rated.length).toFixed(1).replace('.', ',') : '–';
        return (
          <div className="panel" style={{ overflowX: 'auto' }}>
            <p style={{ marginBottom: 12 }}>Palveid {reqs.length} · vastanud {rated.length} · keskmine {avg}</p>
            {reqs.length > 0 && (
              <table className="table">
                <thead><tr><th>Saadetud</th><th>Ostja</th><th>Auto</th><th>Hinne</th><th>Kommentaar</th></tr></thead>
                <tbody>
                  {reqs.map((r) => (
                    <tr key={r.token}>
                      <td>{new Date(r.createdAt).toLocaleDateString('et-EE')}</td>
                      <td>{r.name || 'QR-kaart'}</td>
                      <td>{r.car}</td>
                      <td>{r.rating ? `${r.rating}/5` : <span className="muted">ootab</span>}</td>
                      <td className="muted">{r.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })()}

      <h2 className="h3">Proovisõidu soovid <span className="pill">{leads.length}</span></h2>
      <div className="panel" style={{ overflowX: 'auto' }}>
        {leads.length ? (
          <table className="table">
            <thead><tr><th>Millal</th><th>Nimi</th><th>Telefon</th><th>Auto</th><th>Soovitud aeg</th><th>Sõnum</th></tr></thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.at}>
                  <td>{new Date(l.at).toLocaleString('et-EE')}</td>
                  <td>{l.name}</td>
                  <td><a href={`tel:${l.phone.replace(/\s/g, '')}`}>{l.phone}</a></td>
                  <td>{l.car || 'Üldine'}</td>
                  <td>{l.when ? new Date(l.when).toLocaleString('et-EE') : ''}</td>
                  <td className="muted">{l.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="muted">Soove veel pole.</p>
        )}
      </div>
    </div>
  );
}
