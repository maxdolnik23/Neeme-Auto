// What a browser may load on this site. 'unsafe-inline' for scripts stays: the pages are prebuilt, so Next's own inline scripts can't carry
// a one-time code. Scripts from other addresses, plug-ins, framing by other sites and forms that post elsewhere are all blocked.
const dev = process.env.NODE_ENV !== 'production';
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:", // car photos come straight from auto24
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(dev ? [] : ['upgrade-insecure-requests']),
].join('; ');

/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'], qualities: [75, 80, 85] },
  // Put <title>/<meta> in <head> for every visitor. Next 15 otherwise streams them into <body>
  // for user agents it doesn't list as bots, which hides them from some search and AI crawlers.
  htmlLimitedBots: /.*/,
  headers: async () => [{
    source: '/:path*',
    headers: [
      { key: 'Content-Security-Policy', value: CSP },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
    ],
  }],
};
