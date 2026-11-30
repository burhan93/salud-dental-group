// HTML document shell shared by all routes: <head> metadata copied from the original
// page (title, description, canonical, robots, Open Graph, verification, icons,
// JSON-LD) and the Divi page structure (skip link, accessibility toolbar, header,
// main content area, footer).
import { cssHref } from '../lib/pages';
import Header from './Header';
import Footer from './Footer';
import JsonLd from './JsonLd';
import A11yToolbarMarkup, { SkipLinkMarkup } from './generated/A11yToolbarMarkup';
import SiteScripts from './SiteScripts';
import Tracking from './Tracking';
import ConsentBar from './ConsentBar';
import LCP from '../../content/lcp-preload.json';

// Phase C performance: preload the first section's background image (the LCP element
// on most pages) with Divi's breakpoints, so it is discovered before the CSS is parsed.
function HeroPreload({ path }) {
  const p = LCP[path];
  if (!p) return null;
  const q = [
    [p.desktop, '(min-width: 981px)'],
    [p.tablet, '(min-width: 768px) and (max-width: 980px)'],
    [p.phone, '(max-width: 767px)'],
  ].filter(([u]) => u);
  return q.map(([u, media]) => <link key={media} rel="preload" as="image" href={u} media={media} fetchPriority="high" />);
}

function MetaTags({ meta }) {
  return meta.map((m, i) => {
    const props = {};
    for (const [k, v] of Object.entries(m)) props[k === 'http-equiv' ? 'httpEquiv' : k] = v;
    return <meta key={i} {...props} />;
  });
}

export function Head({ page, path }) {
  const canonical = page.links.find((l) => l.rel === 'canonical');
  const icons = page.links.filter((l) => l.rel !== 'canonical');
  const metaBeforeLd = page.meta.filter((m) => !['google-site-verification', 'theme-color', 'msapplication-navbutton-color', 'apple-mobile-web-app-status-bar-style', 'msapplication-TileImage'].includes(m.name));
  const metaAfterLd = page.meta.filter((m) => !metaBeforeLd.includes(m));
  const [yoast, ...customLd] = page.jsonld;
  return (
    <head>
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.className = 'js';" }} />
      <title>{page.title}</title>
      <MetaTags meta={metaBeforeLd.filter((m) => m.name === 'robots' || m.name === 'description')} />
      {canonical ? <link rel="canonical" href={canonical.href} /> : null}
      <MetaTags meta={metaBeforeLd.filter((m) => m.name !== 'robots' && m.name !== 'description')} />
      {yoast ? <JsonLd json={yoast} className="yoast-schema-graph" /> : null}
      <MetaTags meta={metaAfterLd} />
      <HeroPreload path={path || page.path} />
      <link rel="stylesheet" href={cssHref(page.cssKey)} />
      <link rel="stylesheet" href="/assets/css/additions.css?v=2" />
      <link rel="stylesheet" href="/assets/css/enhancements.css?v=10" />
      <Tracking.Head />
      {customLd.map((j, i) => <JsonLd key={i} json={j} />)}
      {icons.map((l, i) => <link key={i} rel={l.rel} href={l.href.replace('https://www.saluddentalgroupnm.com/', '/')} sizes={l.sizes} />)}
    </head>
  );
}

export function Body({ page, path, children }) {
  return (
    <body className={page.bodyClass.replace(/\blinux\b ?/, '').trim()}>
      <SkipLinkMarkup />
      <A11yToolbarMarkup />
      <div id="page-container">
        <div className="et-boc" id="et-boc">
          <Header path={path} pageId={page.pageId} headerTb={page.headerTb} />
          <div id="et-main-area">
            {children}
            <Footer path={path} pageId={page.pageId} contentHtml={page.html || ''} />
          </div>
        </div>
      </div>
      <span className="et_pb_scroll_top et-pb-icon"></span>
      {(page.jsonldInMain || []).map((j, i) => <JsonLd key={i} json={j} />)}
      <Tracking.Body />
      <ConsentBar />
      <SiteScripts linkOptions={page.linkOptions || []} />
    </body>
  );
}
