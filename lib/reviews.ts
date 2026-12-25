import fs from 'node:fs';
import path from 'node:path';

/** One buyer we asked for feedback, and what they answered. */
export type ReviewRequest = {
  token: string;
  name: string;
  email: string;
  phone: string;
  car: string;
  createdAt: string;
  rating?: number; // 1-5
  comment?: string;
  ratedAt?: string;
};

// ponytail: JSON file store like cars.json; move to the DB together with it.
const FILE = path.join(process.cwd(), 'data', 'reviews.json');

export function getRequests(): ReviewRequest[] {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw e;
  }
}

export function saveRequests(rows: ReviewRequest[]) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2));
  fs.renameSync(tmp, FILE);
}

/** Every rating at or below this also alerts Neeme, so he can call the buyer. Never hides the Google link. */
export const ALERT_AT_OR_BELOW = 3;

export async function postHook(url: string | undefined, body: unknown) {
  if (!url) return;
  await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-lead-secret': process.env.LEAD_SECRET || '' }, signal: AbortSignal.timeout(3000), body: JSON.stringify(body) })
    .catch((e) => console.error('n8n webhook failed', e)); // data is already saved; n8n is the messenger
}
