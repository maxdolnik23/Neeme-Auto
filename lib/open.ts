import { SITE } from './site.ts';

/** What to tell a visitor about today, in Tartu time: open until, or when it next opens. */
export type OpenState = { when: 'open' | 'today' | 'tomorrow' | 'monday'; time: string };

// Public holidays and the shortened day before four of them. We don't know Neeme's hours on these,
// so the site shows the regular hours instead of claiming he is open.
// ponytail: Good Fridays are typed in up to 2030, add more years then.
const UNSURE = ['01-01', '02-23', '02-24', '05-01', '06-22', '06-23', '06-24', '08-20', '12-23', '12-24', '12-25', '12-26', '12-31'];
const GOOD_FRIDAY = ['2027-03-26', '2028-04-14', '2029-03-30', '2030-04-19'];

const tartu = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Tallinn', dateStyle: 'short', timeStyle: 'short' }); // "2026-12-19 15:41"

/** Opening hours `offset` days after `today`; `unsure` on holidays. */
function dayAt(today: string, offset: number) {
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  const iso = d.toISOString().slice(0, 10), week = d.getUTCDay();
  const hours = week === 0 ? null : (week === 6 ? SITE.hours.saturday : SITE.hours.weekdays).split('–');
  return { iso, hours, unsure: !!hours && (UNSURE.includes(iso.slice(5)) || GOOD_FRIDAY.includes(iso)) };
}

export function openState(now = new Date()): OpenState | null {
  const [today, time] = tartu.format(now).split(' ');
  const t = dayAt(today, 0);
  if (t.unsure) return null;
  if (t.hours && time < t.hours[1]) return time >= t.hours[0] ? { when: 'open', time: t.hours[1] } : { when: 'today', time: t.hours[0] };
  const offset = dayAt(today, 1).hours ? 1 : 2; // only Sunday is closed
  const next = dayAt(today, offset);
  return next.unsure ? null : { when: offset === 1 ? 'tomorrow' : 'monday', time: next.hours![0] };
}

/** The next open days a visitor can propose, today included while there is an hour left to get there. */
export function visitDays(now = new Date(), count = 4) {
  const [today, time] = tartu.format(now).split(' ');
  const soonest = `${String(Number(time.slice(0, 2)) + 1).padStart(2, '0')}${time.slice(2)}`;
  const days: { iso: string; times: string[] }[] = [];
  for (let i = 0; days.length < count; i++) {
    const { iso, hours, unsure } = dayAt(today, i);
    if (!hours || unsure) continue;
    const times = ['10:00', '12:00', '14:00', '16:00'].filter((x) => x < hours[1] && (i > 0 || x >= soonest));
    if (times.length) days.push({ iso, times });
  }
  return days;
}
