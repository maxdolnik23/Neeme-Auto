import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Intro from '@/components/Intro';
import RevealObserver from '@/components/RevealObserver';
import { fonts } from '@/lib/fonts';
import { LANGS, OG_LOCALE, isLang, t, type Lang } from '@/lib/i18n';
import { SITE, isDemo, siteUrl } from '@/lib/site';
import '../../globals.css';

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const d = t(lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: d.meta.homeTitle, template: `%s | ${SITE.name}` },
    description: d.meta.homeDesc,
    applicationName: SITE.name,
    openGraph: { type: 'website', locale: OG_LOCALE[lang], siteName: SITE.name, images: ['/media/og.jpg'] },
    twitter: { card: 'summary_large_image' },
    formatDetection: { telephone: false },
    ...(isDemo() && { robots: { index: false, follow: false } }),
  };
}

export const viewport: Viewport = { themeColor: '#0a0a0b', width: 'device-width', initialScale: 1 };

export default async function SiteLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const l = lang as Lang;
  return (
    <html lang={l} className={fonts} suppressHydrationWarning>
      <head>
        {/* Reveal animations and the logo intro only exist when JS runs, so the page is never blank without it.
            The intro shows on a visitor's first page only (it delays the first paint
            by ~0.9 s, so returning visitors and the next pages never wait). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');try{if(!localStorage.getItem('nemm-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('intro');localStorage.setItem('nemm-intro','1')}}catch(e){}",
          }}
        />
      </head>
      <body>
        <Intro />
        <a className="skip" href="#main">{t(l).skip}</a>
        <Nav lang={l} />
        <main id="main">{children}</main>
        <Footer lang={l} />
        <RevealObserver />
      </body>
    </html>
  );
}
