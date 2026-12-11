'use client';
import { useEffect, useRef } from 'react';

// 150 frames of the Porsche 911 film (Higgsfield, 1080p), spaced by how much the picture changes, not by time,
// so every bit of scroll moves it about the same amount. WebP: ~50 KB a frame at 1600px, 7.4 MB for all.
const N = 150; // frames in /public/media/hero (f_001.webp …)
const file = (i: number) => `f_${String(i + 1).padStart(3, '0')}.webp`;
const src = (i: number, small = false) => `/media/${small ? 'hero-m' : 'hero'}/${file(i)}`;
// While the text blocks are on screen (p < KNEE) the film only reaches AT_KNEE (outside the car,
// door opening). Entering the cabin plays after the last block has left, with nothing over it.
const KNEE = 0.8;
const AT_KNEE = 0.58; // the door is open; the camera passes through the doorway after this
const frameFor = (p: number) =>
  (p < KNEE ? (p / KNEE) * AT_KNEE : AT_KNEE + ((p - KNEE) / (1 - KNEE)) * (1 - AT_KNEE)) * (N - 1);

/** Scroll-scrubbed film: the camera walks along the 911 to the driver's door, it opens, and the camera glides in to the wheel. */
export default function HeroScroll({ first, children }: { first: React.ReactNode; children: React.ReactNode }) {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const firstRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current!, canvas = canvasRef.current!, firstEl = firstRef.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    // Phones get 960px frames and every 2nd frame (~1.9 MB instead of 7.4 MB); nearest() fills the gaps.
    const small = window.matchMedia('(max-width: 900px)').matches;

    // Load every 8th frame first so a fast scroll already has something close, then fill the gaps.
    const imgs: HTMLImageElement[] = [];
    const all = Array.from({ length: N }, (_, i) => i).filter((i) => !small || i % 2 === 0 || i === N - 1);
    const coarse = all.filter((i) => i % 8 === 0 || i === N - 1);
    const order = saveData ? coarse : [...coarse, ...all.filter((i) => !coarse.includes(i))];
    let next = 0, inflight = 0, dirty = true;
    const pump = () => {
      while (inflight < 6 && next < order.length) {
        const i = order[next++];
        const im = new Image();
        im.decoding = 'async';
        inflight++;
        im.onload = im.onerror = () => { inflight--; dirty = true; pump(); };
        im.src = src(i, small);
        imgs[i] = im;
      }
    };
    // Start fetching frames only after the page has painted, so they never compete with the first view.
    if (document.readyState === 'complete') pump();
    else window.addEventListener('load', pump, { once: true });

    let dpr = 1, W = 0, H = 0;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth * dpr;
      H = canvas.clientHeight * dpr;
      canvas.width = W;
      canvas.height = H;
      dirty = true;
    };
    size();
    window.addEventListener('resize', size);

    const ready = (im?: HTMLImageElement) => !!im && im.complete && im.naturalWidth > 0;
    const nearest = (i: number) => {
      for (let d = 0; d < N; d++) {
        if (ready(imgs[i - d])) return imgs[i - d];
        if (ready(imgs[i + d])) return imgs[i + d];
      }
      return null;
    };
    const draw = (i: number) => {
      const im = nearest(i);
      if (!im) return;
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight); // cover
      const w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
      canvas.classList.add('ready');
    };

    let cur = 0, last = -1, raf = 0;
    const tick = () => {
      const r = track.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
      const target = frameFor(p);
      cur = reduce ? target : cur + (target - cur) * 0.12;
      if (Math.abs(target - cur) < 0.02) cur = target;
      const idx = Math.round(cur);
      if (idx !== last || dirty) { draw(idx); last = idx; dirty = false; }
      const t = Math.min(1, p / 0.05); // the opening copy leaves as soon as you start scrolling
      firstEl.style.opacity = String(1 - t);
      firstEl.style.transform = `translateY(${-40 * t}px)`;
      firstEl.style.visibility = t >= 1 ? 'hidden' : 'visible';
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(track);
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }, []);

  return (
    <section className="hero" ref={trackRef} aria-label="Sissejuhatus">
      <div className="hero-scene">
        {/* eslint-disable-next-line @next/next/no-img-element -- first frame, painted before JS */}
        <img className="hero-poster" src={src(0)} srcSet={`${src(0, true)} 960w, ${src(0)} 1600w`} sizes="100vw" alt="" fetchPriority="high" />
        <canvas className="hero-canvas" ref={canvasRef} aria-hidden="true" />
        <div className="hero-first" ref={firstRef}>{first}</div>
      </div>
      <div className="hero-content">{children}</div>
    </section>
  );
}
