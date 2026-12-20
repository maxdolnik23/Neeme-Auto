// Business details shown on the site and in structured data (Google, Bing, AI answers).
// Source: Neeme's own demo (nemm.lovable.app) and the shared lot's public listing (Võru tn 173, Tartu).
// Empty values are hidden. Everything here must match the Google Business Profile exactly.
export const SITE = {
  name: 'Nemm Autokeskus',
  legalName: 'Nemm Autokeskus OÜ',
  owner: 'Neeme Pastik',
  founded: 2001,
  city: 'Tartu',
  phone: '+372 501 7223',
  whatsapp: '3725017223', // wa.me number, digits only
  email: 'nemm@nemm.ee',
  address: 'Võru tn 173',
  postalCode: '50115',
  geo: { lat: 58.3526, lng: 26.7238 } as null | { lat: number; lng: number },
  // schema.org openingHours + what the site prints
  openingHours: ['Mo-Fr 09:00-17:00', 'Sa 09:00-15:00'],
  hours: { weekdays: '09:00–17:00', saturday: '09:00–15:00' },
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=V%C3%B5ru+tn+173%2C+50115+Tartu%2C+Estonia',
  // Profiles that prove this is one real business: Google Business Profile, auto24 + autoportaal seller pages,
  // Facebook, Instagram. AI answers lean on these cross-site mentions. Add each one as soon as it exists.
  sameAs: ['https://maps.google.com/?cid=11826703334686016322'] as string[],
  googleMapsUrl: 'https://www.google.com/maps/place/?q=place_id:ChIJg668UE4360YRQkPjtwXkIKQ',
  // Neeme's own dealer page on auto24, as linked from the "Sõidukid" menu of the old nemm.ee.
  auto24Url: 'https://www.auto24.ee/clients/nemm/used/list.php?language=EST',
  googleReviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJg668UE4360YRQkPjtwXkIKQ',
};

export const PARTNERS = [
  {
    id: 'gs-motors',
    name: 'GS Motors',
    url: 'https://www.gsmotors.ee/',
    logo: '/partners/gs-motors.png',
    phone: '+372 508 8755',
    email: 'info@gsmotors.ee',
    address: 'Võru tn 173, Tartu',
  },
  {
    id: 'crossar',
    name: 'Crossar OÜ',
    url: 'https://www.crossar.ee/',
    logo: '/partners/crossar.png',
    phone: '+372 502 7575',
    email: 'crossar77@gmail.com',
    address: 'Võru tn 173, Tartu',
  },
  {
    id: 'refonda',
    name: 'BLRT Refonda Baltic OÜ',
    url: 'https://www.refonda.ee/',
    logo: '/partners/refonda.png',
    phone: '+372 610 2933',
    email: 'refonda@blrt.ee',
    address: '',
  },
];

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
export const siteUrl = () => (process.env.SITE_URL || vercelUrl || 'http://localhost:3100').replace(/\/$/, '');
/** The online preview for Neeme (no SITE_URL set yet) stays out of search engines until nemm.ee goes live. */
export const isDemo = () => !!process.env.VERCEL && !process.env.SITE_URL;
export const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;
export const mailto = (subject?: string) => `mailto:${SITE.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
export const wa = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
