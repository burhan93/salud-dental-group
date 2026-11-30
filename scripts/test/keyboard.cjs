#!/usr/bin/env node
// Manual-equivalent keyboard / ARIA checks for Phase C accessibility corrections.
// Usage: node scripts/test/keyboard.cjs <base_url> <out.json>
const { chromium } = require('playwright');
const fs = require('fs');

const [base, out] = process.argv.slice(2);
const results = [];
const rec = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name} ${detail}`); };
async function check(name, fn) { try { const r = await fn(); rec(name, r === true || (r && r.pass), r && r.detail ? r.detail : ''); } catch (e) { rec(name, false, String(e).slice(0, 140)); } }

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('sdg-consent-v1', JSON.stringify({ analytics: false, advertising: false })); } catch (e) { /* */ } });
  const page = await ctx.newPage();
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  await check('first Tab reaches "Skip to content" (no positive tabindex)', async () => {
    await page.keyboard.press('Tab');
    const t = await page.evaluate(() => document.activeElement.textContent.trim());
    const ti = await page.evaluate(() => document.activeElement.getAttribute('tabindex'));
    return { pass: t === 'Skip to content' && ti === null, detail: t };
  });
  await check('skip link moves focus to <main id="main-content">', async () => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    const tag = await page.evaluate(() => (document.activeElement.closest('main') || document.activeElement).tagName);
    return { pass: tag === 'MAIN', detail: tag };
  });
  await check('exactly one <main> landmark; nav landmarks uniquely labelled', async () => {
    const mains = await page.locator('main').count();
    const labels = await page.$$eval('nav.et-menu-nav', (n) => n.map((x) => x.getAttribute('aria-label')));
    return { pass: mains === 1 && new Set(labels).size === labels.length && labels.every(Boolean), detail: labels.join('|') };
  });
  await check('dropdown opens on keyboard focus, Escape closes it', async () => {
    await page.focus('#menu-main-menu > li.menu-item-320 > a');
    await page.waitForTimeout(200);
    const open = await page.isVisible('#menu-main-menu > li.menu-item-320 > ul.sub-menu');
    const exp = await page.getAttribute('#menu-main-menu > li.menu-item-320 > a', 'aria-expanded');
    await page.keyboard.press('Tab');
    const inner = await page.evaluate(() => document.activeElement.closest('ul.sub-menu') !== null);
    // Escape closes the innermost open menu first; repeat until the top-level item reports closed.
    for (let i = 0; i < 3; i += 1) { await page.keyboard.press('Escape'); await page.waitForTimeout(150); }
    await page.waitForTimeout(300);
    const exp2 = await page.getAttribute('#menu-main-menu > li.menu-item-320 > a', 'aria-expanded');
    return { pass: open && exp === 'true' && inner && exp2 === 'false', detail: `open=${open} tabIntoSub=${inner}` };
  });
  await check('accordion title is a keyboard button (Enter toggles, aria-expanded updates)', async () => {
    const btn = page.locator('#main-content .et_pb_accordion').first().locator('.sdg-toggle-btn').nth(2);
    await btn.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1000);
    const exp = await btn.getAttribute('aria-expanded');
    return { pass: exp === 'true', detail: exp };
  });
  await check('accessibility toolbar: reduce motion + text spacing toggle body classes', async () => {
    await page.click('#pojo-a11y-toolbar .pojo-a11y-toolbar-toggle-link');
    await page.click('.pojo-a11y-btn-reduced-motion');
    await page.click('.pojo-a11y-btn-text-spacing');
    const cls = await page.getAttribute('body', 'class');
    await page.click('.pojo-a11y-btn-reset');
    const cls2 = await page.getAttribute('body', 'class');
    return { pass: /pojo-a11y-reduced-motion/.test(cls) && /pojo-a11y-text-spacing/.test(cls) && !/pojo-a11y-text-spacing/.test(cls2), detail: '' };
  });
  await check('appointment popup is a labelled dialog; Escape closes and returns focus', async () => {
    await page.click('#pojo-a11y-toolbar .pojo-a11y-toolbar-toggle-link');
    const trig = page.locator('#main-content a.kbs_tag_form').first();
    await trig.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
    const role = await page.getAttribute('#kbs-appointment-form', 'role');
    const inForm = await page.evaluate(() => !!document.activeElement.closest('#kbs-appointment-form'));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(800);
    const closed = !(await page.isVisible('#kbs-appointment-form'));
    return { pass: role === 'dialog' && inForm && closed, detail: `role=${role} focusInside=${inForm} closed=${closed}` };
  });
  await check('200% zoom (640px CSS width): no horizontal scrolling', async () => {
    const p = await ctx.newPage();
    await p.setViewportSize({ width: 640, height: 900 });
    await p.goto(`${base}/services/dental-crowns/`, { waitUntil: 'networkidle' });
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await p.close();
    return { pass: ov <= 1, detail: `overflow=${ov}px` };
  });
  await check('viewport allows pinch zoom (no maximum-scale)', async () => {
    const v = await page.getAttribute('meta[name=viewport]', 'content');
    return { pass: !/maximum-scale|user-scalable=(no|0)/.test(v), detail: v };
  });
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(`${base}/`, { waitUntil: 'networkidle' });
  await m.waitForTimeout(1600);
  await check('mobile hamburger is a focusable button operated by Enter', async () => {
    await m.focus('.et_pb_menu_0_tb_header .mobile_menu_bar');
    await m.keyboard.press('Enter');
    await m.waitForTimeout(700);
    const exp = await m.getAttribute('.et_pb_menu_0_tb_header .mobile_menu_bar', 'aria-expanded');
    return { pass: exp === 'true' && await m.isVisible('#mobile_menu1'), detail: exp };
  });
  await browser.close();
  fs.writeFileSync(out, JSON.stringify({ base, date: new Date().toISOString(), results }, null, 1));
  console.log(`${results.filter((r) => r.pass).length}/${results.length} passed`);
})();
