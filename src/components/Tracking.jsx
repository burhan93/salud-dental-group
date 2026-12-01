// Google Consent Mode v2 defaults (all denied) are set before any tag can load.
// Google Tag Manager (GTM-NVLNWGR) and GA4 (G-Z1XN6VWXBM) — the tags the original site
// used — are loaded by src/scripts/consent.js ONLY after the visitor chooses Allow, and
// only on the production host. Deny / Global Privacy Control => no analytics or
// advertising requests. The GTM <noscript> iframe is not emitted because consent
// cannot be collected without JavaScript.
function Head() {
  const defaults = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
gtag('set','ads_data_redaction',true);
try{if(localStorage.getItem('sdg-consent-v1')||navigator.globalPrivacyControl===true){document.documentElement.classList.add('sdg-consent-set');}}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: defaults }} />;
}

function Body() {
  return null;
}

const Tracking = { Head, Body };
export default Tracking;
