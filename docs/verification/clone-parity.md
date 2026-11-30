# Phase B — clone parity checkpoint (2026-11-30)

Original: https://www.saluddentalgroupnm.com/ (snapshot re-synced ~10:15 UTC). Clone: local production build
(`next build && next start`) of this commit. Same tools and conditions as the baseline (`docs/audit/README.md`).

| Gate | Result | Evidence |
|---|---|---|
| URLs: every original URL returns 200 at the same path | **PASSED** 59/59 | `fetch_html.sh` status list; `docs/verification/seo-parity-clone.csv` |
| Trailing-slash 301, historical redirects (same status codes), genuine 404s, query strings, feeds, sitemaps, llms.txt, robots | **PASSED** (all rows of `docs/audit/http-behavior-baseline.csv` reproduced, except the two "intentionally removed" WordPress endpoints and `/old-site/`, see BLOCKERS B7) | manual curl run recorded below |
| SEO fields (title, description, canonical, robots, lang, OG, twitter, GSC verification, all headings, main-content text hash, internal links, image src + alt, JSON-LD, iframes, forms) | **PASSED** 59/59 identical | `seo-parity-clone.csv` (GTM `<noscript>` iframe is emitted only by production builds) |
| W3C HTML (Nu checker, vnu-jar 26.11.28) | **PASSED — 0 new errors** (baseline 21,459 → clone 228; 6 pages fully valid). Remaining 228 are pre-existing content defects | `w3c/clone-html.json`, `w3c/clone-vs-baseline.csv` |
| Accessibility (axe-core 4.14.1) | **PASSED — 0 new/increased violations, 0 lost features** (2,472 → 2,472 violation nodes, all pre-existing) | `a11y/clone-axe.json`, `a11y/clone-vs-baseline.csv` |
| Visual (full page, 1440 & 390 for all 59 URLs; 1920/1366/768/375 for 7 key templates; 146 screenshots) | **134 pixel-identical, 5 near (<0.5 %), 7 minor differences** — see below | `visual-clone.csv` |
| Functional (menus, sticky header, row classes, accordions, sliders, masonry, maps, popup, toolbar, scroll-top, form consent/validation/mask/date/time, mobile menu, no JS errors) | **PASSED** original 20/20, clone 20/20 + sandbox submission → `/thank-you/` | `functional/original.json`, `functional/clone.json` |
| Search (`/?s=`) ordering vs live WordPress | 2 of 4 queries identical; 2 differ by pages whose *unrendered* WordPress `post_content` (module settings) contains the term | `scripts/test/search-parity.mjs` |

## Remaining visual differences (classified)

| Screenshot(s) | Cause | Classification |
|---|---|---|
| `index@1920/1366/375/390` | Off-screen side slides of the services carousel: WordPress leaves their lazy-loaded images blank; the clone shows them. Swiper geometry and the active slide are identical. 1–3 px slider height rounding below. | Implementation difference, no content/layout change |
| `location__albuquerque-nm@1366/375/390` | 1–3 px masonry/slider height rounding below the fold | Sub-pixel layout difference |
| near (<0.5 %) | anti-aliasing / Google Maps tile timing (map iframes are third-party and change between loads) | Third-party dynamic content |

## Implementation differences (necessary, no visible change)

1. Page CSS is served as one local file per page (all original stylesheets concatenated in the original cascade
   order); Google Fonts (Poppins) and Divi icon fonts are self-hosted from `/assets/`.
2. Same-site URLs in `href`/`src`/`srcset` are host-relative (`/about-us/` instead of
   `https://www.saluddentalgroupnm.com/about-us/`) so the review site stays on its own host. They resolve to the
   identical production URLs; canonicals, Open Graph and JSON-LD keep absolute production URLs.
3. Original HTML is re-serialised by an HTML5-conformant parser (html5lib), so malformed markup
   (stray/unclosed tags) is normalised exactly as browsers already did; this removed 21,231 baseline validator errors
   without changing the rendered DOM.
4. jQuery, Divi, Divi Essential, Contact Form 7 and One Click Accessibility scripts are replaced by native JavaScript
   (`src/scripts/`). Swiper 5.4.5 (same MIT build as WordPress) is kept for the two carousels.
5. The sticky-header placeholder is an empty spacer of identical height instead of a hidden full clone of the header
   (avoids duplicated links and IDs; no visual change).
6. Mobile menus (`#mobile_menu1-3`), row-structure classes and z-index are created at runtime exactly as Divi does.
7. The accessibility toolbar toggle uses `href="#"` instead of `javascript:void(0);` (React blocks `javascript:` URLs).
8. Server-side browser/OS body classes (`linux`, `osx`, `windows`) are not emitted; no stylesheet uses them.
9. `<meta http-equiv="X-UA-Compatible">`, WordPress `generator`, `pingback`, RSS/oEmbed/REST `<link>` tags, the
   jQuery shim and Divi/CF7 configuration globals are not emitted (WordPress runtime leftovers).
10. Search results (`/?s=`) are built by `src/lib/search.js` with the original result markup.

## Preview safety measures applied before parity (security/privacy safeguards)

* `X-Robots-Tag: noindex, nofollow, noarchive` and `robots.txt` `Disallow: /` on every host except `www.saluddentalgroupnm.com`.
* GTM/GA4 only load on `www.saluddentalgroupnm.com` (no analytics events from review deployments).
* Forms run in sandbox mode on non-production deployments (no delivery, nothing stored, no personal data logged).
* reCAPTCHA loads only on the production host (its site key is registered for that domain).
