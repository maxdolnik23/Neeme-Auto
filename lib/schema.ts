import { scriptJson } from './guard';
import { href, t, type Lang } from './i18n';
import { SITE, siteUrl } from './site';

/** The business, one @id everywhere. Every page links to it; local SEO and AI answers read it. */
export function dealer(lang: Lang) {
  const base = siteUrl();
  return {
    '@type': 'AutoDealer',
    '@id': `${base}/#dealer`,
    name: SITE.name,
    legalName: SITE.legalName,
    url: base + href(lang),
    logo: `${base}/icon.svg`,
    image: `${base}/brand/nemm-plats.jpg`,
    description: t(lang).meta.homeDesc,
    // Selling cars in Tartu since 2001 as Nemm Auto OÜ; Nemm Autokeskus OÜ (the legal name above) since 2008 (Neeme, 2026-12-15).
    alternateName: 'Nemm Auto',
    foundingDate: '2008',
    telephone: SITE.phone,
    email: SITE.email,
    address: { '@type': 'PostalAddress', streetAddress: SITE.address, postalCode: SITE.postalCode, addressLocality: SITE.city, addressCountry: 'EE' },
    ...(SITE.geo && { geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng } }),
    hasMap: SITE.googleMapsUrl,
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '15:00' },
    ],
    areaServed: [{ '@type': 'City', name: 'Tartu' }, { '@type': 'AdministrativeArea', name: 'Tartumaa' }, { '@type': 'Country', name: 'Eesti' }],
    availableLanguage: ['et', 'ru', 'en'],
    sameAs: SITE.sameAs,
    founder: { '@type': 'Person', name: SITE.owner },
    knowsAbout: ['kasutatud autod', 'auto vahetus', 'autod Saksamaalt', 'proovisõit', 'omanikuvahetus Transpordiametis'],
    makesOffer: { '@type': 'Offer', itemOffered: { '@type': 'Service', name: t(lang).nav.trade } },
  };
}

export const breadcrumb = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: siteUrl() + url })),
});

export const ld = (...graph: object[]) => ({ __html: scriptJson({ '@context': 'https://schema.org', '@graph': graph }) });
