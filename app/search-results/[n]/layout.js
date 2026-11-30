// Root layout for WordPress search results (reached only through rewrites of
// /?s=term, /page/N/?s=term and /search/term/; see middleware.js).
import { Head, Body } from '../../../src/components/Document';
import { buildSearchPage, readSearch } from '../../../src/lib/search-page';

export const dynamic = 'force-dynamic';
export const viewport = { width: 'device-width', initialScale: 1, maximumScale: 2, userScalable: true };

export default async function SearchLayout({ children }) {
  const { term, paged } = await readSearch();
  const page = buildSearchPage(term, paged);
  return (
    <html lang="en-US" suppressHydrationWarning>
      <Head page={page} />
      <Body page={page} path="/search/">{children}</Body>
    </html>
  );
}
