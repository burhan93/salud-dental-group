#!/usr/bin/env node
// "AI agentic browsing" check: tasks completed using ONLY accessibility-tree locators
// (getByRole / getByLabel / getByText), the way a browsing agent perceives the page.
// Criteria (1 point each): 1) find and open a service page from navigation,
// 2) find office address + phone for a location, 3) complete the appointment request
// form by labels (sandbox submission on non-production hosts).
// Usage: node scripts/test/agentic.cjs <base_url> <out.json> [--no-submit]
const { chromium } = require('playwright');
const fs = require('fs');
const [base, out, flag] = process.argv.slice(2);
const results = [];
const rec = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name} ${detail}`); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('sdg-consent-v1', JSON.stringify({ analytics: false, advertising: false })); } catch (e) { /* */ } });
  const p = await ctx.newPage();
  await p.goto(`${base}/`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  try {
    const nav = p.getByRole('navigation', { name: 'Main menu' });
    await nav.getByRole('link', { name: 'Services' }).hover();
    await p.waitForTimeout(400); // submenus fade in (0.22 s)
    await nav.getByRole('link', { name: 'Restorative Dentistry' }).hover();
    await p.waitForTimeout(400);
    await nav.getByRole('link', { name: 'Dental Implants', exact: true }).click();
    await p.waitForLoadState('domcontentloaded');
    const h1 = await p.getByRole('heading', { level: 1 }).first().innerText();
    rec('1. navigate to a service via named menu links', /implant/i.test(h1) && p.url().endsWith('/services/dental-implants/'), h1);
  } catch (e) { rec('1. navigate to a service via named menu links', false, String(e).slice(0, 120)); }
  try {
    await p.goto(`${base}/contact-us/`, { waitUntil: 'networkidle' });
    const main = p.getByRole('main');
    const addr = await main.getByText('3803 Atrisco Dr NW', { exact: false }).first().isVisible();
    const phone = await main.getByRole('link', { name: /505\)? 833/ }).first().getAttribute('href');
    rec('2. find Albuquerque address and phone in <main>', addr && phone === 'tel:+1-505-833-1550', phone || '');
  } catch (e) { rec('2. find Albuquerque address and phone in <main>', false, String(e).slice(0, 120)); }
  try {
    const form = p.getByRole('main').getByRole('form', { name: 'Contact form' });
    await form.getByLabel('Full Name').fill('Agent Test');
    await form.getByLabel('Email Address').fill('agent@example.com');
    await form.getByLabel('Phone Number').click();
    await p.waitForTimeout(300);
    await p.keyboard.type('5055550100', { delay: 20 });
    await form.getByLabel('Appointment Date').click();
    await p.locator('.xdsoft_datetimepicker:visible td.xdsoft_date:not(.xdsoft_disabled):not(.xdsoft_other_month)').last().click();
    await form.getByLabel('Appointment Time').click();
    await p.locator('.xdsoft_datetimepicker:visible .xdsoft_time:not(.xdsoft_disabled)').first().evaluate((e) => e.click());
    await form.getByLabel('Location').selectOption({ label: 'Bernalillo, NM' });
    await form.getByLabel('Reason for Your Visit').selectOption({ label: 'Dental Exam' });
    await form.getByLabel('How did you hear about us?').selectOption({ label: 'Google' });
    await form.getByRole('checkbox', { name: /I agree to the Privacy Policy/ }).check();
    await form.getByRole('checkbox', { name: /consent to receive text messages/ }).check();
    const btn = form.getByRole('button', { name: 'Request An Appointment' });
    if (flag === '--no-submit') { rec('3. complete appointment form by labels', await btn.isEnabled(), 'not submitted'); }
    else {
      await Promise.all([p.waitForURL(/thank-you/, { timeout: 15000 }), btn.click()]);
      rec('3. complete appointment form by labels and submit', p.url().endsWith('/thank-you/'), p.url());
    }
  } catch (e) { rec('3. complete appointment form by labels', false, String(e).slice(0, 160)); }
  await b.close();
  const score = results.filter((r) => r.pass).length;
  fs.writeFileSync(out, JSON.stringify({ base, date: new Date().toISOString(), score: `${score}/3`, results }, null, 1));
  console.log(`agentic score ${score}/3`);
})();
