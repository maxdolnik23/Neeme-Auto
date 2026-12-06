'use client';
import { useState } from 'react';
import { t, type Lang } from '@/lib/i18n';

type Option = { value: string; label: string };

/** "Küsi pakkumist" / contact form. Goes to /api/leads; n8n emails the visitor and Neeme. */
export default function BookingForm({ lang, cars, preselect = '' }: { lang: Lang; cars: Option[]; preselect?: string }) {
  const d = t(lang).form;
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    const data = { ...Object.fromEntries(new FormData(e.currentTarget)), lang };
    const res = await fetch('/api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).catch(() => null);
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
        <span>{d.email}</span>
        <input className="input" name="email" type="email" required autoComplete="email" />
      </label>
      <label className="field">
        <span>{d.phone}</span>
        <input className="input" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+372 5123 4567" pattern="[+0-9][0-9 \-]{5,}" />
      </label>
      <label className="field">
        <span>{d.car}</span>
        <select className="input" name="car" defaultValue={preselect}>
          <option value="">{d.general}</option>
          {cars.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </label>
      <label className="field full">
        <span>{d.message}</span>
        <textarea className="input" name="message" rows={4} />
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
