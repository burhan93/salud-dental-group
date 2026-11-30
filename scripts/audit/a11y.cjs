#!/usr/bin/env node
// Accessibility baseline: axe-core (WCAG 2.0/2.1/2.2 A+AA tags) + structural facts
// (landmarks, headings, skip links, accessible names of controls, form labels,
// focusable count) for every URL. Same script is used for original and clone.
// Usage: node scripts/audit/a11y.cjs <base_url> <paths.txt> <out.json>
const { chromium } = require('playwright');
const fs = require('fs');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const [base, listFile, out] = process.argv.slice(2);
const paths = fs.readFileSync(listFile, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)
  .map((u) => u.replace(/^https?:\/\/[^/]+/, ''));

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const results = {};
  for (const p of paths) {
    const page = await ctx.newPage();
    try {
      await page.goto(base + p, { waitUntil: 'load', timeout: 90000 });
      await page.waitForTimeout(1500);
      await page.addScriptTag({ content: axeSource });
      const axe = await page.evaluate(async () => {
        const r = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
          resultTypes: ['violations', 'passes'],
        });
        return {
          violations: r.violations.map((v) => ({
            id: v.id, impact: v.impact, tags: v.tags.filter((t) => t.startsWith('wcag')),
            nodes: v.nodes.length, targets: v.nodes.slice(0, 8).map((n) => n.target.join(' ')),
          })),
          passes: r.passes.map((v) => v.id),
        };
      });
      const facts = await page.evaluate(() => {
        const name = (el) => (el.getAttribute('aria-label') || el.innerText || el.value || el.title || '').trim().replace(/\s+/g, ' ').slice(0, 80);
        return {
          lang: document.documentElement.lang,
          title: document.title,
          landmarks: [...document.querySelectorAll('header,nav,main,footer,aside,[role=banner],[role=navigation],[role=main],[role=contentinfo],[role=complementary],[role=search]')]
            .map((e) => e.getAttribute('role') || e.tagName.toLowerCase()),
          headings: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => h.tagName + ':' + h.innerText.trim().replace(/\s+/g, ' ').slice(0, 60)),
          skipLinks: [...document.querySelectorAll('a[href^="#"]')].filter((a) => /skip/i.test(a.innerText)).map((a) => a.getAttribute('href')),
          buttonsWithoutName: [...document.querySelectorAll('button,[role=button]')].filter((b) => !name(b)).length,
          linksWithoutName: [...document.querySelectorAll('a[href]')].filter((a) => !name(a) && !a.querySelector('img[alt]:not([alt=""])')).length,
          inputs: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].map((i) => ({
            id: i.id, name: i.name, labelled: !!(i.labels && i.labels.length) || !!i.getAttribute('aria-label') || !!i.getAttribute('aria-labelledby'),
          })),
          focusable: document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])').length,
          a11yToolbar: !!document.querySelector('#pojo-a11y-toolbar'),
          reducedMotionCss: [...document.styleSheets].some((s) => { try { return [...s.cssRules].some((r) => r.media && /prefers-reduced-motion/.test(r.media.mediaText)); } catch { return false; } }),
        };
      });
      results[p] = { ...axe, facts };
      console.log(p, axe.violations.map((v) => `${v.id}(${v.impact}):${v.nodes}`).join(' '));
    } catch (e) {
      results[p] = { error: String(e) };
      console.log(p, 'ERROR', String(e).slice(0, 120));
    }
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(out, JSON.stringify({
    tool: 'axe-core ' + require('axe-core/package.json').version + ' via Playwright Chromium',
    viewport: '1366x900', date: new Date().toISOString(), base, results,
  }, null, 1));
})();
