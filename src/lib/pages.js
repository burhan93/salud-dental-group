// Content loader. Page content was extracted once from the frozen WordPress snapshot
// (scripts/migrate/extract_pages.py) into content/*.json and is rendered at build time.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, 'content');

// Non-page WordPress routes that returned HTTP 200 on the original site.
const SPECIAL_ROUTES = {
  '/tag/services/': 'special-tag__services',
  '/author/slddpnm/': 'special-author__slddpnm',
  '/category/blog/': 'special-category__blog',
};

let manifestCache;
export function allStaticPaths() {
  return [...manifest().map((m) => m.path), ...Object.keys(NEW_PAGES)];
}

export function manifest() {
  if (!manifestCache) {
    const pages = JSON.parse(fs.readFileSync(path.join(CONTENT, 'manifest.json'), 'utf8'));
    manifestCache = [
      ...pages.map((p) => ({ ...p, file: `pages/${p.key}.json`, cssKey: p.key })),
      ...Object.entries(SPECIAL_ROUTES).map(([p, k]) => ({ key: k, path: p, file: `${k}.json`, cssKey: `_${k.replace('special-', '')}`, special: true })),
    ];
  }
  return manifestCache;
}

export function slugToPath(slug) {
  return slug && slug.length ? `/${slug.map(decodeURIComponent).join('/')}/` : '/';
}

const cache = new Map();
function readJson(file) {
  if (!cache.has(file)) cache.set(file, JSON.parse(fs.readFileSync(path.join(CONTENT, file), 'utf8')));
  return cache.get(file);
}

// Phase C pages (policies, HTML sitemap). They reuse the Privacy Policy page's
// Divi template and stylesheet. New/changed policies are drafts pending approval.
export const NEW_PAGES = {
  '/hipaa-notice-of-privacy-practices/': 'HIPAA Notice of Privacy Practices',
  '/accessibility-policy/': 'Accessibility Policy & Statement',
  '/notice-of-non-discrimination/': 'Notice of Non-Discrimination',
  '/medical-disclaimer/': 'Medical and Dental Disclaimer',
  '/terms-of-use/': 'Terms of Use',
  '/sitemap/': 'Sitemap',
};
const NEW_DESCRIPTIONS = {
  '/hipaa-notice-of-privacy-practices/': 'How Salud Dental Group may use and share your health information, your rights, and how to contact us.',
  '/accessibility-policy/': 'Salud Dental Group website accessibility statement, features, and how to get help or give feedback.',
  '/notice-of-non-discrimination/': 'Salud Dental Group nondiscrimination notice, free language assistance and auxiliary aids.',
  '/medical-disclaimer/': 'The information on the Salud Dental Group website is general education and not dental advice.',
  '/terms-of-use/': 'Terms for using the Salud Dental Group website.',
  '/sitemap/': 'All pages on the Salud Dental Group website.',
};

function newPage(p) {
  const base = readJson('pages/privacy-policy.json');
  const title = `${NEW_PAGES[p]} | Salud Dental Group NM`;
  const url = `https://www.saluddentalgroupnm.com${p}`;
  return {
    path: p,
    title,
    newPage: NEW_PAGES[p],
    // Drafts pending client/legal approval are not indexable yet; the SEO team decides
    // indexing and sitemap inclusion at approval (docs/APPROVALS.md).
    meta: [
      { name: 'robots', content: 'noindex, follow' },
      { name: 'description', content: NEW_DESCRIPTIONS[p] },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:type', content: 'article' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: NEW_DESCRIPTIONS[p] },
      { property: 'og:url', content: url },
      { property: 'og:site_name', content: 'Salud Dental Group NM' },
      ...base.meta.filter((m) => ['theme-color', 'msapplication-navbutton-color', 'apple-mobile-web-app-status-bar-style', 'msapplication-TileImage'].includes(m.name)),
    ],
    links: [{ rel: 'canonical', href: url }, ...base.links.filter((l) => l.rel !== 'canonical')],
    jsonld: [],
    jsonldInMain: [],
    bodyClass: base.bodyClass.replace('privacy-policy ', '').replace('page-id-3 ', ''),
    cssKey: 'privacy-policy',
    pageId: null,
    headerTb: '307',
    html: '',
    linkOptions: [],
  };
}

export function sitemapPages() {
  const pages = manifest().filter((m) => !m.special && m.path !== '/thank-you/').map((m) => {
    const d = readJson(m.file);
    return { path: m.path, label: d.title.replace(/ \| Salud Dental Group NM$/, '') };
  });
  const policies = ['/privacy-policy/', ...Object.keys(NEW_PAGES).filter((p) => p !== '/sitemap/')];
  return [
    ...pages.filter((p) => !policies.includes(p.path)),
    ...policies.map((p) => ({ path: p, label: p === '/privacy-policy/' ? 'Privacy Policy' : NEW_PAGES[p], policy: true })),
  ];
}

export function getPageByPath(p) {
  if (NEW_PAGES[p]) return newPage(p);
  const entry = manifest().find((m) => m.path === p);
  return entry ? { ...readJson(entry.file), cssKey: entry.cssKey, special: !!entry.special } : null;
}

export function getSpecial(name) {
  return { ...readJson(`special-${name}.json`), cssKey: `_${name}`, special: true };
}

// Cache-busting version for the per-page stylesheet (file content hash).
const cssVer = new Map();
export function cssHref(cssKey) {
  if (!cssVer.has(cssKey)) {
    // Purged per-page CSS (scripts/build/purge-css.mjs, run as `prebuild`)
    const file = path.join(ROOT, 'public/assets/css/pp', `${cssKey}.css`);
    const h = crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 10);
    cssVer.set(cssKey, h);
  }
  return `/assets/css/pp/${cssKey}.css?v=${cssVer.get(cssKey)}`;
}

export function pageHasContentForm(page) {
  return /class="wpcf7[ "]/.test(page.html);
}
