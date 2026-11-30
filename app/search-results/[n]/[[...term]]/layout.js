// Root layout for WordPress search results (reached only through next.config.mjs rewrites of
// /?s=term, /page/N/?s=term and /search/term/).
import { Head, Body } from '../../../../src/components/Document';
import { buildSearchPage, readSearch } from '../../../../src/lib/search-page';

export const dynamic = 'force-dynamic';
// Pinch-zoom is no longer capped (WCAG 1.4.4); the original limited zoom to 2x.
export const viewport = { width: 'device-width', initialScale: 1 };

export default async function SearchLayout({ children, params }) {
  const { term, paged } = await readSearch(params);
  const page = buildSearchPage(term, paged);
  return (
    <html lang="en-US" suppressHydrationWarning>
      <Head page={page} />
      <Body page={page} path="/search/">{children}</Body>
    </html>
  );
}
