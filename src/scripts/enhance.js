// Owner-requested home page motion: hero entrance + scroll-reveal of content modules.
// Pure opacity/transform (no layout shift). Skipped entirely when the visitor prefers
// reduced motion (OS setting or the accessibility toolbar's "Reduce Motion").
export function initEnhancements() {
  const body = document.body;
  if (!body.classList.contains('home')) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches || body.classList.contains('pojo-a11y-reduced-motion');
  if (reduced || !('IntersectionObserver' in window)) return;
  body.classList.add('sdg-anim');
  const targets = [];
  // Modules already on screen at start-up stay visible (no re-hiding of painted content,
  // which would delay LCP / Speed Index); only content below the fold reveals on scroll.
  const vh = window.innerHeight;
  document.querySelectorAll('#main-content .et_pb_section:not(.kbs-hero-section) .et_pb_column').forEach((col) => {
    Array.from(col.children).filter((m) => (m.classList.contains('et_pb_module') || m.classList.contains('et_pb_button_module_wrapper')) && !m.classList.contains('kbs-map') && m.getBoundingClientRect().top > vh).forEach((m, i) => {
      m.classList.add('sdg-reveal');
      m.style.transitionDelay = `${Math.min(i, 4) * 70}ms`;
      targets.push(m);
    });
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('sdg-in');
      io.unobserve(e.target);
      setTimeout(() => { e.target.style.transitionDelay = ''; }, 1200);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  targets.forEach((t) => io.observe(t));
  // Toolbar "Reduce Motion" switched on later: show everything immediately.
  new MutationObserver(() => {
    if (body.classList.contains('pojo-a11y-reduced-motion')) targets.forEach((t) => t.classList.add('sdg-in'));
  }).observe(body, { attributes: true, attributeFilter: ['class'] });
}
