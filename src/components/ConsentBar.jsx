// Small, non-blocking cookie bar (Allow | Deny | Preferences). Painted with the first
// render (no layout shift, no late paint); an inline <head> check hides it before paint
// when a choice is already stored or Global Privacy Control is on. Reopened by any
// "Privacy settings" link.
export default function ConsentBar() {
  return (
    <div id="sdg-consent" className="sdg-consent" role="region" aria-label="Cookie choices">
      <p className="sdg-consent-text">
        We use optional cookies for analytics only if you allow them. See our <a href="/privacy-policy/">Privacy Policy</a>.
      </p>
      <div className="sdg-consent-actions">
        <button type="button" className="sdg-consent-btn sdg-consent-primary" data-consent="allow">Allow</button>
        <button type="button" className="sdg-consent-btn" data-consent="deny">Deny</button>
        <button type="button" className="sdg-consent-btn sdg-consent-link" data-consent="prefs" aria-expanded="false" aria-controls="sdg-consent-prefs">Preferences</button>
      </div>
      <div id="sdg-consent-prefs" className="sdg-consent-prefs" hidden>
        <p className="sdg-consent-row"><input type="checkbox" checked disabled id="sdg-consent-necessary" /> <label htmlFor="sdg-consent-necessary">Necessary (always on: site security, forms, your privacy choice)</label></p>
        <p className="sdg-consent-row"><input type="checkbox" id="sdg-consent-analytics" /> <label htmlFor="sdg-consent-analytics">Analytics (Google Analytics via Google Tag Manager)</label></p>
        <p className="sdg-consent-row"><input type="checkbox" id="sdg-consent-advertising" /> <label htmlFor="sdg-consent-advertising">Advertising measurement</label></p>
        <button type="button" className="sdg-consent-btn sdg-consent-primary" data-consent="save">Save choices</button>
      </div>
    </div>
  );
}
