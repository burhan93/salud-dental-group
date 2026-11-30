// robots.txt: the original WordPress rules on the production host; every other host
// (Vercel preview / review URLs) is fully disallowed so the review site is never crawled.
import { headers } from 'next/headers';
import { PROD_HOST } from '../../src/lib/site';

const ORIGINAL = `User-agent: *
Disallow: /old-site/
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php

Sitemap: https://www.saluddentalgroupnm.com/sitemap_index.xml`;

export async function GET() {
  const host = (await headers()).get('host');
  const body = host === PROD_HOST ? ORIGINAL.replace(/\n/g, '\r\n') : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
