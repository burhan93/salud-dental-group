// Native re-implementation of the Divi front-end behaviours used on this site
// (Divi 4.27.9 scripts.min.js + sticky-elements.js), without jQuery.
import { slideDown, slideUp, slideToggle, isAnimating, smoothScrollTo } from './anim';

const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// Row structure classes (e.g. et_pb_row_1-4_3-4, et_pb_row_4col) that Divi adds at runtime.
function rowClass(columns) {
  let e = '';
  if (!columns.length) return '';
  columns.forEach((col) => {
    const part = col.getAttribute('class').split('et_pb_column_')[1];
    const t = (part !== undefined ? part.split(' ', 1)[0] : '4_4').replace('_', '-').trim();
    e += `_${t}`;
  });
  if (e.indexOf('1-4') === -1 && e.indexOf('1-5_1-5') === -1 && e.indexOf('1-6_1-6') === -1) return '';
  switch (e) {
    case '_1-4_1-4_1-4_1-4': return 'et_pb_row_4col';
    case '_1-5_1-5_1-5_1-5_1-5': return 'et_pb_row_5col';
    case '_1-6_1-6_1-6_1-6_1-6_1-6': return 'et_pb_row_6col';
    default: return `et_pb_row${e}`;
  }
}

export function initRowClasses() {
  $$('.et_pb_row').forEach((row) => {
    const c = rowClass(Array.from(row.children).filter((n) => n.classList.contains('et_pb_column')));
    if (c) row.classList.add(c);
    // Rows holding a menu module are raised so dropdowns/shadows overlap the next section.
    const z = row.closest('.et_pb_section.section_has_divider') ? 6 : 3;
    const cur = Number(getComputedStyle(row).zIndex);
    if (row.querySelector('.et_pb_module.et_pb_menu') && (Number.isNaN(cur) || cur < z)) row.style.zIndex = String(z);
    $$('.et_pb_row_inner', row).forEach((inner) => {
      const ci = rowClass($$('.et_pb_column', inner));
      if (ci) inner.classList.add(ci);
    });
  });
  $$('.et_section_specialty .et_pb_row > .et_pb_column:not(.et_pb_specialty_column)').forEach((c) => c.classList.add('et_pb_column_single'));
}

// Desktop dropdowns: Divi toggles et-show-dropdown / et-hover on hover.
export function initDropdowns() {
  $$('.et-menu-nav li.menu-item-has-children, .et-menu-nav li.page_item_has_children').forEach((li) => {
    li.addEventListener('mouseenter', () => {
      li.classList.add('et-show-dropdown');
      li.classList.remove('et-hover');
      li.classList.add('et-hover');
    });
    li.addEventListener('mouseleave', () => {
      li.classList.remove('et-show-dropdown');
      li.classList.remove('et-touch-hover');
      setTimeout(() => { if (!li.classList.contains('et-show-dropdown')) li.classList.remove('et-hover'); }, 200);
    });
  });
}

// Mobile menus: Divi clones each menu module's <ul> into .mobile_nav as #mobile_menuN.
export function initMobileMenus() {
  let n = 0;
  $$('.et_pb_menu, .et_pb_fullwidth_menu').forEach((module) => {
    const ul = module.querySelector('.et_pb_menu__menu > nav > ul');
    const mobileNav = module.querySelector('.et_mobile_nav_menu .mobile_nav');
    if (!ul || !mobileNav) return;
    n += 1;
    const id = `mobile_menu${n}`;
    if (mobileNav.querySelector(`#${id}`)) return;
    const clone = ul.cloneNode(true);
    clone.id = id;
    clone.setAttribute('class', 'et_mobile_menu');
    mobileNav.appendChild(clone);
    const first = clone.querySelector('li');
    if (first) first.classList.add('et_first_mobile_item');
    const bar = mobileNav.querySelector('.mobile_menu_bar');
    $$('a', clone).forEach((a) => a.addEventListener('click', () => bar && bar.click()));
    mobileNav.addEventListener('click', (e) => {
      if (!e.target.closest('.mobile_menu_bar')) return;
      $$('.mobile_nav.opened .mobile_menu_bar').forEach((other) => { if (other !== bar) other.click(); });
      if (mobileNav.classList.contains('closed')) {
        mobileNav.classList.remove('closed');
        mobileNav.classList.add('opened');
        slideDown(clone, 500);
      } else {
        mobileNav.classList.remove('opened');
        mobileNav.classList.add('closed');
        slideUp(clone, 500);
      }
    });
  });
}

