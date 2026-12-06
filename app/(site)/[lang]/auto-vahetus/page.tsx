import type { Metadata } from 'next';
import TradeIn from '@/components/TradeIn';
import { alternates, href, t, type Lang } from '@/lib/i18n';
import { breadcrumb, dealer, ld } from '@/lib/schema';
import { siteUrl } from '@/lib/site';

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang).meta;
  return { title: d.tradeTitle, description: d.tradeDesc, alternates: alternates(lang, '/auto-vahetus') };
}

export default async function TradeInPage({ params }: Props) {
  const { lang } = await params;
  const d = t(lang);
  const base = siteUrl();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          dealer(lang),
          {
            '@type': 'Service', name: d.meta.tradeTitle, serviceType: d.nav.trade, description: d.meta.tradeDesc,
            provider: { '@id': `${base}/#dealer` }, areaServed: { '@type': 'City', name: 'Tartu' }, url: base + href(lang, '/auto-vahetus'),
          },
          breadcrumb([[d.nav.home, href(lang)], [d.nav.trade, href(lang, '/auto-vahetus')]]),
        )}
      />
      <div className="page-top-pad" />
      <TradeIn lang={lang} id="vahetus" h1 />
    </>
  );
}
