import { NextResponse, type NextRequest } from 'next/server';

// 1) Basic auth for the admin. No password configured = admin stays locked.
// 2) Languages: Estonian lives at the root (/autod) and is served from app/(site)/[lang] as /et/autod.
//    /ru/… and /en/… pass straight through. A typed /et/… redirects to the clean URL so there is one canonical.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    const user = process.env.ADMIN_USER || 'neeme';
    const pass = process.env.ADMIN_PASSWORD;
    const header = req.headers.get('authorization') || '';
    if (pass && header.startsWith('Basic ')) {
      const [u, ...rest] = atob(header.slice(6)).split(':');
      if (u === user && rest.join(':') === pass) return NextResponse.next();
    }
    return new NextResponse('Sisselogimine vajalik', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Nemm admin", charset="UTF-8"' },
    });
  }

  if (pathname === '/et' || pathname.startsWith('/et/')) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(url, 308);
  }
  if (pathname === '/ru' || pathname.startsWith('/ru/') || pathname === '/en' || pathname.startsWith('/en/')) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = `/et${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

// Everything except Next internals, APIs, feeds, the review flow, metadata routes and files with an extension.
export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*', '/((?!_next|api|feeds|arvustus|admin|sitemap.xml|robots.txt|llms.txt|icon|apple-icon|opengraph-image|.*\\.).*)'],
};
