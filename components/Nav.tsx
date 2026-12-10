'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import Logo from './Logo';
import { LANGS, href, t, type Lang } from '@/lib/i18n';
import { SITE, tel } from '@/lib/site';

const LABEL: Record<Lang, string> = { et: 'EST', ru: 'RUS', en: 'ENG' };
const NAMES: Record<Lang, string> = { et: 'Eesti keel', ru: 'Русский', en: 'English' };

export default function Nav({ lang }: { lang: Lang }) {
  const d = t(lang).nav;
  // The same page in another language. Strip any language prefix, whether the path arrives rewritten or not.
  const rest = (usePathname() || '/').replace(/^\/(et|ru|en)(?=\/|$)/, '') || '/';
  const menu = useRef<HTMLDetailsElement>(null);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => { if (menu.current) menu.current.open = false; }, [rest]); // close the phone menu after navigating

  // See-through at the top and over the films and photos (Neeme, 2026-12-10); glass over content and big headings.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const nav = bar.current;
      if (!nav) return;
      const { top, bottom } = nav.getBoundingClientRect();
      const all = (sel: string) => [...document.querySelectorAll(sel)].map((el) => el.getBoundingClientRect());
      const clear = scrollY < 10 || (
        all('.hero, .car-hero, .tour, [data-clear]').some((r) => r.top <= top && r.bottom >= bottom) &&
        !all('main h1, main h2, main .feat').some((r) => r.bottom > top && r.top < bottom) // never see-through over a heading
      );
      nav.classList.toggle('solid', !clear);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(check); };
    check();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => { removeEventListener('scroll', queue); removeEventListener('resize', queue); cancelAnimationFrame(frame); };
  }, [rest]);

  const links: [string, string][] = [
    ['/autod', d.cars], ['/auto-vahetus', d.trade], ['/partnerid', d.partners], ['/meist', d.about], ['/blogi', d.blog], ['/kontakt', d.contact],
  ];
  const langs = (
    <ul className="langs" aria-label={d.lang}>
      {LANGS.map((l) => (
        <li key={l}>
          <Link href={href(l, rest)} hrefLang={l} lang={l} aria-current={l === lang ? 'true' : undefined} title={NAMES[l]}>
            {LABEL[l]}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <header className="nav" ref={bar}>
      <Link href={href(lang)} className="nav-mark">
        <Logo title={d.homeAria} />
      </Link>
      <nav className="nav-links" aria-label={d.main}>
        {links.map(([p, label]) => (
          <Link key={p} href={href(lang, p)} aria-current={rest === p || rest.startsWith(p + '/') ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
      <div className="nav-end">
        {langs}
        <a className="btn btn-solid nav-cta" href={tel(SITE.phone)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
          <span className="nav-phone">{SITE.phone}</span><span className="nav-call">{d.call}</span>
        </a>
        <details className="nav-menu" ref={menu}>
          <summary aria-label={d.menu}><span /><span /></summary>
          <div className="nav-panel">
            {links.map(([p, label]) => <Link key={p} href={href(lang, p)}>{label}</Link>)}
            {langs}
          </div>
        </details>
      </div>
    </header>
  );
}
