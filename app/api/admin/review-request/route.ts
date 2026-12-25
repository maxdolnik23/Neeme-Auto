import { NextResponse } from 'next/server';
import { getRequests, postHook, saveRequests, type ReviewRequest } from '@/lib/reviews';
import { adminOnly } from '@/lib/guard';
import { siteUrl } from '@/lib/site';

const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);

/** Admin: a car was handed over. Creates the buyer's personal review link and hands it to n8n to send. */
export async function POST(req: Request) {
  const stop = adminOnly(req);
  if (stop) return stop;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const row: ReviewRequest = {
    token: crypto.randomUUID().replace(/-/g, '').slice(0, 16),
    name: str(b.name, 80),
    email: str(b.email, 120),
    phone: str(b.phone, 30),
    car: str(b.car, 120),
    createdAt: new Date().toISOString(),
  };
  if (!row.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email)) { // email only for now (no SMS until Twilio is decided)
    return NextResponse.json({ error: 'Lisa ostja nimi ja e-posti aadress.' }, { status: 400 });
  }
  const rows = getRequests();
  rows.unshift(row);
  saveRequests(rows);
  const url = `${siteUrl()}/arvustus/${row.token}`;
  // n8n sends the message today and one reminder after 3 days if the buyer hasn't answered.
  await postHook(process.env.N8N_REVIEW_REQUEST_WEBHOOK, { ...row, url, statusUrl: `${siteUrl()}/api/review?token=${row.token}` });
  return NextResponse.json({ url });
}
