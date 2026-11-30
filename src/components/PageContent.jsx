// Main content of a migrated page. The HTML is the page body exactly as WordPress
// rendered it (frozen snapshot, scripts removed, URLs made host-relative), so the
// text, headings, links and images are in the server-rendered, crawlable HTML.
export default function PageContent({ html }) {
  return <div id="main-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
