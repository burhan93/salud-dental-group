// Main content of a migrated page. The HTML is the page body exactly as WordPress
// rendered it (frozen snapshot, scripts removed, URLs made host-relative), with the
// Phase C developer corrections from src/lib/fixups.js. It is server-rendered,
// crawlable HTML. Phase C: the original <div id="main-content"> is now the <main>
// landmark (same id, same children; WCAG 1.3.1 / axe landmark-one-main).
import { fixContent } from '../lib/fixups';
import { enhanceContent } from '../lib/enhancements';

export default function PageContent({ html, extraHtml = '' }) {
  return <main id="main-content" dangerouslySetInnerHTML={{ __html: enhanceContent(fixContent(html)) + extraHtml }} />;
}
