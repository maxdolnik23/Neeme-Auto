import { NextResponse } from 'next/server';
import { ALERT_AT_OR_BELOW, getRequests, postHook, saveRequests, type ReviewRequest } from '@/lib/reviews';
import { bodyWithin, formGuard } from '@/lib/guard';
import { SITE } from '@/lib/site';

const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);

/** n8n's reminder step asks: has this buyer answered yet? (The token is the secret.) */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('token') || '';
  const row = getRequests().find((r) => r.token === token);
  return row ? NextResponse.json({ rated: Boolean(row.ratedAt) }) : NextResponse.json({ error: 'not found' }, { status: 404 });
}

/** A buyer's answer. Everyone gets the same Google link back; low scores also alert Neeme. */
export async function POST(req: Request) {
  const stop = formGuard(req, 'review', 6, 100);
  if (stop) return stop;
  const b = (await (await bodyWithin(req, 20_000))?.json().catch(() => ({})) ?? {}) as Record<string, unknown>;
  if (b.website) return NextResponse.json({ googleUrl: SITE.googleReviewUrl }); // honeypot
  const rating = Number(b.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Vali hinne ühest viieni.' }, { status: 400 });
  }
  const comment = str(b.comment, 2000);
  const rows = getRequests();
  let row = rows.find((r) => r.token === b.token);
  if (row && row.ratedAt) return NextResponse.json({ googleUrl: SITE.googleReviewUrl }); // already answered
  if (!row) {
    // The QR card in the car has no personal token: store the answer as its own row.
    row = { token: crypto.randomUUID().replace(/-/g, '').slice(0, 16), name: str(b.name, 80), email: '', phone: str(b.phone, 30), car: '', createdAt: new Date().toISOString() } satisfies ReviewRequest;
    rows.unshift(row);
  }
  Object.assign(row, { rating, comment, ratedAt: new Date().toISOString() });
  saveRequests(rows);
  if (rating <= ALERT_AT_OR_BELOW) await postHook(process.env.N8N_REVIEW_ALERT_WEBHOOK, row);
  return NextResponse.json({ googleUrl: SITE.googleReviewUrl, followUp: rating <= ALERT_AT_OR_BELOW });
}
