// Google Tag Manager (GTM-NVLNWGR) and GA4 (G-Z1XN6VWXBM) exactly as installed on the
// original site, with one safety gate: the tags only load on the production host, so
// Vercel preview/review deployments never send analytics or advertising events.
import { GTM_ID, GA4_ID, PROD_HOST } from '../lib/site';

const gate = `location.hostname===${JSON.stringify(PROD_HOST)}`;

function Head() {
  const gtm = `if(${gate}){(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer',${JSON.stringify(GTM_ID)});}`;
  return <script dangerouslySetInnerHTML={{ __html: gtm }} />;
}

function Body() {
  const ga = `if(${gate}){var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id=${GA4_ID}';document.head.appendChild(g);
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA4_ID}');}`;
  const isProdBuild = process.env.VERCEL_ENV === 'production';
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: ga }} />
      {isProdBuild ? (
        <noscript>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }}></iframe>
        </noscript>
      ) : null}
    </>
  );
}

const Tracking = { Head, Body };
export default Tracking;
