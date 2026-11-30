// Contact Form 7 front-end behaviour re-implemented natively, plus the site's
// phone mask "(999) 999-9999" and the date/time pickers (rendered with the same
// xdsoft_datetimepicker markup so the original stylesheet styles them).
// Submissions go to /api/contact (server-side validation, spam checks, rate limit).

const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const MSG = {
  required: 'Please fill out this field.',
  email: 'Please enter an email address.',
  acceptance: 'Please accept the Privacy Policy and Terms of Use to continue.',
  sms: 'Please agree to receive text messages to continue.',
  validation: 'One or more fields have an error. Please check and try again.',
  failed: 'There was an error trying to send your message. Please try again later.',
  spam: 'There was an error trying to send your message. Please try again later.',
};

// ---- phone mask (jquery.maskedinput "(999) 999-9999") ----
// Like jquery.maskedinput: shows "(___) ___-____" while focused, fills digits in
// order, keeps the caret after the last digit, clears an incomplete value on blur.
const TPL = '(___) ___-____';
function maskPhone(input) {
  const render = (digits) => {
    const d = digits.slice(0, 10);
    let j = 0;
    let caret = 1;
    const value = TPL.split('').map((ch, i) => {
      if (ch !== '_') return ch;
      if (j < d.length) { caret = i + 1; return d[j++]; }
      return '_';
    }).join('');
    if (!d.length) caret = 1;
    return { value, caret };
  };
  const apply = (digits) => {
    const { value, caret } = render(digits);
    input.value = value;
    requestAnimationFrame(() => { try { input.setSelectionRange(caret, caret); } catch { /* ignore */ } });
  };
  const digitsOf = () => input.value.replace(/\D/g, '');
  input.addEventListener('focus', () => apply(digitsOf()));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace') { e.preventDefault(); apply(digitsOf().slice(0, -1)); }
    else if (e.key === 'Delete') { e.preventDefault(); }
  });
  input.addEventListener('input', () => apply(digitsOf()));
  input.addEventListener('blur', () => {
    if (digitsOf().length < 10) input.value = '';
  });
}

// ---- xdsoft-compatible pickers ----
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ord = (n) => (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const fmtDate = (d) => `${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}${ord(d.getDate())}, ${d.getFullYear()}`;
const fmtTime = (h) => `${String(h % 12 === 0 ? 12 : h % 12).padStart(2, '0')}:00 ${h < 12 ? 'AM' : 'PM'}`;
const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

let openPicker = null;
function closePicker() {
  if (openPicker) { openPicker.style.display = 'none'; openPicker = null; }
}

function position(picker, input) {
  const r = input.getBoundingClientRect();
  picker.style.position = 'absolute';
  picker.style.left = `${r.left + window.scrollX}px`;
  picker.style.top = `${r.bottom + window.scrollY}px`;
  picker.style.display = 'block';
}

function datePicker(input, { min, max }) {
  const picker = document.createElement('div');
  picker.className = 'xdsoft_datetimepicker xdsoft_noselect ';
  picker.style.display = 'none';
  document.body.appendChild(picker);
  let view = new Date();
  const render = () => {
    const today = dayStart(new Date());
    const sel = input.value ? null : null;
    const y = view.getFullYear(); const m = view.getMonth();
    const first = new Date(y, m, 1);
    const start = new Date(y, m, 1 - first.getDay());
    let rows = '';
    const d = new Date(start);
    for (let w = 0; w < 6; w += 1) {
      rows += '<tr>';
      for (let i = 0; i < 7; i += 1) {
        const cls = ['xdsoft_date', `xdsoft_day_of_week${d.getDay()}`, 'xdsoft_date'];
        const disabled = (min && d < dayStart(min)) || (max && d > dayStart(max));
        if (disabled) cls.push('xdsoft_disabled');
        if (d.getMonth() !== m) cls.push('xdsoft_other_month');
        if (d.getDay() === 0 || d.getDay() === 6) cls.push('xdsoft_weekend');
        if (+d === +today) cls.push('xdsoft_current', 'xdsoft_today');
        rows += `<td data-date="${d.getDate()}" data-month="${d.getMonth()}" data-year="${d.getFullYear()}" class="${cls.join(' ')}"><div>${d.getDate()}</div></td>`;
        d.setDate(d.getDate() + 1);
      }
      rows += '</tr>';
      if (d.getMonth() !== m && w >= 3) break;
    }
    void sel;
    picker.innerHTML = `<div class="xdsoft_datepicker active"><div class="xdsoft_mounthpicker"><button type="button" class="xdsoft_prev" aria-label="Previous month"></button><button type="button" class="xdsoft_today_button" style="visibility: visible;" aria-label="Today"></button><div class="xdsoft_label xdsoft_month"><span>${MONTHS[m]}</span></div><div class="xdsoft_label xdsoft_year"><span>${y}</span></div><button type="button" class="xdsoft_next" aria-label="Next month"></button></div><div class="xdsoft_calendar"><table><thead><tr>${DAYS.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></div><div class="xdsoft_timepicker"></div>`;
  };
  picker.addEventListener('mousedown', (e) => e.preventDefault());
  picker.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('.xdsoft_prev')) { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); render(); return; }
    if (e.target.closest('.xdsoft_next')) { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); render(); return; }
    if (e.target.closest('.xdsoft_today_button')) { view = new Date(); render(); return; }
    const td = e.target.closest('td.xdsoft_date');
    if (!td || td.classList.contains('xdsoft_disabled')) return;
    input.value = fmtDate(new Date(+td.dataset.year, +td.dataset.month, +td.dataset.date));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    closePicker();
  });
  const open = () => { closePicker(); render(); position(picker, input); openPicker = picker; };
  input.addEventListener('focus', open);
  input.addEventListener('click', (e) => { e.stopPropagation(); if (openPicker !== picker) open(); });
  input.setAttribute('autocomplete', 'off');
}

