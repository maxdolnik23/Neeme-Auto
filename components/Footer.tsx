import Link from 'next/link';
import Logo from './Logo';
import { href, t, type Lang } from '@/lib/i18n';
import { SITE, tel } from '@/lib/site';

export default function Footer({ lang }: { lang: Lang }) {
  const d = t(lang), c = d.contact;
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div className="footer-brand">
          <Logo className="footer-logo" />
          <p className="muted">{d.meta.tagline}</p>
          <address className="footer-addr">
            {SITE.legalName}<br />{SITE.address}, {SITE.postalCode} {SITE.city}<br />
            <a href={tel(SITE.phone)}>{SITE.phone}</a><br />
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </address>
        </div>
        <div>
          <p className="label">{c.hours}</p>
          <dl className="footer-hours">
            <dt>{c.mf}</dt><dd>{SITE.hours.weekdays}</dd>
            <dt>{c.sat}</dt><dd>{SITE.hours.saturday}</dd>
            <dt>{c.sun}</dt><dd>{c.closed}</dd>
          </dl>
        </div>
        <nav className="footer-links" aria-label={d.footer.nav}>
          <Link href={href(lang, '/autod')}>{d.nav.cars}</Link>
          <Link href={href(lang, '/auto-vahetus')}>{d.nav.trade}</Link>
          <Link href={href(lang, '/partnerid')}>{d.nav.partners}</Link>
          <Link href={href(lang, '/meist')}>{d.nav.about}</Link>
          <Link href={href(lang, '/blogi')}>{d.nav.blog}</Link>
          <Link href={href(lang, '/kontakt')}>{d.nav.contact}</Link>
        </nav>
        <p className="label footer-note">© {new Date().getFullYear()} {SITE.legalName} · {SITE.city} · {d.footer.rights}</p>
      </div>
    </footer>
  );
}
