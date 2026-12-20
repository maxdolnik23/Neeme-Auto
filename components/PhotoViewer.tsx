'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Hotspot } from '@/lib/car';
import { t, type Lang } from '@/lib/i18n';
import { MAX_MARKS, decodeMarks, encodeMarks, type Mark } from '@/lib/look';
import VisitPlan, { type Day } from './VisitPlan';

export type Photo = { src: string; caption?: string; pins?: Hotspot[] };
type Props = { slug: string; name: string; photos: Photo[]; clip?: { src: string; poster: string; date: string }; days: Day[] | null; lang: Lang };

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * The car's photos as something you walk through: swipe, tap to look closer, drag, and mark the spots you want to see in person.
 * The marks fill the visit plan beside the photos and go to Neeme as a link. Works with plain photos, captions are optional.
 * `days` is null for a sold car: photos only, no plan.
 */
export default function PhotoViewer({ slug, name, photos, clip, days, lang }: Props) {
  const d = t(lang), l = d.look;
  // Slides in order: first photo, the film of the car on the lot, the other photos, and what only a visit can answer.
  const slides: (number | 'clip' | 'end')[] = [0, ...(clip ? (['clip'] as const) : []), ...photos.slice(1).map((_, i) => i + 1), ...(days ? (['end'] as const) : [])];
  const [at, setAt] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null); // photo being looked at closely
  const [marks, setMarks] = useState<Mark[]>([]);
  const [playing, setPlaying] = useState(false);
  const [said, setSaid] = useState(''); // for screen readers
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const strip = useRef<HTMLOListElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const focus = useRef({ x: 0.5, y: 0.5 }); // the point under the ring
  const drag = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(null);
  const ready = useRef(false);
  const slide = slides[at];
  const key = `nemm-look-${slug}`;

  // Marks come back from a shared link first, otherwise from this visitor's last visit.
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(key); } catch { /* storage blocked: start empty */ }
    const shared = decodeMarks(location.hash, photos.length);
    const list = shared.length ? shared : decodeMarks(saved, photos.length);
    ready.current = true;
    if (list.length) setMarks(list);
    if (shared.length) go(slides.indexOf(shared[0].p));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!ready.current) return;
    try { localStorage.setItem(key, encodeMarks(marks)); } catch { /* storage blocked */ }
  }, [marks, key]);

  useEffect(() => {
    const s = strip.current!, b = s.children[at] as HTMLElement | undefined;
    if (b) s.scrollTo({ left: b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' });
    const v = video.current;
    if (!v) return;
    v.muted = true;
    if (slide === 'clip' && !calm()) v.play().catch(() => {}); else v.pause();
  }, [at, slide]);

  function go(i: number) {
    const el = track.current!, n = Math.min(slides.length - 1, Math.max(0, i));
    setZoom(null);
    el.scrollTo({ left: n * el.clientWidth, behavior: calm() ? 'auto' : 'smooth' });
  }

  function aim(p: number, x: number, y: number) {
    focus.current = { x: clamp(x), y: clamp(y) };
    frames.current[p]?.style.setProperty('--x', String(focus.current.x));
    frames.current[p]?.style.setProperty('--y', String(focus.current.y));
  }
  function look(p: number, x = 0.5, y = 0.5) {
    const i = slides.indexOf(p);
    if (i !== at) track.current!.scrollTo({ left: i * track.current!.clientWidth }); // from the list: jump there first
    aim(p, x, y);
    setZoom(p);
  }
  function mark() {
    if (zoom === null || marks.length >= MAX_MARKS) return;
    setMarks([...marks, { p: zoom, ...focus.current }]);
    setSaid(l.marked(marks.length + 1));
    setZoom(null);
    root.current!.querySelector<HTMLElement>('.look-bar button')!.focus({ preventScroll: true }); // this button is about to go
  }

  function tap(e: React.MouseEvent, p: number) {
    if (drag.current?.moved) return; // that was a pan, not a tap
    const r = frames.current[p]!.getBoundingClientRect();
    look(p, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }
  function down(e: React.PointerEvent, p: number) {
    drag.current = { px: e.clientX, py: e.clientY, ...focus.current, moved: false };
    if (zoom === p) e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent, p: number) {
    const s = drag.current;
    if (zoom !== p || !s || !e.buttons) return;
    const dx = e.clientX - s.px, dy = e.clientY - s.py;
    if (!s.moved && Math.hypot(dx, dy) < 6) return;
    s.moved = true;
    const f = frames.current[p]!, r = f.getBoundingClientRect();
    f.classList.add('dragging'); // follow the finger, no easing
    aim(p, s.x - dx / r.width, s.y - dy / r.height);
  }
  const up = (p: number) => frames.current[p]?.classList.remove('dragging');

  function keys(e: React.KeyboardEvent) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === 'Escape' && zoom !== null) setZoom(null);
    else if (step && zoom !== null) aim(zoom, focus.current.x + step[0] * 0.05, focus.current.y + step[1] * 0.05);
    else if (step?.[0]) go(at + step[0]);
    else return;
    e.preventDefault();
  }

  const alt = (p: number) => `${name}, ${photos[p].caption || `${d.car.photo} ${p + 1}`}`;
  const main = slide === 'clip'
    ? { label: playing ? d.hero.film.pause : d.hero.film.play, icon: playing ? '❚❚' : '▶', act: () => { const v = video.current!; if (playing) v.pause(); else v.play().catch(() => {}); } }
    : { label: zoom === null ? l.zoom : l.out, icon: zoom === null ? '+' : '−', act: () => (zoom === null ? look(slide as number) : setZoom(null)) };
  const caption = slide === 'clip' ? l.clip(clip!.date) : typeof slide === 'number' ? photos[slide].caption : '';

  return (
    <div className="look" ref={root}>
      <div>
        <div className={`look-stage${zoom !== null ? ' is-zoom' : ''}`} role="group" aria-roledescription={l.viewer} aria-label={`${d.car.photos}: ${name}`} onKeyDown={keys}>
          <ul className="look-track" ref={track} tabIndex={-1} onScroll={(e) => { const i = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth); if (i !== at) setAt(i); }}>
            {slides.map((s, i) => (
              <li key={s} className="look-slide" inert={i !== at || undefined}>
                {s === 'clip' ? (
                  <video ref={video} src={clip!.src} poster={clip!.poster} muted loop playsInline preload="none" disablePictureInPicture aria-label={l.clip(clip!.date)}
                    onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
                ) : s === 'end' ? (
                  <div className="look-end">
                    <h2>{l.endH}</h2>
                    <p>{l.endP}</p>
                    <button type="button" className="btn btn-solid" onClick={() => document.getElementById('aeg')!.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' })}>{l.endBtn}</button>
                  </div>
                ) : (
                  <div className="look-frame" ref={(el) => { frames.current[s] = el; }} onClick={(e) => tap(e, s)}
                    onPointerDown={(e) => down(e, s)} onPointerMove={(e) => move(e, s)} onPointerUp={() => up(s)} onPointerCancel={() => up(s)}>
                    <Image src={photos[s].src} alt={alt(s)} fill draggable={false} priority={s === 0} loading={s === 0 ? undefined : Math.abs(i - at) < 2 ? 'eager' : 'lazy'}
                      sizes={zoom === s ? '1600px' : '(max-width: 1000px) 100vw, 900px'}
                      onLoad={(e) => e.currentTarget.parentElement?.style.setProperty('--ar', String(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight))} />
                    {photos[s].pins?.map((h) => (
                      <span key={h.label} className={`pin on${h.x > 0.55 ? ' flip' : ''}`} style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%` }}><i aria-hidden="true" /><b>{h.label}</b></span>
                    ))}
                    {marks.map((m, n) => m.p === s && (
                      <button key={n} type="button" className="look-mark" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }} aria-label={l.spot(n + 1)}
                        onClick={(e) => { e.stopPropagation(); look(m.p, m.x, m.y); }}>{n + 1}</button>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>

          <span className="look-ring" aria-hidden="true" />
          {zoom === null && at > 0 && <button type="button" className="look-arrow prev" aria-label={l.prev} onClick={() => go(at - 1)}>←</button>}
          {zoom === null && at < slides.length - 1 && <button type="button" className="look-arrow next" aria-label={l.next} onClick={() => go(at + 1)}>→</button>}
          <div className="look-bar">
            {slide !== 'end' && <button type="button" className="btn btn-glass" onClick={main.act}><span aria-hidden="true">{main.icon}</span> {main.label}</button>}
            {zoom !== null && days && <button type="button" className="btn btn-solid" onClick={mark} disabled={marks.length >= MAX_MARKS}>{l.mark}</button>}
            {zoom === null && <span className="look-count">{caption && <b>{caption}</b>}{at + 1} / {slides.length}</span>}
          </div>
          <p className="sr-only" aria-live="polite">{said}</p>
        </div>

        <ol className="look-strip" ref={strip}>
          {slides.map((s, i) => (
            <li key={s}>
              <button type="button" aria-current={i === at || undefined} onClick={() => go(i)}
                aria-label={s === 'clip' ? l.clip(clip!.date) : s === 'end' ? undefined : alt(s)}>
                {s === 'end' ? <span className="look-thumb-end">{l.endThumb}</span> : <Image src={s === 'clip' ? clip!.poster : photos[s].src} alt="" fill sizes="96px" />}
                {s === 'clip' && <span className="look-thumb-play" aria-hidden="true">▶</span>}
                {typeof s === 'number' && marks.some((m) => m.p === s) && <i aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ol>
        <p className="look-hint">
          {zoom !== null ? l.drag : marks.length && days ? <>{l.marked(marks.length)} <a href="#aeg">{l.endBtn} ↓</a></> : typeof slide === 'number' && l.hint}
        </p>
      </div>

      {days && (
        <VisitPlan name={name} days={days} marks={marks} photos={photos.map((p) => p.src)} lang={lang}
          onShow={(m) => { look(m.p, m.x, m.y); root.current!.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'nearest' }); }}
          onRemove={(n) => setMarks(marks.filter((_, i) => i !== n))} />
      )}
    </div>
  );
}
