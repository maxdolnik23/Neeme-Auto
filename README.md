# Nemm Autokeskus: kasutatud autod Tartus

Next.js 15 site: opening film of the lot, a per-car photo viewer that ends in a planned visit, an admin for adding cars, and stock feeds for auto24.ee and autoportaal.ee.

## Run

```
npm install
npm run dev      # http://localhost:3100
npm test         # feed rules, leads, opening hours, visit days, shared photo marks
```

Admin: http://localhost:3100/admin. The username is `neeme`, and the password is in `.env.local` (`ADMIN_PASSWORD`).

## How the portals connect

The website is the one place cars get entered. Each portal reads its feed URL on its own schedule:

- `/feeds/auto24.xml` needs an XML-import contract with AllePal OÜ, which costs a monthly fee on top of listing prices.
- `/feeds/autoportaal.xml` is free for company listings but needs an Estonian business registry code. Join at autoportaal.ee/automuugiettevottele.

Adding a car, changing its price, marking it sold or unticking a portal changes the feed immediately. Cars flagged `demo` are never sent. Once each portal sends its import spec, map the field names in `lib/feed.ts`.

Syncing the other way (a listing made on auto24 showing up here) needs auto24's agreement. Autoportaal forbids pulling data from its pages without one.

## Before launch

1. Add Neeme's real stock: either set `AUTO24_API_KEY` (his auto24 dealer key) or add each car in admin with his original photos. Any photo shape works. The only car in `data/cars.json` is his BMW 530 Touring, built from his own auto24 listing; its photos carry auto24's watermark, so swap in his originals and untick `demo`.
2. Fill in `lib/site.ts`: phone, email, street address, opening hours, and `sameAs` links (Google Business Profile, auto24/autoportaal seller pages, social profiles).
3. Have Neeme read the FAQ in `app/page.tsx` and the feature copy.
4. Set `SITE_URL`, `ADMIN_PASSWORD`, `INDEXNOW_KEY` (any random 32-character string) and `N8N_LEADS_WEBHOOK` on the server.
5. Move `data/` and `public/uploads/` to a database and object storage. The JSON-file store is meant for a single server.
6. Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Rebuilt as Nemm Autokeskus (2026-12-04)

Built from Neeme's feedback document (on the nemm.lovable.app demo), keeping this site's dark look.

