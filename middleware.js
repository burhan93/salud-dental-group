import { NextResponse } from 'next/server';

// 1. WordPress answers slash-less permalinks with a 301 to the trailing-slash URL
//    (query string kept). Next's built-in normaliser would answer 308, so it is
//    disabled (skipTrailingSlashRedirect) and reproduced here with the original status.
// 2. WordPress search (/?s=term, /page/N/?s=term, /search/term/) is rewritten in
//    next.config.mjs to the internal /search-results/N/ route; the term and page are
//    forwarded as request headers so the search layout can build <head> and <body>.
// 3. /search-results/ itself did not exist on the original site -> genuine 404.
export function middleware(request) {
  const { pathname, search, searchParams } = request.nextUrl;

  if (pathname.startsWith('/search-results')) {
    const url = request.nextUrl.clone();
    url.pathname = '/__not-found__/';
    return NextResponse.rewrite(url, { status: 404 });
  }

  const last = pathname.split('/').pop();
  if (pathname !== '/' && !pathname.endsWith('/') && !last.includes('.')) {
    const url = new URL(request.url);
    url.pathname = `${pathname}/`;
    url.search = search;
    return NextResponse.redirect(url, 301);
  }

  let term = null;
  let paged = 1;
  const pageMatch = pathname.match(/^\/page\/(\d+)\/$/);
  if ((pathname === '/' || pageMatch) && searchParams.has('s')) {
    term = searchParams.get('s');
    if (pageMatch) paged = Number(pageMatch[1]);
    else if (searchParams.get('paged')) paged = Number(searchParams.get('paged')) || 1;
  } else {
    const m = pathname.match(/^\/search\/([^/]+)\/$/);
    if (m) term = decodeURIComponent(m[1]).replace(/\+/g, ' ');
  }
  if (term !== null) {
    const headers = new Headers(request.headers);
    headers.set('x-wp-search', encodeURIComponent(term));
    headers.set('x-wp-paged', String(paged));
    return NextResponse.next({ request: { headers } });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/|api/|assets/|wp-content/).*)'],
};
