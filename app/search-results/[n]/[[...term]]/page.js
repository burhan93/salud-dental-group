import PageContent from '../../../../src/components/PageContent';
import { buildSearchPage, readSearch } from '../../../../src/lib/search-page';

export const dynamic = 'force-dynamic';

export default async function SearchPage({ params }) {
  const { term, paged } = await readSearch(params);
  return <PageContent html={buildSearchPage(term, paged).html} />;
}
