// Owner-requested content upgrades applied at render time (2026-11-30):
// - specials as real text (exact wording of the former promo images)
// - required privacy/terms consent on every appointment form
const SPECIALS = {
  'new-patient-special': {
    tag: 'New patients', price: '$99', title: ['New Patient', 'Special'],
    text: 'Includes an initial consultation with x-rays and full assessment.',
    img: '/assets/img/specials/new-patient-special-photo.webp', alt: 'Smiling woman with a healthy smile',
  },
  'emergency-special': {
    tag: 'Emergency', price: '$19.99', title: ['Emergency', 'Exam Special'],
    text: 'Limited exam &amp; x-rays. For non-insured patients only.',
    img: '/assets/img/specials/emergency-special-photo.webp', alt: 'Smiling man checking his teeth in a hand mirror',
  },
};

function specialCard(key) {
  const s = SPECIALS[key];
  return `<div class="sdg-special"><div class="sdg-special-body"><span class="sdg-special-tag">${s.tag}</span><span class="sdg-special-price">${s.price}</span><p class="sdg-special-title">${s.title[0]} <span>${s.title[1]}</span></p><p class="sdg-special-text">${s.text}</p><a class="sdg-special-btn kbs_tag_form" href="#">Request An Appointment</a></div><div class="sdg-special-media"><img src="${s.img}" alt="${s.alt}" width="334" height="304" loading="lazy" decoding="async"></div></div>`;
}

export const CONSENT_HTML = '<p class="sdg-consent-field"><span class="wpcf7-form-control-wrap" data-name="privacy_consent"><span class="wpcf7-form-control wpcf7-acceptance sdg-required-consent"><span class="wpcf7-list-item"><label><input type="checkbox" name="privacy_consent" value="1" aria-required="true" /><span class="wpcf7-list-item-label">I agree to the <a href="/privacy-policy/">Privacy Policy</a> and <a href="/terms-of-use/">Terms of Use</a>. I understand this form is for appointment requests only, not for emergencies or detailed health information. <span class="red">*</span></span></label></span></span></span></p>';

export function enhanceContent(html) {
  let h = html;
  h = h.replace(/<span class="et_pb_image_wrap"><img alt="[^"]*" class="wp-image-\d+"[^>]*src="\/wp-content\/uploads\/(new-patient-special|emergency-special)\.webp"[^>]*\/?><\/span>/g,
    (m, key) => specialCard(key));
  // Owner request: the SMS text-message consent checkbox and its text are removed from all forms
  h = h.replace(/<p>\s*<span class="wpcf7-form-control-wrap" data-name="consent">[\s\S]*?<\/span>\s*<\/p>/g, '');
  // Required privacy consent just above the submit button of every CF7 form
  h = h.replace(/<div class="kbs-submit-row">/g, `${CONSENT_HTML}<div class="kbs-submit-row">`);
  return h;
}
