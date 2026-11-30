// Initialises all client behaviour once per page load.
import {
  initRowClasses, initDropdowns, initMobileMenus, initSticky, initToggles,
  initWaypoints, initScrollTop, initSmoothScroll, initLinkOptions,
} from './divi';
import { initSliders, initMasonry } from './dnxte';
import { initAppointmentPopup, initMobileSubmenus, initLocationMaps, initServiceBulletLabels } from './kbs';
import { initForms } from './forms';
import { initA11yToolbar } from './a11y-toolbar';
import { initA11yFixes } from './a11y-fixes';
import { initConsent } from './consent';
import { initEnhancements } from './enhance';

const PROD_ORIGIN = 'https://www.saluddentalgroupnm.com';
let done = false;

function safe(fn, ...args) {
  try {
    return fn(...args);
  } catch (e) {
    if (process.env.NODE_ENV !== 'production') console.error(e); // eslint-disable-line no-console
    return undefined;
  }
}

export function initSite({ linkOptions }) {
  if (done) return;
  done = true;
  safe(initConsent);
  if (location.hostname !== 'www.saluddentalgroupnm.com') document.querySelectorAll('.sdg-draft-js').forEach((n) => { n.hidden = false; });
  // Divi-generated click targets carry absolute production URLs; keep visitors on the current host.
  const opts = (linkOptions || []).map((o) => ({ ...o, url: o.url.replace(PROD_ORIGIN, '') }));
  safe(initRowClasses);
  safe(initMobileMenus);
  safe(initA11yToolbar);
  safe(initDropdowns);
  safe(initSticky);
  safe(initToggles);
  safe(initWaypoints);
  safe(initScrollTop);
  safe(initSmoothScroll);
  safe(initLinkOptions, opts);
  safe(initAppointmentPopup);
  safe(initMobileSubmenus);
  safe(initLocationMaps);
  safe(initForms);
  safe(initMasonry);
  safe(initA11yFixes);
  safe(initEnhancements);
  const sliders = safe(initSliders);
  if (sliders && sliders.then) {
    sliders.then(() => {
      if (document.readyState === 'complete') safe(initServiceBulletLabels);
      else window.addEventListener('load', () => safe(initServiceBulletLabels));
    }).catch(() => {});
  }
}