function timePicker(input, { minHour, maxHour }) {
  const picker = document.createElement('div');
  picker.className = 'xdsoft_datetimepicker xdsoft_noselect ';
  picker.style.display = 'none';
  document.body.appendChild(picker);
  let times = '';
  for (let h = 0; h < 24; h += 1) {
    const dis = h < minHour || h > maxHour ? ' xdsoft_disabled' : ' ';
    times += `<div class="xdsoft_time${dis}" data-hour="${h}" data-minute="0">${fmtTime(h)}</div>`;
  }
  picker.innerHTML = `<div class="xdsoft_datepicker"></div><div class="xdsoft_timepicker active"><button type="button" class="xdsoft_prev" aria-label="Earlier"></button><div class="xdsoft_time_box xdsoft_scroller_box"><div class="xdsoft_time_variant" style="margin-top: 0px;">${times}</div></div><button type="button" class="xdsoft_next" aria-label="Later"></button></div>`;
  const variant = picker.querySelector('.xdsoft_time_variant');
  const box = picker.querySelector('.xdsoft_time_box');
  const scrollTo = (h) => {
    const el = variant.children[h];
    if (el) variant.style.marginTop = `-${Math.max(0, el.offsetTop - box.clientHeight / 2 + el.offsetHeight / 2)}px`;
  };
  picker.addEventListener('mousedown', (e) => e.preventDefault());
  picker.addEventListener('click', (e) => {
    e.stopPropagation();
    const cur = -parseFloat(variant.style.marginTop || '0');
    if (e.target.closest('.xdsoft_prev')) { variant.style.marginTop = `-${Math.max(0, cur - 22)}px`; return; }
    if (e.target.closest('.xdsoft_next')) { variant.style.marginTop = `-${Math.min(variant.scrollHeight - box.clientHeight, cur + 22)}px`; return; }
    const t = e.target.closest('.xdsoft_time');
    if (!t || t.classList.contains('xdsoft_disabled')) return;
    $$('.xdsoft_current', picker).forEach((x) => x.classList.remove('xdsoft_current'));
    t.classList.add('xdsoft_current');
    input.value = t.textContent;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    closePicker();
  });
  box.addEventListener('wheel', (e) => {
    e.preventDefault();
    const cur = -parseFloat(variant.style.marginTop || '0');
    variant.style.marginTop = `-${Math.min(Math.max(0, cur + e.deltaY / 2), variant.scrollHeight - box.clientHeight)}px`;
  }, { passive: false });
  const open = () => {
    closePicker();
    position(picker, input);
    openPicker = picker;
    const cur = picker.querySelector('.xdsoft_current') || variant.children[minHour];
    if (!picker.querySelector('.xdsoft_current') && cur) cur.classList.add('xdsoft_current');
    scrollTo(+cur.dataset.hour);
  };
  input.addEventListener('focus', open);
  input.addEventListener('click', (e) => { e.stopPropagation(); if (openPicker !== picker) open(); });
  input.setAttribute('autocomplete', 'off');
}