- **Languages:** Estonian at `/`, Russian at `/ru`, English at `/en` (`middleware.ts` rewrites to `app/(site)/[lang]`). All text is in `lib/i18n.ts`. Blog articles are in `lib/blog.ts` in all three languages.
- **Pages:** home, `/autod`, `/autod/<slug>`, `/auto-vahetus`, `/partnerid`, `/meist`, `/kontakt`, `/blogi`, `/blogi/<slug>`. Admin and the review flow live in `app/(tools)`.
- **Company details:** `lib/site.ts` holds Nemm Autokeskus OÜ, Võru tn 173, 50115 Tartu, +372 501 7223, nemm@nemm.ee, hours, and the partners GS Motors and Crossar.
- **Contact:** WhatsApp buttons with a pre-written message, plus a call button in the nav.
- **Trade-in form:** name, phone, email and plate are required; photos are optional. Photos are saved to `data/tradein/<lead id>/` and served to the admin at `/api/admin/tradein/<id>/<file>`.
- **Removed:** the leasing calculator and the down payment.
- **Reviews:** real Google quotes in `lib/google-reviews.ts`. The profile average (3.7 from 60 reviews) is not shown.
- **auto24 → site:** set `AUTO24_API_KEY` (Neeme's dealer key from auto24) and `/autod` shows his auto24 listings, rendered on the server (`lib/auto24.ts`). Its output format hasn't been seen yet.
- **Logo:** `public/brand/nemm-logo.png`, cut from Neeme's original artwork (white, red centre). Replace it with the vector original when Neeme sends it.
- **Lighthouse (production build, mobile, re-measured 2026-12-10):** accessibility, best practices and SEO score 100 on all 7 pages measured (/, /ru, /autod, the BMW page, /meist, an English article, /ru/kontakt). Performance is 100 on /, /ru and /autod after the font fix (LCP 1.1–1.9 s) and was 100 on the other four pages before it. Only Latin fonts are preloaded; Cyrillic and Latin Extended load when a page needs them. Preloading all 12 font files had pushed the /autod LCP to 4.1 s.

## Second feedback round (2026-12-10)

- **Look:** two fonts only: Montserrat caps for the main headings (the second part light italic), Inter for everything else. No red-dot labels. The nav is see-through over the films and photos and turns to glass over content and headings (`components/Nav.tsx`).
- **Hours:** Mon–Fri 9–17, Sat 9–15 (`lib/site.ts`; schema and llms.txt follow). Update the Google Business Profile to match.
- **Home:** new copy and icons; the Germany section has a tilted map of Europe (`lib/europe.ts`, from Natural Earth, public domain) and two sourced figures (KBA average car age, ADAC breakdown rate).
- **Car pages:** no condition section and no VAT note. Tour pins may only name an item from the equipment list (the admin offers only those) and must sit on it. Russian and English text for description, equipment and tour captions comes from the optional fields in admin; empty fields fall back to Estonian with a note. "Salvesta Neeme kontakt" downloads `/neeme-pastik.vcf`.
- **About:** Neeme's story with subheads, his contact box under the lot photo, the "Miks" boxes, reviews and the blog teaser.
- **Reviews:** shown in the page's language; a translation says it is one (`lib/google-reviews.ts`).

## Third round (2026-12-11)

- **Hero film:** a Porsche 911 (992) in the dark studio, made with Higgsfield: a 4K GPT Image 2.5 start frame, then a 10 s Seedance 2.5 clip at 1080p with high bitrate. It has a start frame only, because an end frame in the driver's seat made the model cut instead of move. Of its 241 frames, 150 are kept, spaced by how much the picture changes (70%) and by time (30%), so each bit of scroll moves the film by about the same amount (biggest step 1.9× the typical one; the old Audi film had 4.5×). They are WebP: 1600 px at quality 80 (7.4 MB) and 960 px at quality 78 for phones, which load every 2nd frame. `/media/hero-start.jpg` (the cars-page band) is the same 911 still.
- **BMW 530:** the listing adds "Garantii 1 kuu mootorile ja automaatkastile ainult sildihinna korral" in all three languages.
- **German car age:** 10,9 years on 1 Jan 2026 (KBA press release 09/2026).
- **Next.js 15.5.9:** Vercel's fix for the React Server Components CVEs, which blocked the first Vercel build.
- **Lighthouse (production build, mobile, 2026-12-11):** / scores 100/100/100/100; /autod 98–99 performance and 100 on the rest.

## Fourth round (2026-12-15)

- **"Kirjuta meile":** a `mailto:nemm@nemm.ee` button next to Helista and WhatsApp everywhere they appear (car pages with the car in the subject, home, contact, blog, about).
- **VAT:** when "Hind sisaldab käibemaksu" is ticked in admin, the car page shows that under the price and the card shows "sh käibemaks"; the car's schema Offer gets `valueAddedTaxIncluded: true`. Nothing shows otherwise. No demo car has it ticked.
- **Partners:** Neeme's sentence about finding the car among GS Motors' and Crossar OÜ's cars is in the intro (et/ru/en); the GS Motors card no longer repeats it.
- **History:** Nemm Auto OÜ since 2001, Nemm Autokeskus OÜ since 2008, in the about story, the "Miks" box and the about page description. Schema: `alternateName: "Nemm Auto"`, `foundingDate: 2008` (the legal name is Nemm Autokeskus OÜ).

## Fifth round (2026-12-19): the lot film and a home page built to sell

- **Opening:** an 18 s loop of the lot at golden hour replaces the 911 scroll film (`components/HeroFilm.tsx`). The poster is the film's first frame, and the video is fetched only after the page has loaded. HEVC first (1440p, phones 1080×1920), H.264 as the fallback. No autoplay with reduced motion or data saver; there is always a pause button.
- **The film is AI-enhanced** from Neeme's own lot videos, and the page says so (`hero.film.note` in `lib/i18n.ts`).
- **Neeme's five points follow the shots:** the switch times are `CUTS` in `HeroFilm.tsx`. Change them if the film is re-cut.
- **Order:** film, cars with prices, two reviews, the five points with stills, Germany, trade-in, how it works, contact over the office.
- **Open now:** `lib/open.ts` works out "open until" in Tartu time. On public holidays and the day before four of them it shows the regular hours instead. Good Friday dates are typed in up to 2030.

## Sixth round (2026-12-20): only real cars, and photos that lead to a visit

- **Stock:** the four invented cars are gone. What's left is Neeme's BMW 530 and a card linking to his own auto24 page (`SITE.auto24Url`). With fewer than four cars the home page shows them standing still, since one car rolling past four times looks like four cars. The auto24 card disappears from `/autod` once `AUTO24_API_KEY` works.
- **Don't copy listings from auto24 or autoportaal:** auto24's terms (3.6, 9.6) forbid automated requests and copying without written consent.
- **Photo viewer** (`components/PhotoViewer.tsx`) replaces the full-screen photo, the scroll tour and the gallery grid. Swipe, arrow keys or thumbnails; tap to look closer; drag so the ring sits on a detail; "Tahan seda kohapeal näha" marks it. Captions and equipment pins from the old tour still show. Plain, uncaptioned photos work.
- **Visit plan** (`components/VisitPlan.tsx`): what matters on the lot, the marked spots, a day and a time. It becomes a ready message for WhatsApp or the enquiry form. The page never says a time is booked: Neeme confirms it.
- **Marks** live in the link itself (`lib/look.ts`) and in the visitor's own browser. Nothing is stored on the server. Reordering a car's photos moves old marks.
- **Days and times** come from the opening hours (`visitDays` in `lib/open.ts`), skipping Sundays, public holidays and the short days before them.
- **Film of the car:** `clip` in `data/cars.json` (`src`, `poster`, `date`) adds a short film as the second slide. The BMW's is cut from Neeme's lot videos of 18 December 2026. Admin keeps it but can't add one yet.
