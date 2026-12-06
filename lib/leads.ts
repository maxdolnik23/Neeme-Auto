import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID, timingSafeEqual } from 'node:crypto';

/**
 * Test-drive / enquiry leads. The site answers the visitor at once, keeps every lead in data/leads.json and hands it
 * to n8n (N8N_LEADS_WEBHOOK) after the response has gone out. n8n emails the buyer within seconds and PATCHes
 * replied_at back here; its watchdog GETs the leads that are still waiting. Both calls carry LEAD_SECRET.
 */
export type Lead = {
  id: string;
  at: string;
  name: string;
  phone: string; // optional, E.164; '' when left empty or not a phone number
  email: string; // required: the confirmation goes out by email
  car: string;
  when: string;
  message: string;
  kind?: 'enquiry' | 'tradein'; // 'tradein' = "Too oma auto vahetusse": the plate is required, photos optional
  plate?: string;
  photos?: string[]; // trade-in photos, served to the admin at /api/admin/tradein/<lead id>/<file>
  lang?: string; // the site language the visitor used, so the reply can match it
  forwarded_at?: string;
  forward_error?: string;
  replied_at?: string;
  reply_channels?: string; // "email" (SMS later, needs Twilio)
  first_response_seconds?: number;
  alerted_at?: string; // the watchdog told the team that nobody replied
};

export const config = () => ({
  // ponytail: Vercel's disk is read-only except /tmp, so the online demo keeps leads only until the instance restarts.
  file: path.join(process.env.VERCEL ? '/tmp' : process.cwd(), 'data', 'leads.json'),
  hook: process.env.N8N_LEADS_WEBHOOK || '',
  secret: process.env.LEAD_SECRET || '',
  timeoutMs: 3000,
  // Optional: if n8n can't take a lead, the site tells the team itself.
  telegram: { token: process.env.TELEGRAM_BOT_TOKEN || '', chat: process.env.TELEGRAM_CHAT_ID || '', api: 'https://api.telegram.org' },
});
type Config = ReturnType<typeof config>;

const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** '+372 5123 4567', '5123 4567', '0037251234567' -> '+37251234567'. Up to 8 digits without a country code = Estonian. '' if not a phone number. */
export function toE164(raw: string) {
  const s = raw.trim();
  if (!/^\+?[\d\s\-()]{6,}$/.test(s)) return '';
  let d = s.replace(/[\s\-()]/g, '');
  if (d.startsWith('00')) d = '+' + d.slice(2);
  if (!d.startsWith('+')) d = d.length <= 8 ? '+372' + d : '+' + d;
  return /^\+[1-9]\d{6,14}$/.test(d) ? d : '';
}

export function parseLead(b: Record<string, unknown>): { spam: true } | { error: string } | { lead: Lead } {
  if (b.website) return { spam: true }; // honeypot: bots fill hidden fields
  const email = str(b.email, 120).toLowerCase();
  const lead: Lead = {
    id: randomUUID(),
    at: new Date().toISOString(),
    name: str(b.name, 80),
    phone: toE164(str(b.phone, 30)), // optional: a typo here must not cost the lead
    email: EMAIL.test(email) ? email : '',
    car: str(b.car, 120),
    when: str(b.when, 30),
    message: str(b.message, 2000),
    ...(b.kind === 'tradein' && { kind: 'tradein' as const, plate: str(b.plate, 16).toUpperCase() }),
    ...(['et', 'ru', 'en'].includes(String(b.lang)) && { lang: String(b.lang) }),
  };
  if (!lead.name || !lead.email) return { error: 'Lisa nimi ja e-posti aadress, kuhu kinnitus saata.' };
  if (lead.kind === 'tradein' && (!lead.plate || !lead.phone)) return { error: 'Lisa telefon ja auto numbrimärk.' };
  return { lead };
}

// ponytail: one write at a time within this process (a single `next start` server). Move to the DB together with cars.json.
let queue: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn);
  queue = run.catch(() => {});
  return run;
}

export async function readLeads(file: string): Promise<Lead[]> {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw e; // never start a fresh file over one we couldn't read
  }
}

async function writeLeads(file: string, leads: Lead[]) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file + '.tmp', JSON.stringify(leads, null, 2));
  await fs.rename(file + '.tmp', file);
}

const saveLead = (lead: Lead, file: string) =>
  locked(async () => writeLeads(file, [lead, ...(await readLeads(file))]));

const updateLead = (id: string, change: (l: Lead) => void, file: string) =>
  locked(async () => {
    const leads = await readLeads(file);
    const lead = id ? leads.find((l) => l.id === id) : undefined;
    if (lead) {
      change(lead);
      await writeLeads(file, leads);
    }
    return lead;
  });

/** POST: answers the visitor straight away. `defer` is Next's after(), so the hand-off to n8n never delays the response. */
export async function handleLead(req: Request, defer: (task: () => Promise<void>) => void, cfg: Config = config()) {
  const multipart = (req.headers.get('content-type') || '').startsWith('multipart/form-data');
  const form = multipart ? await req.formData().catch(() => null) : null;
  const body = form ? Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string')) : await req.json().catch(() => ({}));
  const r = parseLead(body);
  if ('spam' in r) return Response.json({ ok: true });
  if ('error' in r) return Response.json({ error: r.error }, { status: 400 });
  if (form && r.lead.kind === 'tradein') r.lead.photos = await savePhotos(r.lead.id, form.getAll('photos'), cfg.file);
  // A failed save must not lose the lead: it still goes to n8n (and to Telegram if n8n fails too).
  await saveLead(r.lead, cfg.file).catch((e) => console.error('lead not saved to', cfg.file, e));
  defer(() => forwardLead(r.lead, cfg));
  return Response.json({ ok: true });
}

