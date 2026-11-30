// Footer compliance block (Phase C), in the existing footer copyright module and its
// text style. Order: 1 disclaimer, 2 qualified copyright, 3 credit, 4 policy links.
// New text is a draft pending client approval (docs/APPROVALS.md).
const LINKS = [
  ['/privacy-policy/', 'Privacy Policy'],
  ['/hipaa-notice-of-privacy-practices/', 'HIPAA Notice'],
  ['/medical-disclaimer/', 'Medical Disclaimer'],
  ['/accessibility-policy/', 'Accessibility'],
  ['/notice-of-non-discrimination/', 'Non-Discrimination'],
  ['/terms-of-use/', 'Terms of Use'],
  ['/sitemap/', 'Sitemap'],
];

export default function FooterCompliance() {
  const year = 2026;
  return (
    <div className="sdg-footer-compliance">
      <p>The information on this website is for general education and is not medical or dental advice. It does not replace an exam, diagnosis or treatment plan from a licensed dentist, and reading it does not create a dentist–patient relationship.</p>
      <p>Prices shown are self-pay starting prices. Your exact cost depends on what you need and is confirmed in a written estimate after an exam, before any treatment begins. Insurance coverage and benefits vary by plan and are checked before your visit.</p>
      <p>If you have a medical emergency — such as spreading facial swelling, trouble breathing or swallowing, or bleeding that won&apos;t stop — call 911 or go to the nearest emergency room.</p>
      <p>© {year} Salud Dental Group. All rights reserved where applicable. Third-party materials remain the property of their respective owners. Use of copyrighted materials is subject to applicable laws and licensing terms.</p>
      <p className="sdg-footer-credit">
        <span className="sdg-footer-credit-label">SEO &amp; AI Powered by</span>{' '}
        <a href="https://www.kbizzsolutions.com/" target="_blank" rel="noopener noreferrer">K Business Solutions Inc.</a>
      </p>
      <p className="sdg-footer-links">
        {LINKS.map(([href, label]) => (
          <span key={href}><a href={href}>{label}</a>{' | '}</span>
        ))}
        <a href="#privacy-settings">Privacy settings</a>
      </p>
    </div>
  );
}
