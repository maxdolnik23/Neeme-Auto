import fs from 'node:fs/promises';
import path from 'node:path';
import { config, photoDir } from '@/lib/leads';

type Ctx = { params: Promise<{ id: string; file: string }> };

/** A trade-in photo for the admin (basic auth in middleware). The email from n8n links here. */
export async function GET(_req: Request, { params }: Ctx) {
  const { id, file } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id) || !/^\d+\.(jpg|png|webp|heic)$/.test(file)) return new Response('not found', { status: 404 });
  const buf = await fs.readFile(path.join(photoDir(config().file, id), file)).catch(() => null);
  if (!buf) return new Response('not found', { status: 404 });
  const type = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic' }[file.split('.')[1]]!;
  return new Response(new Uint8Array(buf), { headers: { 'content-type': type, 'cache-control': 'private, no-store' } });
}
