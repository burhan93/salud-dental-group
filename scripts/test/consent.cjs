#!/usr/bin/env node
// Cookie consent / Consent Mode v2 test with real browser network inspection.
// The production hostname is mapped to the local server so the production-only tag
// gate is exercised; every request to Google tag/analytics hosts is recorded and
// ABORTED, so no real analytics data is ever sent during testing.
// Usage: node scripts/test/consent.cjs <local_port> <out.json>
const { chromium } = require('playwright');
const fs = require('fs');

const [port, out] = process.argv.slice(2);
const HOST = 'www.saluddentalgroupnm.com';
const TRACK = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|facebook\.(com|net)|googleadservices\.com/;
const results = [];
const rec = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name} ${detail}`); };

async function session(browser, { gpc = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, extraHTTPHeaders: gpc ? { 'Sec-GPC': '1' } : {} });
  if (gpc) await ctx.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true }));
  const tracked = [];
  await ctx.route('**/*', (route) => {
    const u = route.request().url();
    if (TRACK.test(u)) { tracked.push(u); return route.abort(); }
    return route.continue();
  });
  const page = await ctx.newPage();
  return { ctx, page, tracked };
}

(async () => {
  const browser = await chromium.launch({ args: [`--host-resolver-rules=MAP ${HOST}:80 127.0.0.1:${port}`] });
  const base = `http://${HOST}`;

  // 1. First visit: banner shown, consent defaults denied, no tracking requests.
  let s = await session(browser);
  await s.page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await s.page.waitForTimeout(1500);
  rec('banner visible on first visit', await s.page.isVisible('#sdg-consent'));
  const defaults = await s.page.evaluate(() => (window.dataLayer || []).map((a) => Array.from(a)).filter((a) => a[0] === 'consent'));
  const d = defaults.find((a) => a[1] === 'default');
  rec('Consent Mode v2 defaults all denied', !!d && ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization'].every((k) => d[2][k] === 'denied'), JSON.stringify(d && d[2]));
  rec('no tracking requests before a choice', s.tracked.length === 0, `${s.tracked.length}`);

  // 2. Deny: still no tracking requests, across navigation.
  await s.page.click('#sdg-consent [data-consent=deny]');
  await s.page.goto(`${base}/about-us/`, { waitUntil: 'networkidle' });
  await s.page.waitForTimeout(1200);
  rec('Deny: banner hidden on next page', !(await s.page.isVisible('#sdg-consent')));
  rec('Deny: zero analytics/advertising requests', s.tracked.length === 0, `${s.tracked.length}`);

  // 3. Privacy settings link reopens preferences; switching analytics on loads tags.
  await s.page.click('a[href="#privacy-settings"]');
  await s.page.waitForTimeout(300);
  rec('footer "Privacy settings" reopens preferences', await s.page.isVisible('#sdg-consent-prefs'));
  await s.page.check('#sdg-consent-analytics');
  await s.page.click('#sdg-consent [data-consent=save]');
  await s.page.waitForTimeout(1500);
  rec('Preferences (analytics on): GTM + GA4 requested once', s.tracked.filter((u) => /gtm\.js\?id=GTM-NVLNWGR/.test(u)).length === 1 && s.tracked.filter((u) => /gtag\/js\?id=G-Z1XN6VWXBM/.test(u)).length === 1, s.tracked.map((u) => u.split('?')[0]).join(','));
  const upd = await s.page.evaluate(() => (window.dataLayer || []).map((a) => Array.from(a)).filter((a) => a[0] === 'consent' && a[1] === 'update').pop());
  rec('Preferences: analytics granted, advertising denied', upd && upd[2].analytics_storage === 'granted' && upd[2].ad_storage === 'denied', JSON.stringify(upd && upd[2]));
  // withdraw
  await s.page.click('a[href="#privacy-settings"]');
  await s.page.uncheck('#sdg-consent-analytics');
  await s.page.click('#sdg-consent [data-consent=save]');
  const before = s.tracked.length;
  await s.page.goto(`${base}/contact-us/`, { waitUntil: 'networkidle' });
  await s.page.waitForTimeout(1200);
  rec('Withdrawal: no tracking on next page', s.tracked.length === before, `${s.tracked.length - before}`);
  await s.ctx.close();

  // 4. Allow: tags load once, no duplicates across a page view.
  s = await session(browser);
  await s.page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await s.page.click('#sdg-consent [data-consent=allow]');
  await s.page.waitForTimeout(1500);
  const gtm = s.tracked.filter((u) => /gtm\.js/.test(u)).length;
  const ga = s.tracked.filter((u) => /gtag\/js/.test(u)).length;
  rec('Allow: GTM and GA4 load exactly once (no duplicates)', gtm === 1 && ga === 1, `gtm=${gtm} ga=${ga}`);
  // form data never sent to tracking endpoints
  await s.page.goto(`${base}/contact-us/`, { waitUntil: 'networkidle' });
  const form = s.page.locator('#main-content form.wpcf7-form');
  await form.locator('input[name=fullname]').fill('Privacy Probe');
  await form.locator('input[name=emailaddress]').fill('probe@example.com');
  await s.page.waitForTimeout(800);
  rec('Form values never appear in tracking requests', !s.tracked.some((u) => /Privacy|probe%40|probe@/.test(u)), '');
  await s.ctx.close();

  // 5. Global Privacy Control: treated as Deny without a banner.
  s = await session(browser, { gpc: true });
  await s.page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await s.page.waitForTimeout(1500);
  rec('GPC: no banner and zero tracking requests', !(await s.page.isVisible('#sdg-consent')) && s.tracked.length === 0, `${s.tracked.length}`);
  await s.ctx.close();

  // 6. Review/preview hosts never load tags even after Allow.
  s = await session(browser);
  await s.page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle' });
  await s.page.click('#sdg-consent [data-consent=allow]');
  await s.page.waitForTimeout(1500);
  rec('Preview host: Allow does not load tags', s.tracked.length === 0, `${s.tracked.length}`);
  await s.ctx.close();

  await browser.close();
  fs.writeFileSync(out, JSON.stringify({ date: new Date().toISOString(), results }, null, 1));
  console.log(`${results.filter((r) => r.pass).length}/${results.length} passed`);
})();
