import { siteUrl } from './site';

/**
 * Tells Bing, Yandex, Seznam and Naver right away that these URLs changed.
 * Bing's index is what ChatGPT search reads, so a new car can show up there in hours, not weeks.
 * Off on localhost and when INDEXNOW_KEY is unset.
 */
export async function pingIndexNow(paths: string[]) {
  const key = process.env.INDEXNOW_KEY;
  const base = siteUrl();
  if (!key || !base.startsWith('https://')) return;
  const host = new URL(base).host;
  await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: `${base}/indexnow-key.txt`, urlList: paths.map((p) => base + p) }),
  }).catch((e) => console.error('IndexNow ping failed', e)); // indexing is a bonus, never block a save on it
}
