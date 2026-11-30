#!/usr/bin/env node
// Records, per page, the computed background image of the first content section at
// desktop (1440), tablet (900) and phone (390) widths. Document.jsx preloads it with
// the matching media query so the hero (the LCP element) is discovered early.
// Usage: node scripts/migrate/lcp_preloads.cjs <base_url> <urls.txt> <out.json>
const { chromium } = require('playwright');
const fs = require('fs');
const [base, list, out] = process.argv.slice(2);
const paths = fs.readFileSync(list, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean).map((u) => u.replace(/^https?:\/\/[^/]+/, ''));
(async () => {
  const b = await chromium.launch();
  const res = {};
  for (const [name, w] of [['desktop', 1440], ['tablet', 900], ['phone', 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    for (const path of paths) {
      await p.goto(base + path, { waitUntil: 'domcontentloaded' });
      const url = await p.evaluate(() => {
        const s = document.querySelector('#main-content .et_pb_section');
        if (!s) return null;
        const m = getComputedStyle(s).backgroundImage.match(/url\("?([^")]+)"?\)/);
        return m ? new URL(m[1]).pathname : null;
      });
      (res[path] = res[path] || {})[name] = url;
    }
    await p.close();
  }
  await b.close();
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(Object.keys(res).length, 'pages');
})();
