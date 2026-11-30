import { notFound } from 'next/navigation';
import { manifest, getPageByPath, slugToPath } from '../../src/lib/pages';
import PageContent from '../../src/components/PageContent';

export const dynamicParams = false; // unknown URLs are genuine 404s, as on WordPress

export function generateStaticParams() {
  return manifest().map((m) => ({ slug: m.path.split('/').filter(Boolean) }));
}

export default async function Page({ params }) {
  const { slug } = await params;
  const page = getPageByPath(slugToPath(slug));
  if (!page) notFound();
  return <PageContent html={page.html} />;
}
