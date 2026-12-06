import { after } from 'next/server';
import { handleLead, handlePending, handleUpdate } from '@/lib/leads';

export type { Lead } from '@/lib/leads';

/** Test-drive / enquiry form. Logic and the n8n contract live in lib/leads.ts. */
export const POST = (req: Request) => handleLead(req, after); // visitor: answered at once, n8n gets the lead after the response
export const PATCH = (req: Request) => handleUpdate(req); // n8n: first reply sent / watchdog alerted
export const GET = (req: Request) => handlePending(req); // n8n watchdog: leads still waiting for a reply
