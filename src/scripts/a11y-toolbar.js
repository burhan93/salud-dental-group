// Native port of the "One Click Accessibility" (pojo-accessibility 2.1.0) toolbar that
// the original site runs. Same markup (server-rendered), body classes, font steps,
// localStorage key/format and options (focusable outlines, role="link" on anchors,
// settings saved for 12 hours).
const OPTIONS = { focusable: '1', remove_link_target: '', add_role_links: '1', enable_save: '1', save_expiration: '12' };
const S = {
  minFontSize: 120, maxFontSize: 200, buttonsClassPrefix: 'pojo-a11y-btn-', bodyClassPrefix: 'pojo-a11y-',
  bodyFontClassPrefix: 'pojo-a11y-resize-font-', storageKey: 'pojo-a11y',
  expires: OPTIONS.save_expiration ? 36e5 * OPTIONS.save_expiration : 432e5,
};

export function initA11yToolbar() {
  const toolbar = document.getElementById('pojo-a11y-toolbar');
  if (!toolbar) return;
  const body = document.body;
  const links = Array.from(toolbar.querySelectorAll('a.pojo-a11y-toolbar-link'));
  const tools = Array.from(toolbar.querySelectorAll('.pojo-a11y-tools a.pojo-a11y-toolbar-link'));
  const toggleBtn = toolbar.querySelector('div.pojo-a11y-toolbar-toggle > a');
  const vars = { currentFontSize: 120, currentSchema: null, expires: null };
  const active = {};
  const btn = (action) => tools.find((t) => t.classList.contains(S.buttonsClassPrefix + action));

  const save = () => {
    if (OPTIONS.enable_save !== '1') return;
    if (!vars.expires) vars.expires = Date.now() + S.expires;
    try {
      localStorage.setItem(S.storageKey, JSON.stringify({ actions: active, variables: { currentFontSize: vars.currentFontSize, expires: vars.expires } }));
    } catch { /* storage unavailable */ }
  };

  const actions = {
    toggle(action, isActive) {
      const b = btn(action);
      b.classList.toggle('active', !isActive);
      body.classList.toggle(S.bodyClassPrefix + action, !isActive);
    },
    resize(action, reset) {
      const old = vars.currentFontSize;
      if (action === 'resize-plus' && S.maxFontSize > old) vars.currentFontSize += 10;
      if (action === 'resize-minus' && S.minFontSize < old) vars.currentFontSize -= 10;
      if (reset) vars.currentFontSize = S.minFontSize;
      body.classList.remove(S.bodyFontClassPrefix + old);
      const bigger = vars.currentFontSize > 120;
      btn('resize-plus').classList.toggle('active', bigger);
      if (bigger) body.classList.add(S.bodyFontClassPrefix + vars.currentFontSize);
      active['resize-minus'] = false;
      active['resize-plus'] = bigger;
      window.dispatchEvent(new Event('resize'));
    },
    schema(action, isActive) {
      const old = vars.currentSchema;
      if (old) {
        body.classList.remove(S.bodyClassPrefix + old);
        btn(old).classList.remove('active');
        active[old] = false;
        save();
      }
      if (isActive) { vars.currentSchema = null; return; }
      vars.currentSchema = action;
      body.classList.add(S.bodyClassPrefix + action);
      btn(action).classList.add('active');
    },
  };

  // Mode styles (contrast, grayscale, font size...) are loaded the first time any mode is used.
  let modesLoaded = false;
  const loadModes = () => {
    if (modesLoaded) return;
    modesLoaded = true;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = '/assets/css/a11y-modes.css?v=1';
    document.head.appendChild(l);
  };

  const activate = (action, isActive) => {
    loadModes();
    const group = btn(action).dataset.actionGroup;
    active[action] = !isActive;
    actions[group](action, isActive);
    save();
  };

  const reset = () => {
    Object.keys(active).forEach((k) => { if (active[k]) activate(k, true); });
    try { localStorage.removeItem(S.storageKey); } catch { /* ignore */ }
  };

  toggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    toolbar.classList.toggle('pojo-a11y-toolbar-open');
    const open = toolbar.classList.contains('pojo-a11y-toolbar-open');
    links.forEach((l) => l.setAttribute('tabindex', open ? '0' : '-1'));
  });
  document.addEventListener('keyup', (e) => {
    if (e.key === 'Tab' && document.activeElement === toggleBtn) {
      toolbar.classList.add('pojo-a11y-toolbar-open');
      links.forEach((l) => l.setAttribute('tabindex', '0'));
    }
  });
  tools.forEach((t) => t.addEventListener('click', (e) => {
    e.preventDefault();
    const action = t.dataset.action;
    const group = t.dataset.actionGroup;
    if (action === 'reset') { reset(); return; }
    const isActive = ['toggle', 'schema'].includes(group) ? t.classList.contains('active') : false;
    activate(action, isActive);
  }));

  // Global options
  if (OPTIONS.focusable === '1') body.classList.add('pojo-a11y-focusable');
  if (OPTIONS.add_role_links === '1') document.querySelectorAll('a').forEach((a) => a.setAttribute('role', 'link'));

  // Restore saved settings
  if (OPTIONS.enable_save === '1') {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(S.storageKey)); } catch { saved = null; }
    if (saved) {
      if (saved.variables.expires < Date.now()) {
        try { localStorage.removeItem(S.storageKey); } catch { /* ignore */ }
      } else {
        if (saved.variables.currentFontSize > 120) saved.variables.currentFontSize -= 10;
        Object.assign(vars, saved.variables);
        Object.entries(saved.actions).forEach(([k, v]) => { if (v) activate(k, false); });
      }
    }
  }

  // Hash-change focus fix from the plugin (moves focus to in-page targets).
  window.addEventListener('hashchange', () => {
    const id = location.hash.substring(1);
    if (!/^[A-z0-9_-]+$/.test(id)) return;
    const t = document.getElementById(id);
    if (!t) return;
    if (!/^(?:a|select|input|button|textarea)$/i.test(t.tagName)) t.tabIndex = -1;
    t.focus();
  });
}
