// IndexNow proves site ownership by serving the key at the keyLocation URL.
export function GET() {
  const key = process.env.INDEXNOW_KEY;
  return key ? new Response(key, { headers: { 'content-type': 'text/plain' } }) : new Response('Not found', { status: 404 });
}
