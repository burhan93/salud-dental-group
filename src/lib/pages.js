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

export function getPageByPath(p) {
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
    const file = path.join(ROOT, 'public/assets/css/p', `${cssKey}.css`);
    const h = crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 10);
    cssVer.set(cssKey, h);
  }
  return `/assets/css/p/${cssKey}.css?v=${cssVer.get(cssKey)}`;
}

export function pageHasContentForm(page) {
  return /class="wpcf7[ "]/.test(page.html);
}
