#!/usr/bin/env node
// Functional checks of interactive behaviour, run identically against the original
// WordPress site and the clone. Nothing is ever submitted to the original site.
// Usage: node scripts/test/functional.cjs <base_url> <out.json> [--submit]
//   --submit  also performs a full form submission (clone only; sandbox endpoint)
const { chromium } = require('playwright');
const fs = require('fs');

const [base, out, flag] = process.argv.slice(2);
const results = [];
const record = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name} ${detail}`); };

async function check(name, fn) {
  try { const r = await fn(); record(name, r === true || (r && r.pass), r && r.detail ? r.detail : ''); } catch (e) { record(name, false, String(e).slice(0, 160)); }
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  await check('desktop dropdown opens on hover (et-show-dropdown)', async () => {
    await page.hover('#menu-main-menu > li.menu-item-320 > a');
    await page.waitForTimeout(400);
    const cls = await page.getAttribute('#menu-main-menu > li.menu-item-320', 'class');
    const vis = await page.isVisible('#menu-main-menu > li.menu-item-320 > ul.sub-menu');
    return { pass: /et-show-dropdown/.test(cls) && vis, detail: `visible=${vis}` };
  });
  await page.mouse.move(5, 600);

  await check('sticky header after scroll', async () => {
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(500);
    const cls = await page.getAttribute('.et_pb_section_0_tb_header', 'class');
    const pos = await page.evaluate(() => getComputedStyle(document.querySelector('.et_pb_section_0_tb_header')).position);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    return { pass: /et_pb_sticky--top/.test(cls) && pos === 'fixed', detail: pos };
  });

  await check('row structure classes (et_pb_row_1-4_3-4 / et_pb_row_4col)', async () => (
    (await page.locator('.et_pb_row_1-4_3-4').count()) > 0 && (await page.locator('.et_pb_row_4col').count()) > 0));

  await check('accordion: click opens item, closes previous', async () => {
    const items = page.locator('#main-content .et_pb_accordion').first().locator('.et_pb_accordion_item');
    await items.nth(1).locator('.et_pb_toggle_title').click({ position: { x: 20, y: 10 } });
    await page.waitForTimeout(1000);
    const a0 = await items.nth(0).getAttribute('class');
    const a1 = await items.nth(1).getAttribute('class');
    return { pass: /et_pb_toggle_close/.test(a0) && /et_pb_toggle_open/.test(a1), detail: '' };
  });

  await check('services carousel: Swiper initialised with 6 labelled bullets', async () => {
    const labels = await page.locator('#kbs-services-carousel .swiper-pagination-bullet').allTextContents();
    return { pass: labels.length === 6 && labels[0] === 'Teeth Whitening', detail: labels.join('|') };
  });

  await check('services carousel: clicking "Dental Implants" bullet changes slide', async () => {
    await page.locator('#kbs-services-carousel .swiper-pagination-bullet').nth(1).click();
    await page.waitForTimeout(900);
    const active = await page.locator('#kbs-services-carousel .swiper-slide-active h3').first().innerText();
    return { pass: /Implants/.test(active), detail: active };
  });

  await check('testimonials: Swiper initialised', async () => (
    (await page.locator('.dnxte-tstimonial-wrap.swiper-container-initialized .swiper-slide').count()) > 0));

  await check('masonry logo grid laid out in 6 columns at desktop', async () => {
    const lefts = await page.$$eval('.dnxte-msnary-item', (els) => els.slice(0, 7).map((e) => e.style.left));
    return { pass: lefts.length >= 7 && lefts[6] === '0%' && lefts[5] !== '0%', detail: lefts.join(',') };
  });

  await check('locations accordion switches map', async () => {
    const before = await page.locator('.kbs-map.active').getAttribute('id');
    await page.locator('#kbs-locations-acc .et_pb_accordion_item_11 .et_pb_toggle_title').click();
    await page.waitForTimeout(900);
    const after = await page.locator('.kbs-map.active').getAttribute('id');
    return { pass: after === 'bernalillo', detail: `${before}->${after}` };
  });

  await check('appointment popup opens from "Request An Appointment" button and closes', async () => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('#main-content a.kbs_tag_form').first().click();
    await page.waitForTimeout(700);
    const open = await page.isVisible('#kbs-appointment-form');
    await page.click('#kbs-appointment-form .close');
    await page.waitForTimeout(700);
    const closed = !(await page.isVisible('#kbs-appointment-form'));
    return { pass: open && closed, detail: `open=${open} closed=${closed}` };
  });

  await check('a11y toolbar: open + increase text adds body class', async () => {
    await page.click('#pojo-a11y-toolbar .pojo-a11y-toolbar-toggle-link');
    await page.waitForTimeout(300);
    await page.click('#pojo-a11y-toolbar .pojo-a11y-btn-resize-plus');
    const cls = await page.getAttribute('body', 'class');
    await page.click('#pojo-a11y-toolbar .pojo-a11y-btn-reset');
    const cls2 = await page.getAttribute('body', 'class');
    await page.click('#pojo-a11y-toolbar .pojo-a11y-toolbar-toggle-link');
    return { pass: /pojo-a11y-resize-font-130/.test(cls) && !/pojo-a11y-resize-font/.test(cls2), detail: '' };
  });

  await check('scroll-to-top button appears after 800px', async () => {
    await page.evaluate(() => window.scrollTo(0, 2000));
    await page.waitForTimeout(500);
    const cls = await page.getAttribute('.et_pb_scroll_top', 'class');
    await page.evaluate(() => window.scrollTo(0, 0));
    return { pass: /et-visible/.test(cls), detail: cls };
  });

  // Contact page form (validation only on the original)
  await page.goto(`${base}/contact-us/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const form = page.locator('#main-content form.wpcf7-form').first();
  // Original WordPress: the SMS checkbox gates the submit button. New site (owner request):
  // a required Privacy/Terms consent is validated on submit; SMS opt-in is optional.
  const hasPrivacyConsent = (await form.locator('.sdg-required-consent').count()) > 0;
  if (!hasPrivacyConsent) {
    await check('form: submit disabled until SMS consent checked (original behaviour)', async () => {
      const d1 = await form.locator('input[type=submit]').isDisabled();
      await form.locator('input[name=consent]').check();
      const d2 = await form.locator('input[type=submit]').isDisabled();
      return { pass: d1 && !d2, detail: `${d1}/${d2}` };
    });
  } else {
    await check('form: required privacy + SMS consents shown; submit enabled', async () => {
      const enabled = await form.locator('input[type=submit]').isEnabled();
      const req = await form.locator('input[name=privacy_consent]').count();
      const sms = await form.locator('input[name=consent]').count();
      return { pass: enabled && req === 1 && sms === 1, detail: `enabled=${enabled}` };
    });
  }
  await check('form: empty submit shows "Please fill out this field." for the 5 required fields', async () => {
    await form.locator('input[type=submit]').click();
    await page.waitForTimeout(2500);
    const tips = await form.locator('.wpcf7-not-valid-tip').allInnerTexts();
    const fill = tips.filter((t) => t === 'Please fill out this field.').length;
    const consentTip = tips.filter((t) => /Privacy Policy/.test(t)).length;
    const smsTip = tips.filter((t) => /text messages/.test(t)).length;
    const ok = hasPrivacyConsent ? consentTip === 1 && smsTip === 1 : consentTip === 0;
    return { pass: fill === 5 && ok, detail: `${fill} field tips, ${consentTip} privacy tip, ${smsTip} SMS tip` };
  });
  await check('form: phone mask formats (999) 999-9999', async () => {
    await form.locator('input.contact').focus();
    await page.waitForTimeout(300);
    await page.keyboard.type('5055551234', { delay: 30 });
    const v = await form.locator('input.contact').inputValue();
    return { pass: v === '(505) 555-1234', detail: v };
  });
  await check('form: date picker opens and selects a date ("F dS, Y")', async () => {
    await form.locator('.aptdate').click();
    await page.waitForTimeout(400);
    await page.locator('.xdsoft_datetimepicker:visible td.xdsoft_date:not(.xdsoft_disabled):not(.xdsoft_other_month)').last().click();
    await page.waitForTimeout(300);
    const v = await form.locator('.aptdate').inputValue();
    return { pass: /^[A-Z][a-z]+ \d{2}(st|nd|rd|th), \d{4}$/.test(v), detail: v };
  });
  await check('form: time picker limits to 08:00 AM-05:00 PM and selects', async () => {
    await form.locator('.apttime').click();
    await page.waitForTimeout(400);
    const enabled = await page.locator('.xdsoft_datetimepicker:visible .xdsoft_time:not(.xdsoft_disabled)').allInnerTexts();
    await page.locator('.xdsoft_datetimepicker:visible .xdsoft_time:not(.xdsoft_disabled)').nth(2).evaluate((e) => e.click());
    await page.waitForTimeout(300);
    const v = await form.locator('.apttime').inputValue();
    return { pass: enabled[0] === '08:00 AM' && enabled[enabled.length - 1] === '05:00 PM' && v === '10:00 AM', detail: `${enabled.length} slots, value=${v}` };
  });

  if (flag === '--submit') {
    await check('form: full submission reaches /api/contact and redirects to /thank-you/', async () => {
      await form.locator('input[name=fullname]').fill('Test Sandbox');
      await form.locator('input[name=emailaddress]').fill('sandbox@example.com');
      await form.locator('select[name=hearabout]').selectOption('Google');
      if (hasPrivacyConsent) {
        await form.locator('input[name=privacy_consent]').check();
        await form.locator('input[name=consent]').check();
      }
      await Promise.all([page.waitForURL(/thank-you/, { timeout: 15000 }), form.locator('input[type=submit]').click()]);
      return { pass: page.url().endsWith('/thank-you/'), detail: page.url() };
    });
  }

  // Mobile
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(`${base}/`, { waitUntil: 'networkidle' });
  await m.waitForTimeout(1800);
  await check('mobile: hamburger opens #mobile_menu1', async () => {
    await m.click('.et_pb_menu_0_tb_header .mobile_menu_bar');
    await m.waitForTimeout(800);
    const cls = await m.getAttribute('.et_pb_menu_0_tb_header .mobile_nav', 'class');
    const vis = await m.isVisible('#mobile_menu1');
    return { pass: /opened/.test(cls) && vis, detail: cls };
  });
  await check('mobile: sub-menu toggle (.open-sub) opens Services', async () => {
    await m.click('#mobile_menu1 li.menu-item-320 > .open-sub');
    await m.waitForTimeout(400);
    const cls = await m.getAttribute('#mobile_menu1 li.menu-item-320', 'class');
    return { pass: / open\b|\bopen$/.test(cls), detail: '' };
  });
  await check('no uncaught JavaScript errors', async () => ({ pass: errors.length === 0, detail: errors.slice(0, 2).join(' | ') }));

  await browser.close();
  fs.writeFileSync(out, JSON.stringify({ base, date: new Date().toISOString(), results }, null, 1));
  const failed = results.filter((r) => !r.pass).length;
  console.log(`${results.length - failed}/${results.length} passed`);
})();
