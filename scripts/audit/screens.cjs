#!/usr/bin/env node
// Full-page screenshots for visual comparison.
// Usage: node scripts/audit/screens.cjs <base_url> <paths.txt> <out_dir> <widths comma list>
// Scrolls the page once (triggers lazy images / waypoints), returns to top,
// hides the reCAPTCHA badge and freezes CSS animations so runs are comparable.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [base, list, outDir, widthsArg] = process.argv.slice(2);
const widths = (widthsArg || '1440,390').split(',').map(Number);
const paths = fs.readFileSync(list, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)
  .map((u) => u.replace(/^https?:\/\/[^/]+/, ''));
const key = (p) => (p.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'index');

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const marks = {};
  const browser = await chromium.launch();
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
    // Pre-set a "Deny" cookie choice so the consent bar does not cover content (no effect on the original site).
    await ctx.addInitScript(() => { try { localStorage.setItem('sdg-consent-v1', JSON.stringify({ analytics: false, advertising: false })); } catch (e) { /* ignore */ } });
    for (const p of paths) {
      const page = await ctx.newPage();
      try {
        await page.goto(base + p, { waitUntil: 'networkidle', timeout: 90000 });
        const h = await page.evaluate(() => document.body.scrollHeight);
        for (let y = 0; y < h; y += 700) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(60); }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.addStyleTag({ content: '.grecaptcha-badge{visibility:hidden!important} *,*:before,*:after{caret-color:transparent!important}' });
        await page.waitForTimeout(1200);
        await page.screenshot({ path: path.join(outDir, `${key(p)}@${w}.png`), fullPage: true });
        // y of the footer copyright/compliance row: the only area changed by authorized Phase C additions
        const fy = await page.evaluate(() => { const e = document.querySelector('.et_pb_row_1_tb_footer'); return e ? Math.round(e.getBoundingClientRect().top + window.scrollY) : null; });
        marks[`${key(p)}@${w}.png`] = fy;
        process.stdout.write('.');
      } catch (e) {
        console.log('\nFAIL', p, w, String(e).slice(0, 100));
      }
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  const mf = path.join(outDir, '_footer-rows.json');
  let prev = {};
  try { prev = JSON.parse(fs.readFileSync(mf, 'utf8')); } catch (e) { prev = {}; }
  fs.writeFileSync(mf, JSON.stringify({ ...prev, ...marks }, null, 1));
  console.log('\ndone');
})();
