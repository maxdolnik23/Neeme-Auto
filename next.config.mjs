/** @type {import('next').NextConfig} */
export default {
  images: { formats: ['image/avif', 'image/webp'], qualities: [75, 80, 85] },
  // Put <title>/<meta> in <head> for every visitor. Next 15 otherwise streams them into <body>
  // for user agents it doesn't list as bots, which hides them from some search and AI crawlers.
  htmlLimitedBots: /.*/,
};
