import type { MetadataRoute } from 'next';
import { isDemo, siteUrl } from '@/lib/site';

// AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) are allowed on purpose: that is the GEO channel.
export default function robots(): MetadataRoute.Robots {
  if (isDemo()) return { rules: [{ userAgent: '*', disallow: '/' }] };
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/arvustus'] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
