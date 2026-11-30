// Divi Essential modules used on the site, re-initialised without jQuery:
//  - Testimonial slider and Coverflow slider (same Swiper 5.4.5 build and the same
//    options the plugin derives from the module's data-* attributes)
//  - Masonry logo grid (Isotope "masonry" + horizontalOrder + percentPosition)

const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const SWIPER_SRC = '/assets/vendor/swiper/swiper-5.4.5.min.js';

let swiperPromise;
function loadSwiper() {
  if (window.Swiper) return Promise.resolve(window.Swiper);
  if (!swiperPromise) {
    swiperPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SWIPER_SRC;
      s.async = true;
      s.onload = () => resolve(window.Swiper);
      s.onerror = reject;
      document.body.appendChild(s);
    });
  }
  return swiperPromise;
}

// jQuery .data() converts numeric strings to numbers; the plugin compares with === 1.
function data(el) {
  const out = {};
  for (const [k, v] of Object.entries(el.dataset)) out[k] = /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v;
  return out;
}
const sibling = (el, cls) => Array.from(el.parentNode.children).find((c) => c !== el && c.classList.contains(cls));

function breakpoints(bp, parse) {
  return {
    1024: { slidesPerView: bp && parse(bp[0]) },
    768: { slidesPerView: bp && parse(bp[1]) },
    479: { slidesPerView: bp && parse(bp[2]) },
    200: { slidesPerView: bp && parse(bp[2]) },
  };
}

function initTestimonials(Swiper) {
  $$('.dnxte_testimonial_child').forEach((c) => c.classList.add('swiper-slide'));
  $$('.dnxte_testimonial_child .et_pb_module_inner').forEach((c) => c.classList.add('dnxte-tstimonial-item'));
  $$('.dnxte-tstimonial-wrap').forEach((el) => {
    const d = data(el);
    const bp = d.breakpoints && String(d.breakpoints).split('|');
    const sw = new Swiper(el, {
      autoplay: { enabled: d.autoplay === 1, delay: d.delay ? parseInt(d.delay, 10) : 0, disableOnInteraction: false },
      slidesPerView: bp && parseFloat(bp[0]),
      centeredSlides: d.center === 'on',
      spaceBetween: parseInt(d.spacing, 10),
      direction: d.direction,
      speed: d.speed ? parseInt(d.speed, 10) : 400,
      grabCursor: d.grab === 'on',
      loop: d.loop === 'on',
      breakpoints: breakpoints(bp, parseFloat),
      pagination: { el: '.swiper-pagination', dynamicBullets: d.paginationBullets === 'on', clickable: true, type: d.paginationType },
      navigation: { nextEl: sibling(el, 'swiper-button-next'), prevEl: sibling(el, 'swiper-button-prev') },
      keyboard: { enabled: d.keyboard === 'on', onlyInViewport: false },
      mousewheel: { enabled: d.mousewheel === 'on', invert: true },
      observer: true,
      observeParents: true,
      observeSlideChildren: true,
    });
    if (d.autoplay === 1 && d.pauseonhover === 1) {
      el.addEventListener('mouseenter', () => sw.autoplay.stop());
      el.addEventListener('mouseleave', () => sw.autoplay.start());
    }
  });
}

