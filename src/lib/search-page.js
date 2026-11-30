// Builds a WordPress-identical search results document (head data + body HTML)
// from the frozen Divi "index" template captured from the original site.
import { getSpecial } from './pages';
import { search } from './search';

const SITE = 'Salud Dental Group NM';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const qs = (term) => (term ? `?s=${encodeURIComponent(term).replace(/%20/g, '+')}` : '?s');

export function buildSearchPage(term, paged) {
  const base = getSpecial('search');
  const res = search(term, paged);
  const found = res.items.length > 0;
  const noRes = getSpecial('404');
  const title = `You searched for ${term} | ${paged > 1 ? `Page ${paged} of ${res.pages} | ` : ''}${SITE}`;

  const meta = base.meta.map((m) => {
    if (m.property === 'og:title' || m.name === 'twitter:title') return { ...m, content: title };
    if (m.property === 'og:url') return { ...m, content: `https://www.saluddentalgroupnm.com/search/${encodeURIComponent(term)}/` };
    return m;
  }).filter((m) => !(m.property === 'og:url' && !term));

  let bodyClass = base.bodyClass.replace(/^search search-results /, '');
  if (found) {
    bodyClass = `search search-results ${paged > 1 ? `paged paged-${paged} search-paged-${paged} ` : ''}${bodyClass}`;
  } else {
    bodyClass = `search search-no-results ${bodyClass.replace('et_pb_pagebuilder_layout ', '')}`;
  }

  const [before, rest] = base.html.split('<div id="left-area">');
  const after = rest.slice(rest.indexOf('</div>\n\n\t\t\t\t<div id="sidebar">'));
  let left;
  if (found) {
    const older = paged < res.pages ? `<a href="/page/${paged + 1}/${qs(term)}">« Older Entries</a>` : '';
    const newer = paged > 1 ? `<a href="${paged === 2 ? '/' : `/page/${paged - 1}/`}${qs(term)}">Next Entries »</a>` : '';
    left = `\n\t\t\n${res.items.map((it) => `\t\t\t\t\t${it.article}\n\t\t\t`).join('\n')}<div class="pagination clearfix">\n\t<div class="alignleft">${older}</div>\n\t<div class="alignright">${newer}</div>\n</div>\t\t\t`;
  } else {
    const entry = noRes.html.slice(noRes.html.indexOf('<div class="entry">'), noRes.html.indexOf('</article>'));
    left = `\n\t\t${entry.trim()}\n\t\t\t`;
  }
  let html = `${before}<div id="left-area">${left}${after}`;
  html = html.replace(/(<input class="wp-block-search__input"[^>]*value=")[^"]*"/, `$1${esc(term)}"`);
  return {
    ...base,
    title,
    meta,
    bodyClass,
    cssKey: found ? '_search' : '_404',
    html,
    pageId: null,
  };
}

// Term and page come from the route (/search-results/<page>/<term>/), produced by the
// rewrites in next.config.mjs. WordPress treats "+" in the term as a space.
export async function readSearch(params) {
  const { n, term } = await params;
  const raw = (term || []).join('/');
  let t = raw;
  try { t = decodeURIComponent(raw); } catch { t = raw; }
  return { term: t.replace(/\+/g, ' '), paged: Math.max(1, Number(n) || 1) };
}
