'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

/** Admin: after handing over a car, send the buyer their personal feedback link (via n8n). */
export default function ReviewRequestForm({ cars }: { cars: string[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    const res = await fetch('/api/admin/review-request', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg(data.error || 'Saatmine ebaõnnestus.');
    setMsg(`Palve teele saadetud. Isiklik link: ${data.url}`);
    form.reset();
    router.refresh();
  }

  return (
    <form className="ed-grid" onSubmit={submit}>
      <label className="field"><span>Ostja nimi</span><input className="input" name="name" required /></label>
      <label className="field"><span>E-post</span><input className="input" name="email" type="email" required /></label>
      <label className="field"><span>Telefon</span><input className="input" name="phone" type="tel" placeholder="+372 5123 4567" /></label>
      <label className="field">
        <span>Auto</span>
        <select className="input" name="car">{cars.map((c) => <option key={c}>{c}</option>)}</select>
      </label>
      <div className="w4" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <button className="btn btn-solid" disabled={busy}>Saada tagasiside palve</button>
        <span className="muted" role="status" style={{ fontSize: '0.875rem', overflowWrap: 'anywhere' }}>{msg}</span>
      </div>
    </form>
  );
}