// Sticky header (et_pb_sticky_elements: .et_pb_section_0_tb_header, position "top", offset 0).
export function initSticky() {
  $$('.et_pb_sticky_module').forEach((el) => {
    let placeholder = null;
    const update = () => {
      const anchor = placeholder || el;
      const top = anchor.getBoundingClientRect().top + window.scrollY;
      const shouldStick = window.scrollY > top;
      if (shouldStick && !placeholder) {
        const cs = getComputedStyle(el);
        placeholder = document.createElement('div');
        placeholder.className = 'et_pb_sticky_placeholder';
        placeholder.style.height = `${el.offsetHeight}px`;
        placeholder.style.marginTop = cs.marginTop;
        placeholder.style.marginBottom = cs.marginBottom;
        placeholder.setAttribute('aria-hidden', 'true');
        el.parentNode.insertBefore(placeholder, el);
        el.classList.add('et_pb_sticky', 'et_pb_sticky--top');
        el.setAttribute('style', `position: fixed !important; padding: 0px !important; z-index: 10010; width: ${placeholder.offsetWidth}px; left: ${placeholder.getBoundingClientRect().left}px; top: 0px; bottom: auto; margin-top: 0px;`);
      } else if (!shouldStick && placeholder) {
        placeholder.remove();
        placeholder = null;
        el.classList.remove('et_pb_sticky', 'et_pb_sticky--top');
        el.removeAttribute('style');
      } else if (placeholder) {
        el.style.width = `${placeholder.offsetWidth}px`;
      }
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
}

// Toggles and accordions (700 ms slide, class swap when the animation completes).
export function initToggles() {
  document.body.addEventListener('click', (ev) => {
    const title = ev.target.closest('.et_pb_toggle_title');
    if (!title) return;
    const toggle = title.closest('.et_pb_toggle');
    const content = toggle.querySelector('.et_pb_toggle_content');
    const accordion = toggle.closest('.et_pb_accordion');
    const wasClosed = toggle.classList.contains('et_pb_toggle_close');
    let others = [];
    if (accordion) {
      if (toggle.classList.contains('et_pb_toggle_open') || accordion.classList.contains('et_pb_accordion_toggling')) return;
      accordion.classList.add('et_pb_accordion_toggling');
      others = Array.from(toggle.parentNode.children).filter((s) => s !== toggle && s.classList.contains('et_pb_toggle_open'));
    }
    if (!content || isAnimating(content)) return;
    slideToggle(content, 700, () => {
      toggle.classList.remove(wasClosed ? 'et_pb_toggle_close' : 'et_pb_toggle_open');
      toggle.classList.add(wasClosed ? 'et_pb_toggle_open' : 'et_pb_toggle_close');
    });
    if (accordion) {
      const done = () => {
        others.forEach((o) => { o.classList.remove('et_pb_toggle_open'); o.classList.add('et_pb_toggle_close'); });
        accordion.classList.remove('et_pb_accordion_toggling');
      };
      if (!others.length) { setTimeout(done, 700); return; }
      others.forEach((o, i) => slideToggle(o.querySelector('.et_pb_toggle_content'), 700, i === 0 ? done : undefined));
    }
  });
}

// Scroll animations (.et-waypoint + et_pb_animation_*) -> et-animated when in view.
export function initWaypoints() {
  const els = $$('.et-waypoint, .et_pb_animation_top, .et_pb_animation_bottom, .et_pb_animation_left, .et_pb_animation_right, .et_pb_animation_fade_in');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('et-animated')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('et-animated'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -5% 0px' });
  els.forEach((e) => io.observe(e));
}

export function initScrollTop() {
  const btn = document.querySelector('.et_pb_scroll_top');
  if (!btn) return;
  const onScroll = () => {
    if (window.scrollY > 800) { btn.style.display = ''; btn.classList.remove('et-hidden'); btn.classList.add('et-visible'); }
    else { btn.classList.remove('et-visible'); btn.classList.add('et-hidden'); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  btn.addEventListener('click', () => smoothScrollTo(0, 800));
}

// Same-page anchor links scroll smoothly (body class et_smooth_scroll).
export function initSmoothScroll() {
  if (!document.body.classList.contains('et_smooth_scroll')) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]:not([href="#"])');
    if (!a || a.closest('.et_smooth_scroll_disabled')) return;
    if (a.pathname.replace(/^\//, '') !== location.pathname.replace(/^\//, '') || a.hostname !== location.hostname) return;
    const id = decodeURIComponent(a.hash.slice(1));
    const target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const header = document.querySelector('.et_pb_sticky_module');
    const offset = header ? header.offsetHeight : 0;
    smoothScrollTo(Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset), 800);
    // Phase C (WCAG 2.4.3): move keyboard focus to the target, e.g. "Skip to content" -> <main>.
    if (!target.matches('a[href],button,input,select,textarea,[tabindex]')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}

// Clickable modules configured in Divi ("et_link_options_data").
export function initLinkOptions(linkOptions) {
  (linkOptions || []).forEach((opt) => {
    if (!opt.class || !opt.url || !opt.target) return;
    $$(`.${opt.class}`).forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('a, button') && e.target !== e.currentTarget) return;
        e.stopPropagation();
        const url = opt.url.replace(/&#91;/g, '[').replace(/&#93;/g, ']');
        if (opt.target === '_blank') { window.open(url); return; }
        window.location = url;
      });
    });
  });
}