// ---- reCAPTCHA v3 (same site key as WordPress; production host only) ----
const RECAPTCHA_KEY = '6LeK-iIuAAAAANJpNc4A7_rTfT1cRdeRonzlJCEI';
const PROD_HOST = 'www.saluddentalgroupnm.com';
function loadRecaptcha() {
  if (location.hostname !== PROD_HOST || document.getElementById('google-recaptcha-js')) return;
  const s = document.createElement('script');
  s.id = 'google-recaptcha-js';
  s.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_KEY}`;
  s.async = true;
  document.body.appendChild(s);
}
function recaptchaToken() {
  return new Promise((resolve) => {
    const g = window.grecaptcha;
    if (!g || !g.ready) { resolve(''); return; }
    g.ready(() => g.execute(RECAPTCHA_KEY, { action: 'contactform' }).then(resolve, () => resolve('')));
  });
}

// ---- CF7 behaviour ----
function controlWrap(el) { return el.closest('.wpcf7-form-control-wrap'); }

function clearErrors(form) {
  $$('.sdg-consent-field.sdg-invalid', form).forEach((f) => f.classList.toggle('sdg-invalid', false));
  $$('.wpcf7-not-valid-tip', form).forEach((t) => t.remove());
  $$('.wpcf7-not-valid', form).forEach((c) => { c.classList.remove('wpcf7-not-valid'); c.setAttribute('aria-invalid', 'false'); c.removeAttribute('aria-describedby'); });
  const sr = form.parentElement.querySelector('.screen-reader-response');
  if (sr) { sr.querySelector('p').textContent = ''; sr.querySelector('ul').innerHTML = ''; }
}

function validate(form) {
  const errors = [];
  $$('.wpcf7-form-control-wrap', form).forEach((wrap) => {
    const ctl = wrap.querySelector('input:not([type=checkbox]), select, textarea');
    if (!ctl) return;
    const v = ctl.value.trim();
    if (ctl.classList.contains('wpcf7-validates-as-required') && !v) errors.push([wrap, ctl, MSG.required]);
    else if (ctl.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors.push([wrap, ctl, MSG.email]);
  });
  // Required consents (owner request): SMS text-message consent and privacy/terms consent.
  $$('.wpcf7-acceptance', form).forEach((c) => {
    const box = c.querySelector('input[type=checkbox]');
    if (box && !box.checked) {
      const msg = c.classList.contains('sdg-required-consent') ? MSG.acceptance : MSG.sms;
      errors.push([c.closest('.wpcf7-form-control-wrap'), box, msg]);
    }
  });
  return errors;
}

function showErrors(form, errors) {
  const unit = form.querySelector('input[name=_wpcf7_unit_tag]')?.value || 'wpcf7';
  const sr = form.parentElement.querySelector('.screen-reader-response');
  errors.forEach(([wrap, ctl, msg]) => {
    const name = wrap.dataset.name;
    const id = `${unit}-ve-${name}`;
    ctl.classList.add('wpcf7-not-valid');
    ctl.setAttribute('aria-invalid', 'true');
    ctl.setAttribute('aria-describedby', id);
    const tip = document.createElement('span');
    tip.className = 'wpcf7-not-valid-tip';
    tip.setAttribute('aria-hidden', 'true');
    tip.textContent = msg;
    wrap.appendChild(tip);
    if (sr) {
      const li = document.createElement('li');
      li.id = id;
      li.innerHTML = ctl.id ? `<a href="#${ctl.id}"></a>` : '';
      (li.firstChild || li).textContent = msg;
      sr.querySelector('ul').appendChild(li);
    }
  });
}

function setStatus(form, status, message) {
  form.setAttribute('data-status', status);
  form.className = form.className.replace(/\b(init|submitting|invalid|unaccepted|spam|sent|failed|aborted|resetting)\b/g, '').replace(/\s+/g, ' ').trim() + ` ${status}`;
  const out = form.querySelector('.wpcf7-response-output');
  if (out && message !== undefined) {
    out.textContent = message;
    out.setAttribute('aria-hidden', message ? 'false' : 'true');
  }
  const sr = form.parentElement.querySelector('.screen-reader-response p');
  if (sr && message !== undefined) sr.textContent = message;
}

function initForm(form) {
  const wrapper = form.closest('.wpcf7');
  if (wrapper) { wrapper.classList.remove('no-js'); wrapper.classList.add('js'); }
  const submit = form.querySelector('.wpcf7-submit');
  if (submit && !form.querySelector('.wpcf7-spinner')) {
    const sp = document.createElement('span');
    sp.className = 'wpcf7-spinner';
    submit.insertAdjacentElement('afterend', sp);
  }
  // Owner request: both consent checkboxes (SMS text messages, privacy/terms) are mandatory
  // and validated on submit with a visible message (instead of silently disabling the button).
  $$('.wpcf7-acceptance input[type=checkbox]', form).forEach((c) => {
    c.setAttribute('aria-required', 'true');
    c.addEventListener('change', () => { if (c.checked) clearErrors(form); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors(form);
    const errors = validate(form);
    if (errors.length) {
      showErrors(form, errors);
      errors.forEach(([wrap]) => { const f = wrap && wrap.closest('.sdg-consent-field'); if (f) f.classList.add('sdg-invalid'); });
      errors[0][1].focus();
      return;
    }
    setStatus(form, 'submitting', undefined);
    const token = await recaptchaToken();
    const hidden = form.querySelector('input[name=_wpcf7_recaptcha_response]');
    if (hidden && token) hidden.value = token;
    const fd = new FormData(form);
    const payload = {};
    fd.forEach((v, k) => { payload[k] = v; });
    payload._page = location.pathname;
    try {
      const res = await fetch('/api/contact/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.status === 'mail_sent') {
        setStatus(form, 'sent', json.message || '');
        document.dispatchEvent(new CustomEvent('wpcf7mailsent', { detail: { contactFormId: payload._wpcf7 } }));
        return;
      }
      if (json.status === 'validation_failed' && Array.isArray(json.invalid_fields)) {
        const errs = json.invalid_fields.map((f) => {
          const wrap = form.querySelector(`.wpcf7-form-control-wrap[data-name="${CSS.escape(f.field)}"]`);
          return wrap ? [wrap, wrap.querySelector('input,select,textarea'), f.message] : null;
        }).filter(Boolean);
        showErrors(form, errs);
        setStatus(form, 'invalid', MSG.validation);
        return;
      }
      setStatus(form, json.status === 'spam' ? 'spam' : 'failed', MSG.failed);
    } catch {
      setStatus(form, 'failed', MSG.failed);
    }
  });
}

export function initForms() {
  $$('form.wpcf7-form').forEach(initForm);
  if (document.querySelector('form.wpcf7-form')) loadRecaptcha();
  $$('input.contact').forEach(maskPhone);
  $$('.aptdate').forEach((i) => datePicker(i, { min: new Date() }));
  $$('.dateofbirth').forEach((i) => datePicker(i, { max: new Date() }));
  $$('.apttime').forEach((i) => timePicker(i, { minHour: 8, maxHour: 17 }));
  document.addEventListener('click', (e) => { if (!e.target.closest('.xdsoft_datetimepicker')) closePicker(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePicker(); });
  // Original theme script: after a successful send, go to the thank-you page.
  document.addEventListener('wpcf7mailsent', () => { window.location = '/thank-you/'; });
}
