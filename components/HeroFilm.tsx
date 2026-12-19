'use client';
import { useEffect, useRef, useState } from 'react';

// The lot at golden hour: an 18 s loop of six shots (hero-options/source/v2/cut4k.py, kept outside git).
// Each of the five points owns a stretch of it, switching halfway through the crossfade.
const CUTS = [0, 6.625, 9.375, 12.125, 14.625]; // lot + sign, the row, the wheel, the paint, the office
const END = 18;
const FADE = 0.375; // jump past the rest of the crossfade when a point is clicked
const PHONE = '(max-width: 760px), (orientation: portrait)';

type Labels = { play: string; pause: string; note: string };

/** Opening film behind the first screen. The poster is the first frame, so the page never waits for the video. */
export default function HeroFilm({ points, labels, alt, children }: { points: string[]; labels: Labels; alt: string; children: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const wanted = useRef(false); // false while the visitor has it paused, or asked for less motion or data
  const [on, setOn] = useState(false);
  const [at, setAt] = useState(0);

  const play = () => { video.current?.play().catch(() => {}); }; // refused in iOS low power mode: the poster and the play button stay

  useEffect(() => {
    const v = video.current!;
    v.muted = true; // React doesn't write the attribute, and phones only autoplay muted video
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    wanted.current = !saveData && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = true;
    const start = () => { if (seen && wanted.current) play(); };
    if (document.readyState === 'complete') start(); // fetch the film only after the page itself is in
    else addEventListener('load', start, { once: true });
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (document.readyState !== 'complete') return;
      if (seen) start(); else v.pause();
    });
    io.observe(section.current!);
    return () => { io.disconnect(); removeEventListener('load', start); };
  }, []);

  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const tick = () => {
      const now = video.current!.currentTime;
      const i = CUTS.findLastIndex((c) => now >= c);
      const p = Math.min(1, (now - CUTS[i]) / ((CUTS[i + 1] ?? END) - CUTS[i]));
      setAt(i);
      [...list.current!.children].forEach((li, n) => (li as HTMLElement).style.setProperty('--p', String(n < i ? 1 : n > i ? 0 : p)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]);

  const jump = (i: number) => {
    wanted.current = true;
    video.current!.currentTime = i ? CUTS[i] + FADE : 0;
    play();
  };
  const toggle = () => {
    wanted.current = !on;
    if (on) video.current!.pause(); else play();
  };

  return (
    <section className="hero" ref={section} aria-labelledby="avaleht-h">
      <div className="hero-media">
        <picture>
          <source media={PHONE} srcSet="/media/lot-m.avif" type="image/avif" />
          <source srcSet="/media/lot.avif" type="image/avif" />
          <img src="/media/lot.jpg" alt={alt} fetchPriority="high" />
        </picture>
        <video ref={video} className={on ? 'ready' : undefined} muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1}
          onPlaying={(e) => { e.currentTarget.classList.add('ready'); setOn(true); }} onPause={() => setOn(false)}>
          <source media={PHONE} src="/media/lot-m-hevc.mp4" type='video/mp4; codecs="hvc1.1.6.L120.90"' />
          <source media={PHONE} src="/media/lot-m.mp4" type="video/mp4" />
          <source src="/media/lot-hevc.mp4" type='video/mp4; codecs="hvc1.1.6.L150.90"' />
          <source src="/media/lot.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="hero-first">
        {children}
        <div className="film">
          <ol className="film-points" ref={list}>
            {points.map((p, i) => (
              <li key={p}>
                <button type="button" aria-current={i === at || undefined} onClick={() => jump(i)}><i aria-hidden="true" /><span>{p}</span></button>
              </li>
            ))}
          </ol>
          <button type="button" className="film-toggle" aria-label={on ? labels.pause : labels.play} onClick={toggle}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">{on ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}</svg>
          </button>
          <p className="film-note">{labels.note}</p>
        </div>
      </div>
    </section>
  );
}
