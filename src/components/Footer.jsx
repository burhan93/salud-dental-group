import FooterMarkup from './generated/FooterMarkup';
import AppointmentFormMarkup from './generated/AppointmentFormMarkup';
import Menu from './Menu';
import FooterCompliance from './FooterCompliance';
import PrivacyConsent from './PrivacyConsent';

const FIELD_IDS = ['name', 'emailadd', 'phonenumber', 'aptdate', 'apttime', 'location', 'reason', 'hearabout', 'comments'];

// The footer carries the site-wide "Request An Appointment" popup form (CF7 #3206).
// When the page body already contains a CF7 form, WordPress numbered the footer
// instance "o2" and omitted the field ids already used by the first form; that
// output is reproduced exactly.
export default function Footer({ path, pageId, contentHtml = '' }) {
  const contentHasForm = /class="wpcf7[ "]/.test(contentHtml);
  const omitIds = contentHasForm ? FIELD_IDS.filter((id) => contentHtml.includes(`id="${id}"`)) : [];
  return (
    <FooterMarkup
      slots={{
        menu_footer_menu: <Menu id="menu-footer-menu" currentPath={path} currentPageId={pageId} />,
        menu_footer_menu_services: <Menu id="menu-footer-menu-services" currentPath={path} currentPageId={pageId} />,
        compliance: <FooterCompliance />,
        appointmentForm: <AppointmentFormMarkup instance={contentHasForm ? 2 : 1} path={path} omitIds={omitIds} consent={<PrivacyConsent />} />,
      }}
    />
  );
}
