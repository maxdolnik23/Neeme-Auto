/**
 * Door checks shared by the API routes, the admin pages and the middleware. Why each one exists: Strategy/website-security.md.
 * No node: imports, because the middleware runs on the Edge runtime.
 */

/** Same time for any wrong answer, so a password can't be guessed letter by letter. */
export function same(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/** Basic login for the admin. No password configured = locked. */
function rightLogin(authorization: string | null) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass || !authorization?.startsWith('Basic ')) return false;
  let login = '';
  try { login = atob(authorization.slice(6)); } catch { return false; }
  return same(login, `${process.env.ADMIN_USER || 'neeme'}:${pass}`);
}

/** The admin login: 10 wrong passwords from one address close it for 15 minutes, for the right password too. */
export function isAdmin(h: Headers) {
  const auth = h.get('authorization');
  if (!auth) return false; // a visit without a password isn't a guess
  const key = `login:${ipOf(h)}`;
  if (locked(key, 10)) return false;
  if (rightLogin(auth)) return true;
  limited(key, 10, 900_000);
  return false;
}

// ponytail: counted in memory per server process. Several instances (Vercel) each count for themselves; use a shared store or the host's firewall then.
const hits = new Map<string, { n: number; until: number }>();
export function limited(key: string, max: number, windowMs: number, now = Date.now()) {
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until <= now) hits.delete(k);
  if (hits.size > 20000) hits.clear(); // a flood of made-up addresses must not fill the memory
  const h = hits.get(key);
  if (!h || h.until <= now) { hits.set(key, { n: 1, until: now + windowMs }); return false; }
  return ++h.n > max;
}

/** Already over the limit? Doesn't count this visit. */
export const locked = (key: string, max: number, now = Date.now()) => { const h = hits.get(key); return !!h && h.until > now && h.n >= max; };

/** The address our own proxy saw: it adds the last one, everything before that can be made up by the visitor. */
export const ipOf = (h: Headers) => h.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local';

/** A browser says where a request comes from. Another website may not post here in the name of someone who is logged in. */
export function crossSite(req: Request) {
  const from = req.headers.get('sec-fetch-site');
  if (from) return from !== 'same-origin' && from !== 'none';
  const origin = req.headers.get('origin');
  if (!origin) return false; // not a browser (n8n)
  try { return new URL(origin).host !== req.headers.get('host'); } catch { return true; }
}

/** The body, or null once it is over the limit. Counts the real bytes: the content-length header may be missing or a lie. */
export async function bodyWithin(req: Request, maxBytes: number): Promise<Request | null> {
  if (Number(req.headers.get('content-length')) > maxBytes) return null;
  if (!req.body) return req;
  const parts: Uint8Array[] = [];
  let size = 0;
  const reader = req.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) { await reader.cancel(); return null; }
    parts.push(value);
  }
  return new Request(req.url, { method: req.method, headers: req.headers, body: new Blob(parts as BlobPart[]) });
}

const no = (status: number, error: string) => Response.json({ error }, { status });

/** Every admin API route starts with this. The middleware checks too, but it alone is not enough (Next.js middleware bypasses, 2025 and 2026). */
export function adminOnly(req: Request) {
  if (!isAdmin(req.headers)) return no(401, 'Sisselogimine vajalik');
  if (crossSite(req)) return no(403, 'Päring tuli teiselt lehelt.');
  return null;
}

/** Every public form starts with this: `max` sends per 10 minutes from one address, `perDay` in total. */
export function formGuard(req: Request, name: string, max: number, perDay: number) {
  if (crossSite(req)) return no(403, 'Päring tuli teiselt lehelt.');
  if (limited(`${name}:${ipOf(req.headers)}`, max, 600_000) || limited(`${name}:all`, perDay, 86_400_000)) return no(429, 'Liiga palju päringuid. Palun helista meile.');
  return null;
}

/** What the file really is, from its first bytes. The type a browser sends along can be made up. */
export function imageKind(b: Uint8Array): 'jpg' | 'png' | 'webp' | 'heic' | null {
  const s = String.fromCharCode(...b.slice(0, 12));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (s.startsWith('\x89PNG\r\n\x1a\n')) return 'png';
  if (s.startsWith('RIFF') && s.slice(8) === 'WEBP') return 'webp';
  if (s.slice(4, 8) === 'ftyp' && /^(heic|heix|mif1|msf1|hevc)$/.test(s.slice(8))) return 'heic';
  return null;
}

/** JSON for inside a <script> tag. Advert text from auto24 goes in there, and a "</script>" in it would otherwise run as code on every visitor's screen. */
export const scriptJson = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');
