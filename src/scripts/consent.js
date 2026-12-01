// Cookie consent + Google Consent Mode v2.
// - Defaults (set inline in <head> before any tag): analytics_storage, ad_storage,
//   ad_user_data, ad_personalization = denied.
// - Deny (or Global Privacy Control): Google Tag Manager / GA4 are never loaded,
//   so no analytics or advertising requests are made.
// - Allow: consent updated to granted, then GTM-NVLNWGR and GA4 load (production host only).
// - Preferences: per-category choice (analytics / advertising), can be reopened from the
//   footer "Privacy settings" link and withdrawn at any time.
const KEY = 'sdg-consent-v1';
const PROD_HOST = 'www.saluddentalgroupnm.com';
const GTM_ID = 'GTM-NVLNWGR';
const GA4_ID = 'G-Z1XN6VWXBM';

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
function write(v) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...v, ts: Date.now() })); } catch { /* storage unavailable */ }
}
const gpc = () => navigator.globalPrivacyControl === true;

function gtag() { window.dataLayer = window.dataLayer || []; window.dataLayer.push(arguments); } // eslint-disable-line prefer-rest-params

let loaded = false;
function loadTags(choice) {
  if (loaded || !choice.analytics) return;
  if (location.hostname !== PROD_HOST) return; // review/preview deployments never send events
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const g = document.createElement('script');
  g.async = true;
  g.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(g);
  const a = document.createElement('script');
  a.async = true;
  a.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
  document.head.appendChild(a);
  gtag('js', new Date());
  gtag('config', GA4_ID);
}

function apply(choice) {
  gtag('consent', 'update', {
    analytics_storage: choice.analytics ? 'granted' : 'denied',
    ad_storage: choice.advertising ? 'granted' : 'denied',
    ad_user_data: choice.advertising ? 'granted' : 'denied',
    ad_personalization: choice.advertising ? 'granted' : 'denied',
  });
  loadTags(choice);
}

function save(choice) {
  write(choice);
  apply(choice);
  hide();
}

let bar;
function hide() {
  if (!bar) return;
  bar.hidden = true;
  document.documentElement.classList.add('sdg-consent-set');
}

function show(prefs = false) {
  if (!bar) return;
  const cur = read() || { analytics: false, advertising: false };
  bar.querySelector('#sdg-consent-analytics').checked = !!cur.analytics;
  bar.querySelector('#sdg-consent-advertising').checked = !!cur.advertising;
  bar.querySelector('.sdg-consent-prefs').hidden = !prefs;
  bar.querySelector('[data-consent=prefs]').setAttribute('aria-expanded', String(prefs));
  bar.hidden = false;
  document.documentElement.classList.remove('sdg-consent-set');
  if (prefs) bar.querySelector('#sdg-consent-analytics').focus();
}

export function initConsent() {
  bar = document.getElementById('sdg-consent');
  if (!bar) return;
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-consent]');
    if (!b) return;
    const act = b.dataset.consent;
    if (act === 'allow') save({ analytics: true, advertising: true });
    if (act === 'deny') save({ analytics: false, advertising: false });
    if (act === 'prefs') show(bar.querySelector('.sdg-consent-prefs').hidden);
    if (act === 'save') {
      save({
        analytics: bar.querySelector('#sdg-consent-analytics').checked,
        advertising: bar.querySelector('#sdg-consent-advertising').checked,
      });
    }
  });
  bar.addEventListener('keydown', (e) => { if (e.key === 'Escape' && read()) hide(); });
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href="#privacy-settings"]');
    if (!link) return;
    e.preventDefault();
    show(true);
  });
  const saved = read();
  if (gpc() && (!saved || saved.gpc !== false)) {
    // Global Privacy Control: optional tools stay off; no banner needed to refuse.
    write({ analytics: false, advertising: false, gpc: true });
    apply({ analytics: false, advertising: false });
    return;
  }
  if (saved) apply(saved);
  else show(false);
}
