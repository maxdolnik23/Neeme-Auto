import type { MetadataRoute } from 'next';
import { activeCars } from '@/lib/cars';
import { ARTICLES } from '@/lib/blog';
import { LANGS, href } from '@/lib/i18n';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

// Every page in every language, each entry listing its language twins (hreflang in the sitemap as well as the page).
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const twins = (p: string) => ({ languages: Object.fromEntries(LANGS.map((l) => [l, base + href(l, p)])) });
  const page = (p: string, priority: number, extra: Partial<MetadataRoute.Sitemap[number]> = {}) =>
    LANGS.map((l) => ({ url: base + href(l, p), alternates: twins(p), priority, ...extra }));
  return [
    ...page('/', 1, { changeFrequency: 'daily' }),
    ...page('/autod', 0.9, { changeFrequency: 'daily' }),
    ...page('/auto-vahetus', 0.8),
    ...page('/meist', 0.6),
    ...page('/kontakt', 0.7),
    ...page('/partnerid', 0.5),
    ...page('/blogi', 0.5),
    ...activeCars().flatMap((c) =>
      page(`/autod/${c.slug}`, 0.8, {
        lastModified: c.updatedAt,
        images: [...c.photos, ...c.tour.map((s) => s.src)].map((p) => base + p), // Google Images is a car-shopping channel too
      }),
    ),
    ...ARTICLES.map((a) => ({ url: `${base}/blogi/${a.slug}`, lastModified: a.date, priority: 0.6 })),
  ];
}