function initCoverflow(Swiper) {
  $$('.dnxte_coverflowslider_child').forEach((c) => {
    const pos = c.querySelector('.dnxte-coverflow-image-container')?.dataset.imagePosition;
    c.classList.add('swiper-slide');
    const inner = Array.from(c.children).find((n) => n.classList.contains('et_pb_module_inner'));
    if (inner) {
      inner.classList.add('dnxte-coverflowslider-item');
      if (pos) inner.classList.add(`dnxte-coverflow-carousel-${pos}`);
    }
  });
  $$('.dnxte-coverflowslider-active').forEach((el) => {
    const d = data(el);
    const bp = d.breakpoints && String(d.breakpoints).split('|');
    const btnContainer = sibling(el, 'swiper-button-container');
    const sw = new Swiper(el, {
      direction: d.direction,
      autoHeight: d.autoheight === 'on',
      speed: d.speed ? parseInt(d.speed, 10) : 400,
      spaceBetween: parseInt(d.spacing, 10),
      grabCursor: d.grab === 'on',
      preventClicksPropagation: true,
      centeredSlides: d.center === 1,
      autoplay: { enabled: d.autoplay === 1, delay: d.delay ? parseInt(d.delay, 10) : 0, disableOnInteraction: false },
      effect: 'coverflow',
      coverflowEffect: { slideShadows: d.covershadow === 'on', rotate: +d.coverrotate, stretch: +d.coverstretch, depth: +d.coverdepth },
      slidesPerView: bp && parseInt(bp[0], 10),
      loop: d.loop === 'on',
      breakpoints: breakpoints(bp, (v) => parseInt(v, 10)),
      pagination: { el: '.swiper-pagination', dynamicBullets: d.paginationBullets === 'on', clickable: true, type: d.paginationType },
      keyboard: { enabled: d.keyboardenable === 'on', onlyInViewport: false },
      mousewheel: { enabled: d.mouse === 'on', invert: true },
      navigation: {
        nextEl: sibling(el, 'swiper-button-next') || btnContainer?.querySelector(':scope > .swiper-button-next'),
        prevEl: sibling(el, 'swiper-button-prev') || btnContainer?.querySelector(':scope > .swiper-button-prev'),
      },
      observer: true,
      observeParents: true,
      observeSlideChildren: true,
    });
    if (d.autoplay === 1 && d.pauseonhover === 1) {
      el.addEventListener('mouseenter', () => sw.autoplay.stop());
      el.addEventListener('mouseleave', () => sw.autoplay.start());
    }
  });
}

export function initSliders() {
  const hasT = document.querySelector('.dnxte-tstimonial-wrap');
  const hasC = document.querySelector('.dnxte-coverflowslider-active');
  if (!hasT && !hasC) return Promise.resolve();
  return loadSwiper().then((Swiper) => {
    if (hasC) initCoverflow(Swiper);
    if (hasT) initTestimonials(Swiper);
  });
}

// ---- Masonry grid -------------------------------------------------------
function gridSettings(grid) {
  const w = window.innerWidth;
  const g = grid.dataset.gutterMap.split('|');
  const c = grid.dataset.columnMap.split('|');
  const i = w <= 767 ? 2 : w <= 980 ? 1 : 0;
  grid.setAttribute('data-gutter', g[i]);
  grid.setAttribute('data-columns', c[i]);
}

function layoutMasonry(grid, gutter) {
  const items = $$(':scope > .dnxte-msnary-item', grid);
  const sizer = grid.querySelector('.grid-sizer');
  // Masonry measures fractional widths and tolerates a sub-pixel remainder.
  const cs = getComputedStyle(grid);
  const width = grid.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
    - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
  const colW = (sizer ? sizer.getBoundingClientRect().width : width) + gutter;
  const c = (width + gutter) / colW;
  const excess = colW - ((width + gutter) % colW);
  const cols = Math.max(1, Math[excess && excess < 1 ? 'round' : 'floor'](c));
  const heights = new Array(cols).fill(0);
  items.forEach((it, idx) => {
    const col = idx % cols; // horizontalOrder
    const top = heights[col];
    it.style.position = 'absolute';
    it.style.left = `${Math.round(((col * colW) / width) * 100000) / 1000}%`;
    it.style.top = `${top}px`;
    heights[col] = top + it.offsetHeight + parseFloat(getComputedStyle(it).marginBottom || 0);
  });
  grid.style.position = 'relative';
  grid.style.height = `${Math.max(...heights)}px`;
}

export function initMasonry() {
  const grids = $$('.dnxte-msnary-grid');
  if (!grids.length) return;
  grids.forEach((grid) => {
    gridSettings(grid);
    const gutter = parseInt(grid.dataset.gutter, 10) || 0; // fixed at init, as Isotope does
    const run = () => layoutMasonry(grid, gutter);
    run();
    $$('img', grid).forEach((img) => { if (!img.complete) img.addEventListener('load', run); });
    // Re-layout once everything has loaded and whenever the grid/column sizer changes
    // size (Isotope re-laid out on image progress); without this the first layout can use
    // a pre-CSS sizer width and leave the logos in one overflowing row until a scroll.
    window.addEventListener('load', run);
    requestAnimationFrame(() => requestAnimationFrame(run));
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => run());
      ro.observe(grid);
      const sizer = grid.querySelector('.grid-sizer');
      if (sizer) ro.observe(sizer);
    }
    window.addEventListener('resize', () => { gridSettings(grid); run(); });
    window.addEventListener('scroll', run, { passive: true });
  });
}
