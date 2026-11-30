// Next.js configuration for the Salud Dental Group migration.
// URL behaviour mirrors the WordPress baseline in docs/audit/http-behavior-baseline.csv.

const PROD_HOST = 'www.saluddentalgroupnm.com';

// Content Security Policy: only the third parties the original site uses (Google Tag
// Manager / Analytics, reCAPTCHA, Google Maps embeds). 'unsafe-inline' is required for
// Next.js' inline bootstrap scripts on statically generated pages (no per-request nonce).
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://www.google.com https://www.gstatic.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com https://*.google.com https://*.gstatic.com https://*.googleapis.com",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.google.com",
  "frame-src https://www.google.com https://www.googletagmanager.com https://maps.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // WordPress permalinks end with "/". Slash-less URLs are redirected to the slash URL:
  // vercel.json answers first with 301 (the WordPress status) at Vercel's edge router;
  // Next's built-in trailing-slash redirect (308, also permanent) is the fallback.
  // No middleware is used (all URL handling is static routing).
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: { unoptimized: true },
  experimental: { globalNotFound: true }, // WordPress-styled 404 for unmatched URLs
  async redirects() {
    // Historical redirects that exist on the WordPress site (preserved, same status codes).
    const r = (source, destination, statusCode = 301) => ({ source, destination, statusCode });
    return [
      r('/about/', '/about-us/'),
      r('/about', '/about-us/'),
      r('/patient_info_form/', '/wp-content/uploads/patient_info_form.pdf'),
      r('/patient_info_form', '/wp-content/uploads/patient_info_form.pdf'),
      r('/services/night-guards/', '/services/custom-night-guards/'),
      r('/services/night-guards', '/services/custom-night-guards/'),
      r('/index.php', '/'),
      r('/sitemap.xml', '/sitemap_index.xml'),
      r('/wp-sitemap.xml', '/sitemap_index.xml'),
      r('/layout_type/:slug/', '/'),
      r('/layout_type/:slug', '/'),
      r('/module_width/:slug/', '/'),
      r('/module_width/:slug', '/'),
      r('/scope/:slug/', '/'),
      r('/scope/:slug', '/'),
      r('/favicon.ico', '/wp-content/uploads/favicon.webp', 302),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // /search-results/ is internal only (did not exist on WordPress) -> genuine 404.
        { source: '/search-results/:path*', destination: '/__not-found__/' },
        // WordPress search: /?s=term (&paged=N), /page/N/?s=term, /search/term/.
        // The term and page are passed as route segments so the search layout can
        // build <head> and <body> without middleware.
        { source: '/', has: [{ type: 'query', key: 's', value: '(?<term>.+)' }, { type: 'query', key: 'paged', value: '(?<paged>\\d+)' }], destination: '/search-results/:paged/:term/' },
        { source: '/', has: [{ type: 'query', key: 's', value: '(?<term>.+)' }], destination: '/search-results/1/:term/' },
        { source: '/', has: [{ type: 'query', key: 's' }], destination: '/search-results/1/' },
        { source: '/page/:n(\\d+)/', has: [{ type: 'query', key: 's', value: '(?<term>.+)' }], destination: '/search-results/:n/:term/' },
        { source: '/page/:n(\\d+)/', has: [{ type: 'query', key: 's' }], destination: '/search-results/:n/' },
        { source: '/search/:term/', destination: '/search-results/1/:term/' },
        // WordPress serves the front page for /page/N/ and the blog page for /blog/page/N/.
        { source: '/page/:n(\\d+)/', destination: '/' },
        { source: '/blog/page/:n(\\d+)/', destination: '/blog/' },
        // WordPress RSS feeds (served from content/feeds via app/api/feed)
        { source: '/feed/', destination: '/api/feed/main/' },
        { source: '/comments/feed/', destination: '/api/feed/comments/' },
        { source: '/tag/services/feed/', destination: '/api/feed/tag-services/' },
        { source: '/author/slddpnm/feed/', destination: '/api/feed/author-slddpnm/' },
        { source: '/category/blog/feed/', destination: '/api/feed/category-blog/' },
      ],
    };
  },
  async headers() {
    const security = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
      { key: 'Content-Security-Policy', value: CSP },
    ];
    return [
      { source: '/:path*', headers: security },
      // Preview safety: every host other than the production www host is non-indexable.
      // This is environment/host specific and can never reach the production host.
      {
        source: '/:path*',
        missing: [{ type: 'host', value: PROD_HOST }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/wp-content/uploads/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
    ];
  },
};

export default nextConfig;
