'use client';
import { useState } from 'react';
import { t, type Lang } from '@/lib/i18n';

const MAX = 8, MAX_MB = 8;

/**
 * "Soovid oma auto vahetada?" Name, phone, email and the licence plate are required; photos are optional.
 * Neeme looks the car up by its plate himself, so no make/model/mileage fields.
 */
export function TradeInForm({ lang }: { lang: Lang }) {
  const d = t(lang).trade;
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    const fd = new FormData(e.currentTarget);
    fd.delete('photos');
    files.forEach((f) => fd.append('photos', f));
    fd.set('kind', 'tradein');
    fd.set('lang', lang);
    const res = await fetch('/api/leads', { method: 'POST', body: fd }).catch(() => null);
    if (res?.ok) return setState('done');
    setError((await res?.json().catch(() => null))?.error || d.err);
    setState('error');
  }

  if (state === 'done') {
    return (
      <div className="form-ok" role="status">
        <h3>{d.okH}</h3>
        <p className="muted">{d.okP}</p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <label className="field">
        <span>{d.name}</span>
        <input className="input" name="name" required autoComplete="name" />
      </label>
      <label className="field">
        <span>{d.phone}</span>
        <input className="input" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="+372 5123 4567" pattern="[+0-9][0-9 \-]{5,}" />
      </label>
      <label className="field">
        <span>{d.email}</span>
        <input className="input" name="email" type="email" required autoComplete="email" />
      </label>
      <label className="field">
        <span>{d.plate}</span>
        <input className="input plate" name="plate" required autoCapitalize="characters" placeholder={d.platePh} maxLength={16} />
      </label>
      <label className="field full drop">
        <span>{d.photos}</span>
        <input
          className="input"
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          multiple
          onChange={(e) => setFiles([...(e.target.files || [])].filter((f) => f.size <= MAX_MB * 1024 * 1024).slice(0, MAX))}
        />
        <small className="form-note">{files.length ? files.map((f) => f.name).join(', ') : d.photosHint}</small>
      </label>
      <label className="field full">
        <span>{d.message}</span>
        <textarea className="input" name="message" rows={3} />
      </label>
      <label className="hp" aria-hidden="true">
        Website <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="full form-foot">
        <button className="btn btn-solid" disabled={state === 'sending'}>
          {state === 'sending' ? d.sending : d.send} <span className="arrow" aria-hidden="true">→</span>
        </button>
        {state === 'error' ? <p className="form-err" role="alert">{error}</p> : <p className="form-note">{d.note}</p>}
      </div>
    </form>
  );
}

/** The section used on the home page, the cars page and the bottom of every car page. */
export default function TradeIn({ lang, id = 'vahetus', h1 = false }: { lang: Lang; id?: string; h1?: boolean }) {
  const d = t(lang).trade;
  const H = h1 ? 'h1' : 'h2';
  return (
    <section id={id} className="section sheet trade" aria-labelledby={`${id}-h`}>
      <div className="wrap contact">
        <div>
          <p className="label eyebrow">{d.eyebrow}</p>
          <H id={`${id}-h`} className="contact-h">
            {d.h} <span className="serif">{d.hs}</span>
          </H>
          <p className="muted trade-p">{h1 ? d.pageP : d.p}</p>
          <ul className="ticks">{d.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
        <TradeInForm lang={lang} />
      </div>
    </section>
  );
}
