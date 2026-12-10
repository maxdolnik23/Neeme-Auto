'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BODIES, DRIVES, FUELS, GEARBOXES, type Car, type Hotspot } from '@/lib/car';

type Role = 'photo' | 'tour';
type Item = { src: string; role: Role; caption: string; hotspots: Hotspot[]; ru: string; en: string }; // ru/en = caption translations
type Tr = { ru: string; en: string };
const lines = (t: string) => t.split('\n').map((s) => s.trim()).filter(Boolean);

const EMPTY = {
  make: '', model: '', variant: '', year: new Date().getFullYear() - 5, firstReg: '', mileage: 0,
  fuel: FUELS[0], gearbox: GEARBOXES[0], drive: DRIVES[0], body: BODIES[0], engine: '', powerKw: 0, color: '',
  price: 0, vatIncluded: false, carTax: 0, inspectionUntil: '', vin: '', regNr: '', description: '',
  status: 'active' as Car['status'], portals: { auto24: true, autoportaal: true },
};

function toItems(c: Car | null): Item[] {
  if (!c) return [];
  return [
    ...c.photos.map((src) => ({ src, role: 'photo' as Role, caption: '', hotspots: [], ru: '', en: '' })),
    ...c.tour.map((t, k) => ({ ...t, role: 'tour' as Role, ru: c.tr?.ru?.captions?.[k] ?? '', en: c.tr?.en?.captions?.[k] ?? '' })),
  ];
}

