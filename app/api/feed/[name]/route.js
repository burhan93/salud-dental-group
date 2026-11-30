// RSS feeds that WordPress served (0 posts on the site), reproduced byte-for-byte.
// Reached through rewrites in next.config.mjs (/feed/, /comments/feed/, archive feeds).
import fs from 'node:fs';
import path from 'node:path';

const FEEDS = new Set(['main', 'comments', 'tag-services', 'author-slddpnm', 'category-blog']);
export const dynamic = 'force-static';
export function generateStaticParams() {
  return [...FEEDS].map((name) => ({ name }));
}

export async function GET(_req, { params }) {
  const { name } = await params;
  if (!FEEDS.has(name)) return new Response('Not Found', { status: 404 });
  const xml = fs.readFileSync(path.join(process.cwd(), 'content/feeds', `${name}.xml`));
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=UTF-8' } });
}
