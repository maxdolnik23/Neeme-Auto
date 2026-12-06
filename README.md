# Nemm Autokeskus: kasutatud autod Tartus

Next.js 15 site: scroll-driven hero film, a per-car interior tour built from ordinary photos, an admin for adding cars, and stock feeds for auto24.ee and autoportaal.ee.

## Run

```
npm install
npm run dev      # http://localhost:3100
npm test         # payment maths + feed rules
```

Admin: http://localhost:3100/admin. The username is `neeme`, and the password is in `.env.local` (`ADMIN_PASSWORD`).

## How the portals connect

The website is the one place cars get entered. Each portal reads its feed URL on its own schedule:

- `/feeds/auto24.xml` needs an XML-import contract with AllePal OÜ, which costs a monthly fee on top of listing prices.
- `/feeds/autoportaal.xml` is free for company listings but needs an Estonian business registry code. Join at autoportaal.ee/automuugiettevottele.

Adding a car, changing its price, marking it sold or unticking a portal changes the feed immediately. Cars flagged `demo` are never sent. Once each portal sends its import spec, map the field names in `lib/feed.ts`.

Syncing the other way (a listing made on auto24 showing up here) needs auto24's agreement. Autoportaal forbids pulling data from its pages without one.

## Before launch

1. Delete the 4 demo cars in admin and add the real ones, with 16:9 photos.
2. Fill in `lib/site.ts`: phone, email, street address, opening hours, and `sameAs` links (Google Business Profile, auto24/autoportaal seller pages, social profiles).
3. Have Neeme read the FAQ in `app/page.tsx` and the feature copy.
4. Set `SITE_URL`, `ADMIN_PASSWORD`, `INDEXNOW_KEY` (any random 32-character string) and `N8N_LEADS_WEBHOOK` on the server.
5. Move `data/` and `public/uploads/` to a database and object storage. The JSON-file store is meant for a single server.
6. Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Rebuilt as Nemm Autokeskus (2026-12-04)

Built from Neeme's feedback document (on the nemm.lovable.app demo), keeping this site's dark look.

- **Languages:** Estonian at `/`, Russian at `/ru`, English at `/en` (`middleware.ts` rewrites to `app/(site)/[lang]`). All text is in `lib/i18n.ts`. Blog articles are Estonian only.
- **Pages:** home, `/autod`, `/autod/<slug>`, `/auto-vahetus`, `/partnerid`, `/meist`, `/kontakt`, `/blogi`, `/blogi/<slug>`. Admin and the review flow live in `app/(tools)`.
- **Company details:** `lib/site.ts` holds Nemm Autokeskus OÜ, Võru tn 173, 50115 Tartu, +372 501 7223, nemm@nemm.ee, hours, and the partners GS Motors and Crossar.
- **Contact:** WhatsApp buttons with a pre-written message, plus a call button in the nav.
- **Trade-in form:** name, phone, email and plate are required; photos are optional. Photos are saved to `data/tradein/<lead id>/` and served to the admin at `/api/admin/tradein/<id>/<file>`.
- **Removed:** the leasing calculator and the down payment.
- **Reviews:** real Google quotes in `lib/google-reviews.ts`. The profile average (3.7 from 60 reviews) is not shown.
- **auto24 → site:** set `AUTO24_API_KEY` (Neeme's dealer key from auto24) and `/autod` shows his auto24 listings, rendered on the server (`lib/auto24.ts`). Its output format hasn't been seen yet.
- **Logo:** `components/Logo.tsx` is a redraw for dark backgrounds. Replace it with the vector original when Neeme sends it.
- **Lighthouse (production build, mobile):** SEO, accessibility and best practices score 100 on 8 pages. Performance is 93–97, with the logo intro included.
