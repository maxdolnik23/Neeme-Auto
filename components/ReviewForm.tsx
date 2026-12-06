'use client';
import { useState } from 'react';

const LABELS = ['', 'Halb', 'Kesine', 'Rahuldav', 'Hea', 'Suurepärane'];

export default function ReviewForm({ token, name }: { token?: string; name?: string }) {
  const [rating, setRating] = useState(0);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<{ googleUrl?: string; followUp?: boolean }>({});
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rating) return setError('Vali hinne ühest viieni.'), setState('error');
    setState('sending');
    const data = { ...Object.fromEntries(new FormData(e.currentTarget)), rating, token };
    const res = await fetch('/api/review', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).catch(() => null);
    const body = await res?.json().catch(() => null);
    if (res?.ok) return setResult(body), setState('done');
    setError(body?.error || 'Saatmine ei õnnestunud. Proovi uuesti.');
    setState('error');
  }

  if (state === 'done') {
    return (
      <div className="form-ok" role="status">
        <h2 className="review-h">Aitäh{name ? `, ${name.split(' ')[0]}` : ''}.</h2>
        {result.followUp && <p className="muted" style={{ marginBottom: 16 }}>Neeme loeb su tagasiside läbi ja võtab sinuga ühendust.</p>}
        {result.googleUrl ? (
          <>
            <p className="muted" style={{ marginBottom: 20 }}>
              Kas jagaksid oma kogemust ka Google&apos;is? Ausad arvustused aitavad järgmisel ostjal otsustada.
            </p>
            <a className="btn btn-solid" href={result.googleUrl} target="_blank" rel="noopener">
              Kirjuta Google&apos;i arvustus <span className="arrow" aria-hidden="true">→</span>
            </a>
          </>
        ) : (
          <p className="muted">Sinu tagasiside on Neemeni jõudnud.</p>
        )}
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <fieldset className="full stars" aria-describedby="stars-help">
        <legend className="field-label">Kuidas ostukogemus läks?</legend>
        <div className="stars-row">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className={`star${n <= rating ? ' on' : ''}`}>
              <input type="radio" name="stars" value={n} checked={rating === n} onChange={() => setRating(n)} />
              <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="currentColor" /></svg>
              <span className="sr">{n} – {LABELS[n]}</span>
            </label>
          ))}
        </div>
        <p id="stars-help" className="form-note" aria-live="polite">{rating ? `${rating}/5 · ${LABELS[rating]}` : 'Vali 1 kuni 5 tärni.'}</p>
      </fieldset>
      {!token && (
        <label className="field full">
          <span>Nimi (soovi korral)</span>
          <input className="input" name="name" autoComplete="name" />
        </label>
      )}
      <label className="field full">
        <span>Mida Neeme võiks paremini teha või mis meeldis? (soovi korral)</span>
        <textarea className="input" name="comment" rows={4} />
      </label>
      <label className="hp" aria-hidden="true">Veebileht <input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="full" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <button className="btn btn-solid" disabled={state === 'sending'}>
          {state === 'sending' ? 'Saadan…' : 'Saada tagasiside'} <span className="arrow" aria-hidden="true">→</span>
        </button>
        {state === 'error' && <p className="form-err" role="alert">{error}</p>}
      </div>
    </form>
  );
}
