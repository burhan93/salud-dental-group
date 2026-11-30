// Genuine HTTP 404 for unknown URLs, rendered with the original WordPress "Page not
// found" template (Divi index layout, "No Results Found", sidebar search).
import { getSpecial } from '../src/lib/pages';
import { Head, Body } from '../src/components/Document';
import PageContent from '../src/components/PageContent';


export default function GlobalNotFound() {
  const page = getSpecial('404');
  return (
    <html lang="en-US" suppressHydrationWarning>
      <Head page={page} />
      <Body page={page} path="/404/">
        <PageContent html={page.html} />
      </Body>
    </html>
  );
}
