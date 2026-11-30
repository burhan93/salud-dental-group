import { notFound } from 'next/navigation';
import { allStaticPaths, getPageByPath, slugToPath, sitemapPages } from '../../src/lib/pages';
import PageContent from '../../src/components/PageContent';
import PolicyContent from '../../src/components/PolicyContent';
import { POLICIES } from '../../src/content/policies';
import { PRIVACY_ADDITIONS_HTML } from '../../src/content/policies/privacy-additions';
import SitemapBody from '../../src/content/policies/sitemap';

export const dynamicParams = false; // unknown URLs are genuine 404s, as on WordPress

export function generateStaticParams() {
  return allStaticPaths().map((p) => ({ slug: p.split('/').filter(Boolean) }));
}

const DRAFT_NOTE = '<p class="sdg-draft-notice sdg-draft-js" role="note" hidden>Review draft: the "Additional Privacy Information" section below is pending client approval and legal review before the domain switch.</p>';

export default async function Page({ params }) {
  const { slug } = await params;
  const path = slugToPath(slug);
  const page = getPageByPath(path);
  if (!page) notFound();
  if (page.newPage) {
    if (path === '/sitemap/') {
      return <PolicyContent title="Sitemap" draft={false}><SitemapBody pages={sitemapPages()} /></PolicyContent>;
    }
    const { title, Body } = POLICIES[path];
    return <PolicyContent title={title}><Body /></PolicyContent>;
  }
  if (path === '/privacy-policy/') {
    // Existing policy text is kept word for word; the additions are appended before "How to reach us".
    const html = page.html.replace('<h2>How to reach us</h2>', `${DRAFT_NOTE}${PRIVACY_ADDITIONS_HTML}<h2>How to reach us</h2>`);
    return <PageContent html={html} />;
  }
  return <PageContent html={page.html} />;
}
