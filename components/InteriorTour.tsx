'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { TourStop } from '@/lib/car';

const FADE = 0.74; // last quarter of each stop crossfades into the next photo
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Scroll-driven walk through the cabin, built from ordinary photos: each photo slowly pushes in
 * (a camera move), its hotspots appear, then it blurs into the next one.
 */
export default function InteriorTour({ stops, name, text }: { stops: TourStop[]; name: string; text: { label: string; head: [string, string]; intro: string; skip: string } }) {
  const trackRef = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const pins = useRef<(HTMLSpanElement | null)[][]>(stops.map(() => []));
  const bars = useRef<(HTMLElement | null)[]>([]);
  const introRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const n = stops.length;

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cur = 0, raf = 0, shown = -1;
    const tick = () => {
      const r = trackRef.current!.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
      cur = reduce ? p : cur + (p - cur) * 0.14;
      const seg = Math.min(n - 1e-4, cur * n);
      const i = Math.floor(seg), t = seg - i;

      for (let k = 0; k < n; k++) {
        const layer = layers.current[k], frame = frames.current[k];
        if (!layer || !frame) continue;
        const incoming = k === i + 1 && t > FADE ? (t - FADE) / (1 - FADE) : 0;
        const o = k === i ? 1 : incoming;
        layer.style.opacity = String(o);
        layer.style.zIndex = k === i + 1 ? '2' : '1';
        layer.style.filter = !reduce && incoming > 0 && incoming < 1 ? `blur(${((1 - incoming) * 6).toFixed(2)}px)` : 'none';
        const local = k === i ? t : k < i ? 1 : 0;
        const s = reduce ? 1 : 1.02 + 0.12 * local;
        const dx = reduce ? 0 : (k % 2 ? -1 : 1) * 1.4 * local;
        frame.style.transform = `translateX(${dx.toFixed(3)}%) scale(${s.toFixed(4)})`;
        pins.current[k].forEach((pin, j) => {
          if (!pin) return;
          pin.classList.toggle('on', k === i && t > 0.12 + j * 0.07 && t < FADE + 0.02);
          pin.style.scale = (1 / s).toFixed(4); // labels keep their size while the photo pushes in
        });
      }
      bars.current.forEach((b, k) => b && (b.style.transform = `scaleX(${k < i ? 1 : k === i ? t.toFixed(3) : 0})`));
      introRef.current?.classList.toggle('out', seg > 0.1);
      if (i !== shown) { shown = i; setActive(i); }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(trackRef.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [n]);

  if (!n) return null;
  return (
    <section className="tour" id="salong" ref={trackRef} style={{ height: `${n * 95 + 100}vh` }} aria-label={`${name} salongituur`}>
      <div className="tour-stage">
        {stops.map((s, k) => (
          <div key={s.src} className="tour-layer" ref={(el) => { layers.current[k] = el; }} style={k === 0 ? { opacity: 1 } : undefined}>
            <div className="tour-frame" ref={(el) => { frames.current[k] = el; }}>
              <Image
                src={s.src}
                alt={s.caption ? `${name}: ${s.caption}` : `${name} salong`}
                fill
                sizes="120vw"
                quality={80}
                onLoad={(e) => {
                  const im = e.currentTarget;
                  frames.current[k]?.style.setProperty('--ar', String(im.naturalWidth / im.naturalHeight));
                }}
              />
              {s.hotspots.map((h, j) => (
                <span
                  key={j}
                  className={`pin${h.x > 0.55 ? ' flip' : ''}`}
                  style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%` }}
                  ref={(el) => { pins.current[k][j] = el; }}
                >
                  <i aria-hidden="true" />
                  <b>{h.label}</b>
                </span>
              ))}
            </div>
          </div>
        ))}

        <div className="tour-ui">
          <div className="tour-intro" ref={introRef}>
            <p className="label eyebrow">{text.label} · {n}</p>
            <h2>
              {text.head[0]} <span className="serif">{text.head[1]}</span>
            </h2>
            <p>{text.intro}</p>
          </div>
          <a className="btn btn-glass mini tour-skip" href="#detailid">{text.skip}</a>
          <div className="tour-cap">
            <div aria-live="polite">
              <p className="label">{pad(active + 1)} / {pad(n)}</p>
              <h3>{stops[active]?.caption}</h3>
            </div>
            <div className="tour-rail" aria-hidden="true">
              {stops.map((s, k) => (
                <span key={s.src}><i ref={(el) => { bars.current[k] = el; }} /></span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
