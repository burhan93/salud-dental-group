#!/usr/bin/env node
// Build step (runs before `next build`): per-page removal of unused CSS rules.
// Source: public/assets/css/p/<page>.css (the original WordPress cascade, unchanged).
// Output: public/assets/css/pp/<page>.css (served to visitors).
//
// A rule is kept when ANY selector in its list can match on that page: every class and
// id the selector requires must occur in the page's HTML (content + body classes), in
// any of our components/scripts (classes added at runtime, header/footer/form markup),
// or match a safelisted runtime prefix (Swiper, date picker, accessibility toolbar...).
// Selectors inside :not()/:is()/:where()/:has() and attribute selectors add no
// requirement (kept conservatively). @font-face, @keyframes and other at-rules are kept;
// @media/@supports blocks are filtered recursively and dropped when empty.
import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'public/assets/css/p');
const OUT = path.join(ROOT, 'public/assets/css/pp');
// Classes added at runtime by Swiper, the date picker, the accessibility toolbar and Divi row logic.
const SAFE_PREFIXES = ['swiper', 'xdsoft', 'pojo-a11y', 'sdg-', 'mobile_menu', 'et_pb_sticky', 'grecaptcha'];
const SAFE_PATTERNS = [/^et_pb_row_(\d-\d_)*\d-\d$/, /^et_pb_row_[456]col$/, /^et_pb_column_single$/];

const words = (text, set) => { for (const m of text.matchAll(/[A-Za-z_][\w-]*/g)) set.add(m[0]); return set; };

function walk(dir, exts, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, exts, out);
    else if (exts.some((e) => f.name.endsWith(e))) out.push(p);
  }
  return out;
}

// Global vocabulary: every word in our components, scripts, libs and generated markup.
const GLOBAL = new Set();
for (const f of [...walk(path.join(ROOT, 'src'), ['.js', '.jsx', '.json']), ...walk(path.join(ROOT, 'app'), ['.js', '.jsx'])]) {
  words(fs.readFileSync(f, 'utf8'), GLOBAL);
}

function pageVocabulary(key) {
  const set = new Set(GLOBAL);
  const files = [];
  if (key.startsWith('_')) {
    files.push(path.join(ROOT, 'content', `special-${key.slice(1)}.json`));
    if (key === '_search') files.push(path.join(ROOT, 'content/search-index.json'), path.join(ROOT, 'content/special-404.json'));
  } else {
    files.push(path.join(ROOT, 'content/pages', `${key}.json`));
  }
  if (key === 'privacy-policy') files.push(path.join(ROOT, 'content/pages/privacy-policy.json')); // also used by new policy pages (JSX in src)
  for (const f of files) if (fs.existsSync(f)) words(fs.readFileSync(f, 'utf8'), set);
  return set;
}

function requirements(selector) {
  let s = selector.replace(/\\:/g, '__colon__');
  // functional pseudo-classes and attribute selectors impose no requirement
  for (let i = 0; i < 5; i += 1) s = s.replace(/:(not|is|where|has|matches|-webkit-any|-moz-any)\([^()]*\)/gi, '');
  s = s.replace(/\[[^\]]*\]/g, '');
  const req = [];
  for (const m of s.matchAll(/([.#])(-?[_a-zA-Z\\][\w\\-]*)/g)) req.push(m[2].replace(/\\/g, '').replace(/__colon__/g, ':'));
  return req;
}

function keepSelector(sel, vocab) {
  return requirements(sel).every((tok) => vocab.has(tok) || SAFE_PREFIXES.some((p) => tok.startsWith(p)) || SAFE_PATTERNS.some((re) => re.test(tok)));
}

// Rules that only apply while a toolbar mode is active (body.pojo-a11y-<mode>) are moved to
// a shared stylesheet that src/scripts/a11y-toolbar.js loads the first time a mode is used.
const A11Y_MODE = /body\.pojo-a11y-(?!focusable)[\w-]+/;
const a11yRules = new Map();

fs.mkdirSync(OUT, { recursive: true });
let before = 0;
let after = 0;
const files = fs.readdirSync(SRC).filter((f) => f.endsWith('.css'));
for (const f of files) {
  const key = f.replace(/\.css$/, '');
  const vocab = pageVocabulary(key);
  const css = fs.readFileSync(path.join(SRC, f), 'utf8');
  const root = postcss.parse(css);
  root.walkComments((c) => c.remove());
  root.walkRules((rule) => {
    if (rule.parent && rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
    const kept = rule.selectors.filter((s) => keepSelector(s, vocab));
    if (kept.length && kept.every((s) => A11Y_MODE.test(s))) {
      const wrap = rule.parent && rule.parent.type === 'atrule' ? `@${rule.parent.name} ${rule.parent.params}` : '';
      const txt = rule.clone({ selectors: kept }).toString();
      a11yRules.set(wrap + txt, wrap ? `${wrap}{${txt}}` : txt);
      rule.remove();
      return;
    }
    if (!kept.length) rule.remove();
    else if (kept.length !== rule.selectors.length) rule.selectors = kept;
  });
  let changed = true;
  while (changed) {
    changed = false;
    root.walkAtRules((at) => {
      if (/^(media|supports|container|document|layer)$/i.test(at.name) && at.nodes && at.nodes.length === 0) { at.remove(); changed = true; }
    });
  }
  const out = root.toString().replace(/\n{2,}/g, '\n')
    // Divi's icon font ships as uncompressed WOFF (92 KB); offer the lossless WOFF2 (29 KB) first.
    .replace(/url\(([^)]*\/modules\/all\/modules)\.woff\) format\("woff"\)/g, 'url($1.woff2) format("woff2"),url($1.woff) format("woff")');
  fs.writeFileSync(path.join(OUT, f), out);
  before += css.length;
  after += out.length;
}
fs.writeFileSync(path.join(ROOT, 'public/assets/css/a11y-modes.css'), [...a11yRules.values()].join('\n'));
console.log(`a11y-modes.css: ${a11yRules.size} rules`);
console.log(`purge-css: ${files.length} files, ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`);
