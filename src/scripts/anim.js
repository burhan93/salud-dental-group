// Native equivalents of the jQuery effects the original site used
// (slideDown/slideUp/slideToggle, fadeIn/fadeOut) with the same durations and
// jQuery's default "swing" easing. Inline styles end in the same state jQuery
// leaves (display:block / display:none).

const SWING = 'cubic-bezier(0.445, 0.05, 0.55, 0.95)'; // ≈ 0.5 - cos(p·π)/2
const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const running = new WeakMap();

function finish(el) {
  const a = running.get(el);
  if (a) { a.cancel(); running.delete(el); }
}

export function isAnimating(el) {
  return running.has(el);
}

function slide(el, show, duration, done) {
  finish(el);
  if (show) el.style.display = 'block';
  const cs = getComputedStyle(el);
  const borderBox = cs.boxSizing === 'border-box';
  const h = borderBox
    ? el.offsetHeight
    : el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const full = {
    height: `${h}px`,
    paddingTop: cs.paddingTop,
    paddingBottom: cs.paddingBottom,
    marginTop: cs.marginTop,
    marginBottom: cs.marginBottom,
  };
  const zero = { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px' };
  const end = () => {
    running.delete(el);
    el.style.overflow = '';
    el.style.display = show ? 'block' : 'none';
    if (done) done();
  };
  if (reduced() || !el.animate) { end(); return; }
  el.style.overflow = 'hidden';
  const anim = el.animate(show ? [zero, full] : [full, zero], { duration, easing: SWING });
  running.set(el, anim);
  anim.onfinish = end;
}

export const slideDown = (el, d = 400, done) => slide(el, true, d, done);
export const slideUp = (el, d = 400, done) => slide(el, false, d, done);
export function slideToggle(el, d = 400, done) {
  const hidden = getComputedStyle(el).display === 'none';
  slide(el, hidden, d, done);
}

function fade(el, show, duration, done) {
  finish(el);
  if (show) el.style.display = 'block';
  const end = () => {
    running.delete(el);
    el.style.opacity = '';
    el.style.display = show ? 'block' : 'none';
    if (done) done();
  };
  if (reduced() || !el.animate) { end(); return; }
  const anim = el.animate([{ opacity: show ? 0 : 1 }, { opacity: show ? 1 : 0 }], { duration, easing: SWING });
  running.set(el, anim);
  anim.onfinish = end;
}

export const fadeIn = (el, d = 400, done) => fade(el, true, d, done);
export const fadeOut = (el, d = 400, done) => {
  if (getComputedStyle(el).display === 'none') return;
  fade(el, false, d, done);
};

export function smoothScrollTo(y, duration = 800) {
  if (reduced()) { window.scrollTo(0, y); return; }
  const start = window.scrollY;
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const e = 0.5 - Math.cos(p * Math.PI) / 2;
    window.scrollTo(0, start + (y - start) * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
