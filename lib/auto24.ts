/**
 * auto24 → nemm.ee. auto24 gives each dealer an API key for showing their own auto24 listings on their own website
 * (the same mechanism as https://www.auto24.ee/api/auto24API.js, which other Tartu dealers use). This fetches that
 * HTML on the server instead of in the browser, so Google sees the listings as part of our page.
 *
 * Needs AUTO24_API_KEY: Neeme gets it from his auto24 dealer account / AllePal support. Without it nothing is shown.
 * `q` is the widget's own navigation (?auto24=… in our URL), e.g. a listing's detail view.
 * ponytail: the HTML is shown as auto24 sends it (scripts stripped, our CSS on top). Map it into our own car cards
 * once the real output is visible with Neeme's key.
 */
export async function auto24Listings(q = ''): Promise<string | null> {
  const key = process.env.AUTO24_API_KEY;
  if (!key || !/^[0-9a-f]{32}$/i.test(key)) return null;
  const safeQ = /^[\w\-/.=&?%]*$/.test(q) ? q : '';
  try {
    // Same URL the official widget builds: its own script URL + key + query.
    const res = await fetch(`https://www.auto24.ee/api/auto24API.js${key}${safeQ}`, {
      headers: { referer: process.env.SITE_URL || 'https://nemm.ee/' },
      next: { revalidate: 900 }, // new listings show up within 15 minutes
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return (await res.text())
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\son\w+="[^"]*"/gi, '');
  } catch {
    return null;
  }
}
