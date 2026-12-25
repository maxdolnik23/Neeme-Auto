import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { NextResponse } from 'next/server';
import { adminOnly, imageKind } from '@/lib/guard';

const MAX_BYTES = 25 * 1024 * 1024;

/** Saves uploaded photos as 2400px JPEGs under /public/uploads/<yyyy-mm>/ and returns their URLs. */
export async function POST(req: Request) {
  const stop = adminOnly(req);
  if (stop) return stop;
  const form = await req.formData().catch(() => null);
  const files = (form?.getAll('files') ?? []).filter((f): f is File => f instanceof File).slice(0, 60);
  if (!files.length) return NextResponse.json({ error: 'Faile pole.' }, { status: 400 });

  const month = new Date().toISOString().slice(0, 7);
  // ponytail: local disk, fine on one server. Move to object storage (InsForge/S3) when deployed.
  const dir = path.join(process.cwd(), 'public', 'uploads', month);
  await fs.mkdir(dir, { recursive: true });

  const urls: string[] = [];
  for (const file of files) {
    if (file.size > MAX_BYTES) continue;
    const raw = Buffer.from(await file.arrayBuffer());
    if (!imageKind(raw)) continue; // a real photo by its content, not by its name (SVG and others never reach sharp)
    const name = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 6)}.jpg`;
    // sharp re-encodes the image, so whatever was uploaded, only a clean JPEG is stored.
    await sharp(raw, { limitInputPixels: 80_000_000 })
      .rotate()
      .resize({ width: 2400, withoutEnlargement: true })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(path.join(dir, name));
    urls.push(`/uploads/${month}/${name}`);
  }
  if (!urls.length) return NextResponse.json({ error: 'Ainult pildid kuni 25 MB.' }, { status: 400 });
  return NextResponse.json({ urls });
}
