// Required privacy/terms consent shown on every appointment form (owner request).
// Same markup as CONSENT_HTML in src/lib/enhancements.js (used for page-content forms).
export default function PrivacyConsent() {
  return (
    <p className="sdg-consent-field">
      <span className="wpcf7-form-control-wrap" data-name="privacy_consent">
        <span className="wpcf7-form-control wpcf7-acceptance sdg-required-consent">
          <span className="wpcf7-list-item">
            <label>
              <input type="checkbox" name="privacy_consent" value="1" aria-required="true" />
              <span className="wpcf7-list-item-label">
                I agree to the <a href="/privacy-policy/">Privacy Policy</a> and <a href="/terms-of-use/">Terms of Use</a>. I understand this form is for appointment requests only, not for emergencies or detailed health information. <span className="red">*</span>
              </span>
            </label>
          </span>
        </span>
      </span>
    </p>
  );
}