const PHOTO_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic' };
export const MAX_PHOTOS = 8, MAX_PHOTO_BYTES = 8 * 1024 * 1024;
export const photoDir = (leadsFile: string, id: string) => path.join(path.dirname(leadsFile), 'tradein', id);

/** Trade-in photos are kept next to the leads (not public). Anything that isn't a small image is skipped, never fatal. */
async function savePhotos(id: string, files: FormDataEntryValue[], leadsFile: string) {
  const saved: string[] = [];
  for (const f of files.slice(0, MAX_PHOTOS)) {
    if (typeof f === 'string' || !PHOTO_TYPES[f.type] || f.size > MAX_PHOTO_BYTES || f.size === 0) continue;
    const name = `${saved.length + 1}.${PHOTO_TYPES[f.type]}`;
    try {
      await fs.mkdir(photoDir(leadsFile, id), { recursive: true });
      await fs.writeFile(path.join(photoDir(leadsFile, id), name), Buffer.from(await f.arrayBuffer()));
      saved.push(name);
    } catch (e) {
      console.error('trade-in photo not saved', e);
    }
  }
  return saved;
}

export async function forwardLead(lead: Lead, cfg: Config = config()) {
  let error = cfg.hook ? '' : 'N8N_LEADS_WEBHOOK is not set';
  if (cfg.hook) {
    try {
      const res = await fetch(cfg.hook, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-lead-secret': cfg.secret },
        body: JSON.stringify(lead),
        signal: AbortSignal.timeout(cfg.timeoutMs),
      });
      await res.body?.cancel();
      if (!res.ok) error = `n8n answered ${res.status}`;
    } catch (e) {
      error = (e as Error).name === 'TimeoutError' ? `n8n did not answer within ${cfg.timeoutMs / 1000} s` : (e as Error).message;
    }
  }
  const at = new Date().toISOString();
  await updateLead(lead.id, (l) => (error ? (l.forward_error = error) : (l.forwarded_at = at)), cfg.file).catch((e) =>
    console.error('lead log not updated', e),
  );
  if (error) await alertTeam(lead, error, cfg);
}

async function alertTeam(lead: Lead, error: string, cfg: Config) {
  const { token, chat, api } = cfg.telegram;
  if (!token || !chat) return console.error('lead not handed to n8n:', error);
  const what = lead.kind === 'tradein' ? `Vahetusse: ${lead.plate}` : lead.car || 'Üldine küsimus';
  const text = [`Päring EI jõudnud n8n-i (${error}). Vasta ise:`, lead.name, [lead.email, lead.phone].filter(Boolean).join(' · '), what, lead.when, lead.message]
    .filter(Boolean)
    .join('\n');
  await fetch(`${api}/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text }),
    signal: AbortSignal.timeout(cfg.timeoutMs),
  }).catch((e) => console.error('telegram alert failed:', (e as Error).message));
}

function authorized(req: Request, secret: string) {
  const got = Buffer.from(req.headers.get('x-lead-secret') || '');
  const want = Buffer.from(secret);
  return want.length > 0 && got.length === want.length && timingSafeEqual(got, want);
}
const iso = (v: unknown) => (Number.isFinite(Date.parse(String(v))) ? new Date(String(v)).toISOString() : new Date().toISOString());

/** PATCH (n8n): {id, replied_at, channels} after the first reply went out, or {id, alerted_at} from the watchdog. */
export async function handleUpdate(req: Request, cfg: Config = config()) {
  if (!authorized(req, cfg.secret)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const lead = await updateLead(
    str(b.id, 64),
    (l) => {
      if (b.replied_at && !l.replied_at) {
        l.replied_at = iso(b.replied_at);
        l.reply_channels = str(b.channels, 40);
        l.first_response_seconds = Math.round((Date.parse(l.replied_at) - Date.parse(l.at)) / 100) / 10;
      }
      if (b.alerted_at && !l.alerted_at) l.alerted_at = iso(b.alerted_at);
    },
    cfg.file,
  );
  return lead
    ? Response.json({ ok: true, first_response_seconds: lead.first_response_seconds ?? null })
    : Response.json({ error: 'not found' }, { status: 404 });
}

/** GET (n8n watchdog): leads with no reply and no alert yet, older than ?older_than seconds (default 300). */
export async function handlePending(req: Request, cfg: Config = config()) {
  if (!authorized(req, cfg.secret)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const p = new URL(req.url).searchParams.get('older_than');
  const cutoff = Date.now() - (p === null || isNaN(+p) ? 300 : +p) * 1000;
  const leads = (await readLeads(cfg.file)).filter((l) => l.id && !l.replied_at && !l.alerted_at && Date.parse(l.at) <= cutoff);
  return Response.json({ leads });
}
