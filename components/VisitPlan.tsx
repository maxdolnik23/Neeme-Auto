'use client';
import Image from 'next/image';
import { useState } from 'react';
import { t, type Lang } from '@/lib/i18n';
import { encodeMarks, type Mark } from '@/lib/look';
import { SITE, tel, wa } from '@/lib/site';
import { PhoneIcon, WaIcon } from './Contact';

export type Day = { label: string; long: string; times: string[] };
type Props = { name: string; days: Day[]; marks: Mark[]; photos: string[]; lang: Lang; onShow: (m: Mark) => void; onRemove: (n: number) => void };

/** What to check on the lot, and when. Ends as a ready message to Neeme, who confirms the time himself. */
export default function VisitPlan({ name, days, marks, photos, lang, onShow, onRemove }: Props) {
  const l = t(lang).look;
  const [checks, setChecks] = useState([1]); // a test drive, unless they untick it
  const [day, setDay] = useState(0);
  const [time, setTime] = useState('');
  const pick = (i: number) => setChecks(checks.includes(i) ? checks.filter((c) => c !== i) : [...checks, i].sort());

  const text = [
    l.msg(name),
    time ? l.msgTime(`${days[day].long}, ${time}`) : l.msgWhen,
    checks.length > 0 && `${l.msgCheck}: ${checks.map((c) => l.checks[c].toLowerCase()).join(', ')}.`,
    marks.length > 0 && `${l.msgMarks}: ${location.origin}${location.pathname}${encodeMarks(marks)}`,
  ].filter(Boolean).join('\n');

  function viaForm() {
    const box = document.getElementById('pakkumine')!;
    box.querySelector<HTMLTextAreaElement>('[name=message]')!.value = text;
    box.scrollIntoView();
    box.querySelector<HTMLInputElement>('[name=name]')!.focus({ preventScroll: true });
  }

  return (
    <section className="plan" aria-labelledby="plan-h">
      <h2 id="plan-h">{l.planH}</h2>

      <p className="plan-q">{l.checkQ}</p>
      <div className="seg">
        {l.checks.map((c, i) => <button key={c} type="button" className="chip" aria-pressed={checks.includes(i)} onClick={() => pick(i)}>{c}</button>)}
      </div>
      {marks.length ? (
        <ul className="plan-marks">
          {marks.map((m, n) => (
            <li key={n}>
              <button type="button" className="plan-mark" onClick={() => onShow(m)} aria-label={l.spot(n + 1)} style={{ ['--x' as string]: m.x, ['--y' as string]: m.y }}>
                <Image src={photos[m.p]} alt="" width={640} height={480} sizes="400px" unoptimized={photos[m.p].startsWith('http')} />
              </button>
              <button type="button" className="plan-x" onClick={() => onRemove(n)} aria-label={`${l.remove}: ${l.spot(n + 1)}`}>×</button>
            </li>
          ))}
        </ul>
      ) : <p className="plan-hint">{l.marksHint}</p>}

      <p className="plan-q" id="aeg">{l.dayQ}</p>
      <div className="plan-row">
        {days.map((x, i) => <button key={x.long} type="button" className="chip" aria-pressed={i === day} onClick={() => { setDay(i); if (!x.times.includes(time)) setTime(''); }}>{x.label}</button>)}
      </div>
      <div className="plan-row">
        {days[day].times.map((x) => <button key={x} type="button" className="chip" aria-pressed={x === time} onClick={() => setTime(x === time ? '' : x)}>{x}</button>)}
      </div>

      <div className="plan-send">
        <a className="btn btn-wa" href={wa(text)} target="_blank" rel="noopener"><WaIcon /> {l.send}</a>
        <button type="button" className="btn btn-glass" onClick={viaForm}>{l.form}</button>
        <a className="btn btn-glass" href={tel(SITE.phone)}><PhoneIcon /> {t(lang).car.call}</a>
      </div>
      <p className="plan-hint">{l.note}</p>
    </section>
  );
}
