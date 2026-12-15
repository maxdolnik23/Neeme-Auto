import { t, type Lang } from '@/lib/i18n';
import { SITE, mailto, tel, wa } from '@/lib/site';

export const WaIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2m0 1.8a8.2 8.2 0 1 1-4.2 15.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8M8.6 7.2c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.4 2.5 1 3 .8 3.5.7.6 0 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4l-.5-.3-1.8-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.2 0-.4.1-.5l.4-.5.3-.4v-.5l-.9-2c-.2-.5-.4-.5-.6-.5z" /></svg>
);
export const PhoneIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
);

export const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></svg>
);

/** Call + WhatsApp (pre-written message) + e-mail (nemm@nemm.ee) + optional "Küsi pakkumist" jump. */
export function Actions({ lang, waText, mailSubject, offerHref }: { lang: Lang; waText: string; mailSubject?: string; offerHref?: string }) {
  const d = t(lang).car;
  return (
    <div className="ctas">
      <a className="btn btn-glass" href={tel(SITE.phone)}><PhoneIcon /> {d.call}</a>
      <a className="btn btn-wa" href={wa(waText)} target="_blank" rel="noopener"><WaIcon /> {d.whatsapp}</a>
      <a className="btn btn-glass" href={mailto(mailSubject)}><MailIcon /> {d.mail}</a>
      {offerHref && <a className="btn btn-solid" href={offerHref}>{d.offer} <span className="arrow" aria-hidden="true">→</span></a>}
    </div>
  );
}

/** Address, phone, email, hours: the same NAP everywhere (local SEO). */
export function ContactLines({ lang }: { lang: Lang }) {
  const c = t(lang).contact;
  return (
    <div className="contact-lines">
      <dl className="nap">
        <dt>{c.address}</dt>
        <dd><a href={SITE.mapUrl} target="_blank" rel="noopener">{SITE.address}, {SITE.postalCode} {SITE.city}</a></dd>
        <dt>{c.phone}</dt>
        <dd><a href={tel(SITE.phone)}>{SITE.phone}</a></dd>
        <dt>{c.email}</dt>
        <dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd>
        <dt>{c.hours}</dt>
        <dd>{c.mf} {SITE.hours.weekdays} · {c.sat} {SITE.hours.saturday} · {c.sun} {c.closed.toLowerCase()}</dd>
      </dl>
    </div>
  );
}
