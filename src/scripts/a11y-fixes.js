// Phase C accessibility corrections for interactive Divi widgets (WCAG 2.1.1,
// 2.4.7, 4.1.2). No visual change except visible focus indicators.

const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const activate = (el, fn) => {
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); }
  });
};

// Toggles / accordions: a real <button> inside the title heading (keeps the heading
// semantics; the button inherits all text styles so nothing changes visually).
// Clicks on the button bubble to the title, which the Divi toggle handler uses.
function toggles() {
  $$('.et_pb_toggle').forEach((t, i) => {
    const title = t.querySelector('.et_pb_toggle_title');
    const content = t.querySelector('.et_pb_toggle_content');
    if (!title || !content || title.querySelector('.sdg-toggle-btn')) return;
    if (!content.id) content.id = `sdg-toggle-${i}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sdg-toggle-btn';
    btn.setAttribute('aria-controls', content.id);
    while (title.firstChild) btn.appendChild(title.firstChild);
    title.appendChild(btn);
    const sync = () => btn.setAttribute('aria-expanded', String(t.classList.contains('et_pb_toggle_open')));
    sync();
    new MutationObserver(sync).observe(t, { attributes: true, attributeFilter: ['class'] });
  });
}

// Desktop dropdowns: open on keyboard focus, close with Escape or when focus leaves.
function dropdowns() {
  $$('.et-menu-nav li.menu-item-has-children').forEach((li) => {
    const link = li.querySelector(':scope > a');
    if (!link) return;
    link.setAttribute('aria-haspopup', 'true');
    link.setAttribute('aria-expanded', 'false');
    const open = () => { li.classList.add('sdg-focus-open', 'et-show-dropdown', 'et-hover'); link.setAttribute('aria-expanded', 'true'); };
    const close = () => { li.classList.remove('sdg-focus-open', 'et-show-dropdown', 'et-hover'); link.setAttribute('aria-expanded', 'false'); };
    let suppress = false;
    li.addEventListener('focusin', () => { if (suppress) { suppress = false; return; } open(); });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) close(); });
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        // Close the innermost open menu; if this one is already closed, let Escape bubble.
        if (link.getAttribute('aria-expanded') !== 'true') return;
        e.stopPropagation();
        close();
        if (document.activeElement !== link) { suppress = true; link.focus(); }
      }
    });
    li.addEventListener('mouseenter', () => link.setAttribute('aria-expanded', 'true'));
    li.addEventListener('mouseleave', () => link.setAttribute('aria-expanded', 'false'));
  });
}

// Mobile menu hamburger and sub-menu toggles are <span>s; expose them as buttons.
function mobileControls() {
  $$('.mobile_menu_bar').forEach((bar) => {
    const nav = bar.closest('.mobile_nav');
    bar.setAttribute('role', 'button');
    bar.setAttribute('tabindex', '0');
    bar.setAttribute('aria-label', 'Menu');
    const sync = () => bar.setAttribute('aria-expanded', String(nav.classList.contains('opened')));
    sync();
    new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
    activate(bar, () => bar.click());
  });
  const label = (s) => {
    if (s.dataset.sdg) return;
    s.dataset.sdg = '1';
    const li = s.parentElement;
    const name = li.querySelector(':scope > a')?.textContent.trim() || 'section';
    s.setAttribute('role', 'button');
    s.setAttribute('tabindex', '0');
    s.setAttribute('aria-label', `Show ${name} submenu`);
    s.setAttribute('aria-expanded', String(li.classList.contains('open')));
    new MutationObserver(() => s.setAttribute('aria-expanded', String(li.classList.contains('open')))).observe(li, { attributes: true, attributeFilter: ['class'] });
    activate(s, () => s.click());
  };
  new MutationObserver(() => $$('.open-sub').forEach(label)).observe(document.body, { childList: true, subtree: true });
}

// Appointment popup: dialog semantics, focus moves in and returns, Escape closes.
function popupDialog() {
  const popup = document.getElementById('kbs-appointment-form');
  if (!popup) return;
  const box = popup.querySelector(':scope > .et_pb_column');
  const heading = popup.querySelector('h3');
  if (heading && !heading.id) heading.id = 'sdg-appointment-title';
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-modal', 'true');
  if (heading) popup.setAttribute('aria-labelledby', heading.id);
  let opener = null;
  const close = box && box.querySelector(':scope > .close');
  if (close) {
    close.setAttribute('role', 'button');
    close.setAttribute('tabindex', '0');
    close.setAttribute('aria-label', 'Close appointment form');
    activate(close, () => close.click());
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.kbs_tag_form');
    if (t) {
      opener = t;
      setTimeout(() => popup.querySelector('input:not([type=hidden]), select, textarea')?.focus(), 450);
    }
  }, true);
  new MutationObserver(() => {
    if (getComputedStyle(popup).display === 'none' && opener) { opener.focus(); opener = null; }
  }).observe(popup, { attributes: true, attributeFilter: ['style'] });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && getComputedStyle(popup).display !== 'none' && close) close.click();
  });
}

// Swiper pagination bullets: accessible name matches the visible label.
function bulletNames() {
  const fix = () => $$('.swiper-pagination-bullet').forEach((b, i) => {
    const text = b.textContent.trim();
    b.setAttribute('aria-label', text || `Go to slide ${i + 1}`);
    if (b.getAttribute('role') !== 'button') b.setAttribute('role', 'button');
    if (!b.hasAttribute('tabindex')) b.setAttribute('tabindex', '0');
  });
  fix();
  setTimeout(fix, 1500);
  window.addEventListener('load', () => setTimeout(fix, 300));
}

export function initA11yFixes() {
  toggles();
  dropdowns();
  mobileControls();
  popupDialog();
  bulletNames();
}