export default function CarEditor({ initial }: { initial: Car | null }) {
  const router = useRouter();
  const [f, setF] = useState({ ...EMPTY, ...initial });
  const [demo, setDemo] = useState(Boolean(initial?.demo));
  const [items, setItems] = useState<Item[]>(toItems(initial));
  const [equipment, setEquipment] = useState(initial?.equipment.join('\n') ?? '');
  // Optional ru/en text (Neeme, 2026-12-10); empty = the Estonian text is shown.
  const [desc, setDesc] = useState<Tr>({ ru: initial?.tr?.ru?.description ?? '', en: initial?.tr?.en?.description ?? '' });
  const [eqTr, setEqTr] = useState<Record<string, Tr>>(
    Object.fromEntries((initial?.equipment ?? []).map((e, k) => [e, { ru: initial?.tr?.ru?.equipment?.[k] ?? '', en: initial?.tr?.en?.equipment?.[k] ?? '' }])),
  );
  const [pick, setPick] = useState<{ i: number; x: number; y: number } | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const t = e.target as HTMLInputElement;
    setF((p) => ({ ...p, [k]: t.type === 'number' ? Number(t.value) : t.type === 'checkbox' ? t.checked : t.value }));
  };
  const patch = (i: number, p: Partial<Item>) => setItems((xs) => xs.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: number) =>
    setItems((xs) => {
      const j = i + d;
      if (j < 0 || j >= xs.length) return xs;
      const next = [...xs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setMsg('Laen üles…');
    const body = new FormData();
    [...files].forEach((file) => body.append('files', file));
    const res = await fetch('/api/admin/upload', { method: 'POST', body });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg(data.error || 'Üleslaadimine ebaõnnestus.');
    const hasCover = items.some((x) => x.role === 'photo');
    setItems((xs) => [...xs, ...data.urls.map((src: string, i: number) => ({ src, role: !hasCover && i === 0 ? 'photo' : 'tour', caption: '', hotspots: [], ru: '', en: '' }))]);
    setMsg(`${data.urls.length} fotot lisatud. Märgi, mis on välisfoto ja mis salongituuri osa.`);
    if (fileRef.current) fileRef.current.value = '';
  }

  // A pin may only name an item from the equipment list (Neeme, 2026-12-10): click the photo, then pick the item.
  function startPin(i: number, e: React.MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('.pin, .pick')) return;
    const r = e.currentTarget.getBoundingClientRect();
    setPick({ i, x: +((e.clientX - r.left) / r.width).toFixed(3), y: +((e.clientY - r.top) / r.height).toFixed(3) });
  }
  function addPin(label: string) {
    if (!pick) return;
    patch(pick.i, { hotspots: [...items[pick.i].hotspots, { x: pick.x, y: pick.y, label }] });
    setPick(null);
  }

  async function save() {
    setBusy(true);
    setMsg('Salvestan…');
    const eq = lines(equipment);
    const tour = items.filter((x) => x.role === 'tour');
    const trFor = (l: keyof Tr) => ({ description: desc[l], equipment: eq.map((e) => eqTr[e]?.[l] ?? ''), captions: tour.map((x) => x[l]) });
    const payload = {
      ...f,
      id: initial?.id,
      demo,
      equipment: eq,
      photos: items.filter((x) => x.role === 'photo').map((x) => x.src),
      tour: tour.map(({ src, caption, hotspots }) => ({ src, caption, hotspots: hotspots.filter((h) => eq.includes(h.label)) })),
      flaws: initial?.flaws ?? [], // no longer edited or shown (Neeme, 2026-12-10); kept as they were
      tr: { ru: trFor('ru'), en: trFor('en') },
    };
    const res = await fetch('/api/admin/cars', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg(data.error || 'Salvestamine ebaõnnestus.');
    setMsg('Salvestatud. Veebileht ja portaalide feedid on uuendatud.');
    if (!initial) router.replace(`/admin/${data.id}`);
    router.refresh();
  }

  async function remove() {
    if (!initial || !window.confirm('Kustutan auto lõplikult? Kui see on müüdud, märgi pigem "Müüdud".')) return;
    const res = await fetch('/api/admin/cars', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: initial.id }) });
    if (res.ok) router.push('/admin');
    else setMsg('Kustutamine ebaõnnestus.');
  }

  const field = (label: string, k: keyof typeof EMPTY, props: React.InputHTMLAttributes<HTMLInputElement> = {}, cls = '') => (
    <label className={`field ${cls}`}>
      <span>{label}</span>
      <input className="input" value={String(f[k] ?? '')} onChange={set(k)} {...props} />
    </label>
  );
  const select = (label: string, k: keyof typeof EMPTY, opts: string[]) => (
    <label className="field">
      <span>{label}</span>
      <select className="input" value={String(f[k])} onChange={set(k)}>
        {opts.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <div>
      <div className="panel">
        <h2>Põhiandmed</h2>
        <div className="ed-grid">
          {field('Mark *', 'make', { required: true, placeholder: 'Audi' })}
          {field('Mudel *', 'model', { required: true, placeholder: 'A3' })}
          {field('Versioon', 'variant', { placeholder: 'Sportback g-tron' }, 'w2')}
          {field('Aasta *', 'year', { type: 'number', min: 1950, max: 2100 })}
          {field('Esmane reg. (AAAA-KK)', 'firstReg', { placeholder: '2015-04', pattern: '\\d{4}-\\d{2}' })}
          {field('Läbisõit, km', 'mileage', { type: 'number', min: 0, step: 100 })}
          {field('Hind, € *', 'price', { type: 'number', min: 0, step: 50 })}
          {select('Kütus', 'fuel', FUELS)}
          {select('Käigukast', 'gearbox', GEARBOXES)}
          {select('Vedu', 'drive', DRIVES)}
          {select('Keretüüp', 'body', BODIES)}
          {field('Mootor', 'engine', { placeholder: '1.4 TFSI' })}
          {field('Võimsus, kW', 'powerKw', { type: 'number', min: 0 })}
          {field('Värv', 'color')}
          {field('Automaks aastas, €', 'carTax', { type: 'number', min: 0, title: 'Transpordiameti automaksu kalkulaatorist' })}
          {field('Ülevaatus kehtib (AAAA-KK-PP)', 'inspectionUntil', { type: 'date' })}
          {field('Reg. number', 'regNr')}
          {field('VIN', 'vin', { maxLength: 17 }, 'w2')}
          <label className="check w2"><input type="checkbox" checked={f.vatIncluded} onChange={set('vatIncluded')} /> Hind sisaldab käibemaksu</label>
          <label className="field w4">
            <span>Kirjeldus (Neeme oma sõnadega)</span>
            <textarea className="input" rows={5} value={f.description} onChange={set('description')} />
          </label>
          <label className="field w4">
            <span>Varustus (üks rida = üks asi)</span>
            <textarea className="input" rows={6} value={equipment} onChange={(e) => setEquipment(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="panel">
        <h2>Tõlked (vabatahtlik)</h2>
        <p className="muted" style={{ marginBottom: 14, fontSize: 14 }}>Vene ja inglise keeles. Tühi lahter = näidatakse eestikeelset teksti.</p>
        <div className="ed-grid">
          {(['ru', 'en'] as const).map((l) => (
            <label key={l} className="field w2">
              <span>Kirjeldus ({l === 'ru' ? 'vene' : 'inglise'} keeles)</span>
              <textarea className="input" rows={4} lang={l} value={desc[l]} onChange={(e) => setDesc((d) => ({ ...d, [l]: e.target.value }))} />
            </label>
          ))}
        </div>
        {lines(equipment).length > 0 && (
          <table className="table" style={{ marginTop: 18 }}>
            <thead><tr><th>Varustus</th><th>Vene keeles</th><th>Inglise keeles</th></tr></thead>
            <tbody>
              {lines(equipment).map((e) => (
                <tr key={e}>
                  <td>{e}</td>
                  {(['ru', 'en'] as const).map((l) => (
                    <td key={l}>
                      <input className="input" lang={l} aria-label={`${e}: ${l === 'ru' ? 'vene' : 'inglise'} keeles`} value={eqTr[e]?.[l] ?? ''}
                        onChange={(ev) => setEqTr((m) => ({ ...m, [e]: { ...(m[e] ?? { ru: '', en: '' }), [l]: ev.target.value } }))} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <h2>Fotod</h2>
        <p className="muted" style={{ marginBottom: 14, fontSize: 14 }}>
          <b>Välisfoto</b>: esimene on kaanepilt. <b>Salongituur</b>: järjekorras, nagu inimene autosse istuks (uks, armatuur, konsool, tagaistmed, pagasiruum).
          Klõpsa salongifotol täpselt asja peal ja vali see varustuse nimekirjast; sildil klõpsates see kaob. Parim on 16:9 horisontaalne foto.
        </p>
        <input ref={fileRef} type="file" accept="image/*" multiple onChange={(e) => upload(e.target.files)} disabled={busy} style={{ marginBottom: 16 }} />
        <div className="photos">
          {items.map((it, i) => (
            <div className="ph" key={it.src}>
              <div className="ph-img" onClick={(e) => it.role === 'tour' && startPin(i, e)} title={it.role === 'tour' ? 'Klõpsa, et lisada silt' : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.src} alt="" />
                {it.role === 'tour' && it.hotspots.map((h, j) => (
                  <span key={j} className={`pin${h.x > 0.55 ? ' flip' : ''}`} style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%` }}>
                    <i />
                    <b onClick={() => patch(i, { hotspots: it.hotspots.filter((_, q) => q !== j) })}>{h.label} ✕</b>
                  </span>
                ))}
                {pick?.i === i && (
                  <div className="pick" style={{ left: `${Math.min(pick.x, 0.6) * 100}%`, top: `${Math.min(pick.y, 0.5) * 100}%` }}>
                    {lines(equipment).length ? (
                      lines(equipment).map((e) => <button key={e} type="button" onClick={() => addPin(e)}>{e}</button>)
                    ) : (
                      <p>Lisa enne varustus.</p>
                    )}
                    <button type="button" className="muted" onClick={() => setPick(null)}>Tühista</button>
                  </div>
                )}
              </div>
              <div className="ph-bar">
                {(['photo', 'tour'] as Role[]).map((r) => (
                  <button key={r} type="button" className="chip mini" aria-pressed={it.role === r} onClick={() => patch(i, { role: r })}>
                    {r === 'photo' ? 'Välisfoto' : 'Salongituur'}
                  </button>
                ))}
                <span style={{ marginLeft: 'auto' }} />
                <button type="button" className="chip mini" onClick={() => move(i, -1)} aria-label="Ettepoole">↑</button>
                <button type="button" className="chip mini" onClick={() => move(i, 1)} aria-label="Tahapoole">↓</button>
                <button type="button" className="chip mini" onClick={() => setItems((xs) => xs.filter((_, j) => j !== i))} aria-label="Eemalda">✕</button>
                {it.role === 'tour' && (
                  <>
                    <input className="input" placeholder='Pealkiri, nt "Juhikoht"' value={it.caption} onChange={(e) => patch(i, { caption: e.target.value })} />
                    <input className="input" lang="ru" placeholder="Pealkiri vene keeles" value={it.ru} onChange={(e) => patch(i, { ru: e.target.value })} />
                    <input className="input" lang="en" placeholder="Pealkiri inglise keeles" value={it.en} onChange={(e) => patch(i, { en: e.target.value })} />
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <h2>Müük ja portaalid</h2>
        <div className="ed-grid">
          <label className="field">
            <span>Staatus</span>
            <select className="input" value={f.status} onChange={set('status')}>
              <option value="active">Müügis</option>
              <option value="sold">Müüdud</option>
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={f.portals.auto24} onChange={(e) => setF((p) => ({ ...p, portals: { ...p.portals, auto24: e.target.checked } }))} /> auto24.ee</label>
          <label className="check"><input type="checkbox" checked={f.portals.autoportaal} onChange={(e) => setF((p) => ({ ...p, portals: { ...p.portals, autoportaal: e.target.checked } }))} /> autoportaal.ee</label>
          {initial?.demo && (
            <label className="check"><input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} /> Näidisauto (ei saadeta portaalidesse)</label>
          )}
        </div>
      </div>

      <div className="sticky-save">
        <span className="muted" role="status" style={{ marginRight: 'auto', paddingLeft: 12, fontSize: 14 }}>{msg}</span>
        {initial && <button type="button" className="btn btn-glass" onClick={remove}>Kustuta</button>}
        <button type="button" className="btn btn-solid" onClick={save} disabled={busy}>Salvesta</button>
      </div>
    </div>
  );
}
