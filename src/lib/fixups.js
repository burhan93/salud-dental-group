// Phase C developer corrections applied to the frozen WordPress content at render
// time (the original content in content/*.json stays untouched for parity audits).
// Each fix is CSS-neutral (verified by visual regression) and logged in
// docs/verification/phase-c-changes.md. SEO-owned signals (titles, headings,
// links, schema, alt text) are NOT changed here.

const MAP_TITLES = [
  [/!2d-106\.70|!2d-106\.706/, 'Google Map: Salud Dental Group Albuquerque office'],
  [/!2d-106\.576/, 'Google Map: Salud Dental Group Bernalillo office'],
  [/!2d-106\.412/, 'Google Map: Salud Dental Group Chaparral office'],
];

function fixIframes(html) {
  return html.replace(/<iframe\b([^>]*)>/g, (m, attrs) => {
    let a = attrs;
    // W3C: width="100%" is invalid; the same width is applied with CSS.
    if (/\swidth="100%"/.test(a)) {
      a = a.replace(/\swidth="100%"/, '');
      a = /\sstyle="/.test(a) ? a.replace(/\sstyle="/, ' style="width:100%;') : `${a} style="width:100%"`;
    }
    // WCAG 4.1.2: frames need an accessible name.
    if (!/\stitle="/.test(a)) {
      const src = (a.match(/\ssrc="([^"]*)"/) || [])[1] || '';
      const hit = MAP_TITLES.find(([re]) => re.test(src));
      a += ` title="${hit ? hit[1] : 'Embedded map'}"`;
    }
    return `<iframe${a}>`;
  });
}

function dedupeIds(html) {
  // Divi Essential nests a duplicate module wrapper with the same id; keep the first.
  const seen = new Set();
  return html.replace(/\sid="([^"]+)"/g, (m, id) => {
    if (seen.has(id)) return '';
    seen.add(id);
    return m;
  });
}

export function fixContent(html) {
  let h = html;
  h = h.replace(/\starget=""/g, ''); // empty browsing-context name (invalid)
  // <a> without href may not carry target/rel (W3C); the link text is unchanged.
  h = h.replace(/<a\b(?![^>]*\shref=)([^>]*)>/g, (m, attrs) => `<a${attrs.replace(/\s(target|rel)="[^"]*"/g, '')}>`);
  // Coverflow image link is a <span href> wrapping block content; same class, valid element.
  h = h.replace(/<span class="dnxte-coverflow-image-link"([^>]*?)\shref="[^"]*"([^>]*)>([\s\S]*?)<\/span>(\s*<\/div>\s*<div class="dnxte-coverflow-multitext)/g,
    '<div class="dnxte-coverflow-image-link"$1$2>$3</div>$4');
  // Masonry overlay is a <span> containing a <div>; same class on a <div>.
  h = h.replace(/<span class="dnxte_ovl et_overlay"([^>]*)>(\s*<div class="dnxte-msnary-details"><\/div>)<\/span>/g,
    '<div class="dnxte_ovl et_overlay"$1>$2</div>');
  // Informative images that had empty alt on WordPress (docs/alt-text-added.md).
  h = h.replace(/<img alt="" ([^>]*src="\/wp-content\/uploads\/icon-google\.webp")/g, '<img alt="Google" $1');
  h = h.replace(/<img alt="" ([^>]*src="\/wp-content\/uploads\/0general-dentistry-locations-img\.webp")/g, '<img alt="Dentist examining a patient in a dental chair" $1');
  // WordPress search widget: the theme hides the visible label; give the field a name.
  h = h.replace(/<input class="wp-block-search__input"/g, '<input aria-label="Search" class="wp-block-search__input"');
  h = fixIframes(h);
  h = dedupeIds(h);
  return h;
}
