import { after } from 'next/server';
import { bodyWithin, formGuard } from '@/lib/guard';
import { MAX_PHOTOS, MAX_PHOTO_BYTES, handleLead, handlePending, handleUpdate } from '@/lib/leads';

export type { Lead } from '@/lib/leads';

/** Test-drive / enquiry form. Logic and the n8n contract live in lib/leads.ts. */
// Visitor: answered at once, n8n gets the lead after the response. 6 sends per 10 minutes from one address, 300 a day in all.
export async function POST(req: Request) {
  const stop = formGuard(req, 'lead', 6, 300);
  if (stop) return stop;
  const photos = (req.headers.get('content-type') || '').startsWith('multipart/form-data');
  const body = await bodyWithin(req, photos ? MAX_PHOTOS * MAX_PHOTO_BYTES + 100_000 : 20_000);
  return body ? handleLead(body, after) : Response.json({ error: 'Fotod on liiga suured.' }, { status: 413 });
}
export const PATCH = (req: Request) => handleUpdate(req); // n8n: first reply sent / watchdog alerted
export const GET = (req: Request) => handlePending(req); // n8n watchdog: leads still waiting for a reply
