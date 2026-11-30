// WordPress search (?s=) reproduced for the static site.
// WP_Query search: every term must appear (case-insensitive LIKE) in the title,
// excerpt or content; results are ordered by relevance groups (full phrase in
// title, all terms in title, any term in title, phrase in excerpt, phrase in
// content) and then by date, newest first; 5 results per page on this site.
// Result <article> markup is the exact HTML WordPress rendered for each page.
import fs from 'node:fs';
import path from 'node:path';

const PER_PAGE = 5;
let index;

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’');
}

function load() {
  if (index) return index;
  const root = process.cwd();
  const data = JSON.parse(fs.readFileSync(path.join(root, 'content/search-index.json'), 'utf8'));
  index = data.order.map((id, dateRank) => {
    const art = data.articles[id];
    const title = (art.match(/<h2 class="entry-title"><a[^>]*>([\s\S]*?)<\/a><\/h2>/) || [])[1] || '';
    const body = data.text[id] || '';
    return {
      id,
      dateRank,
      article: art,
      title: stripTags(title).toLowerCase(),
      content: `${body.toLowerCase()} ${stripTags(body).toLowerCase()}`,
    };
  });
  return index;
}

export function parseTerms(q) {
  const terms = [];
  const re = /"([^"]+)"|(\S+)/g;
  let m;
  while ((m = re.exec(q))) terms.push((m[1] || m[2]).toLowerCase());
  return terms;
}

export function search(q, pageNo = 1) {
  const all = load();
  const terms = parseTerms(q || '');
  const phrase = (q || '').trim().toLowerCase();
  let hits;
  if (!terms.length) {
    hits = all.slice();
  } else {
    hits = all.filter((it) => terms.every((t) => it.title.includes(t) || it.content.includes(t)));
    const rank = (it) => {
      if (terms.length > 1 && it.title.includes(phrase)) return 1;
      if (terms.every((t) => it.title.includes(t))) return 2;
      if (terms.length > 1 && terms.some((t) => it.title.includes(t))) return 3;
      if (it.content.includes(phrase)) return 5;
      return 6;
    };
    hits.sort((a, b) => rank(a) - rank(b) || a.dateRank - b.dateRank);
  }
  const total = hits.length;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const items = hits.slice((pageNo - 1) * PER_PAGE, pageNo * PER_PAGE);
  return { total, pages, items };
}
