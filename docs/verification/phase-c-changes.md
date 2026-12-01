# Phase C change log (after verified clone parity, commit d91f8e8)

Every change: URL scope, old → new, reason, risk, approval. Visible changes are limited to the items the brief
authorises (policies, footer compliance block, cookie bar, accessibility-toolbar tools, focus indicators).

| # | Scope | Old | New | Reason | Visible? | Risk | Approval |
|---|---|---|---|---|---|---|---|
| C1 | all pages | `<div id="main-content">` | `<main id="main-content">` (same id/children) | WCAG 1.3.1, axe landmark-one-main / region | No | Low | Developer (a11y) |
| C2 | all pages | 3 unlabeled `<nav class="et-menu-nav">` | `aria-label` "Main menu" / "About Salud Dental menu" / "Dental services menu" | axe landmark-unique | No | Low | Developer |
| C3 | all pages | Skip link `tabindex="1"`; Divi smooth-scroll kept focus on the link | no positive tabindex; focus moves to `<main>` | WCAG 2.4.3, axe tabindex | No | Low | Developer |
| C4 | all pages | viewport `maximum-scale=2.0, user-scalable=1` | `width=device-width, initial-scale=1` | WCAG 1.4.4 (zoom) | No | Low | Developer |
| C5 | toggles/accordions (51 pages) | clickable `<h5>`/`<h3>` only | `<button aria-expanded aria-controls>` inside the heading (inherits styles) | WCAG 2.1.1, 4.1.2 | Focus ring only | Low | Developer |
| C6 | desktop menus | hover-only dropdowns | open on keyboard focus, Escape closes innermost, `aria-haspopup/expanded` | WCAG 2.1.1 (brief: "opens on focus, Esc closes") | Focus ring only | Low | Developer |
| C7 | mobile menu | `<span>` hamburger / sub-menu toggles | `role=button`, `tabindex=0`, labels, `aria-expanded`, Enter/Space | WCAG 2.1.1, 4.1.2 | No | Low | Developer |
| C8 | appointment popup | plain div | `role=dialog aria-modal aria-labelledby`, focus moves in and returns, Escape closes, close control labelled | WCAG 2.4.3, 4.1.2 | No | Low | Developer |
| C9 | carousels | bullets named "Go to slide N" but showing service names | accessible name = visible label | axe label-content-name-mismatch (2.5.3) | No | Low | Developer |
| C10 | 5 pages with Google Maps | `<iframe width="100%">`, no title | `style="width:100%"`, `title="Google Map: Salud Dental Group <city> office"` | W3C + WCAG 4.1.2 | No | Low | Developer |
| C11 | content | `target=""`, `<a target>` without href, `<span href>` around block content, `<span>` overlay containing `<div>`, duplicate IDs from nested Divi Essential wrappers | removed / same class on valid element / duplicates removed (first kept) | W3C errors | No (CSS-neutral, verified) | Low | Developer |
| C12 | 404 & search sidebar | search input label hidden by theme | `aria-label="Search"` | axe label (critical) | No | Low | Developer |
| C13 | /location/albuquerque-nm/ | 2 informative images with `alt=""` | alt added (see docs/alt-text-added.md) | WCAG 1.1.1 | No | Low | Developer |
| C14 | all pages | One Click Accessibility toolbar (8 tools) | + "Reduce Motion", "Text Spacing" (same markup/style) + `prefers-reduced-motion` CSS | Brief §13 | Toolbar panel only | Low | Authorised |
| C15 | all pages | GTM + GA4 loaded unconditionally | Consent Mode v2 defaults denied; cookie bar Allow/Deny/Preferences; tags only after Allow and only on production host; GPC = Deny; GTM `<noscript>` iframe removed | Brief §12, privacy | Cookie bar | Medium (analytics volume drops to consenting users) | Authorised; wording pending (D3) |
| C16 | all pages | footer "© 2026. Salud Dental Group. All Rights Reserved. \| Powered By K Business Solutions Inc." | dental disclaimer, qualified copyright, "SEO & AI Powered by K Business Solutions Inc." (new tab, noopener noreferrer), 7 policy links + "Privacy settings" | Brief §15 | Yes (footer bottom) | Low | Authorised; text pending (P8) |
| C17 | new URLs | — | /hipaa-notice-of-privacy-practices/, /accessibility-policy/, /notice-of-non-discrimination/, /medical-disclaimer/, /terms-of-use/, /sitemap/ (Privacy Policy page template; `noindex, follow` until approved) | Brief §14 | New pages | Low | Pending (P1–P7) |
| C18 | /privacy-policy/ | 2021 text | same text + "Additional Privacy Information" section before "How to reach us" | Brief §14 | Yes | Low | Pending (P6) |
| C19 | unknown URLs | Next.js default 404 page (Phase B gap) | original WordPress "No Results Found" template, HTTP 404 | Parity | Matches original | Low | Developer |
| C20 | headers | — | `Content-Security-Policy`, HSTS, nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy | Brief §18 | No | Low | Developer |
| C21 | dependencies | postcss (bundled in Next 15) with known advisories | npm `overrides` → postcss 8.5.34; `npm audit`: 0 vulnerabilities | Brief §18 | No | Low | Developer |
| C22 | blog | — | reusable `BlogPost` template with doctor profile + dental blog disclaimer (no posts exist yet) | Brief §16 | No (unused) | Low | Profile facts pending (A4) |

Not changed (owned by SEO team or requires approval): titles, meta descriptions, canonicals, robots of existing
pages, headings, schema, internal content links, existing alt text, brand colours (contrast D1).

## Owner-requested visual refresh (2026-11-30, after production push)

Requested explicitly by the owner, outside the original design freeze. Brand colours/fonts only.

| # | Scope | Change | Notes |
|---|---|---|---|
| V1 | header submenus (desktop) | Floating white card, green top accent, rounded corners, soft shadow, no dashed rules, sentence-case items, hover tint + slide, fade-in | `public/assets/css/enhancements.css` §1; keyboard behaviour unchanged |
| V2 | home page | Hero entrance animation; content modules fade/slide in on scroll (opacity/transform only) | `src/scripts/enhance.js`; off for `prefers-reduced-motion` and toolbar "Reduce Motion"; location maps excluded |
| V3 | footer (all pages) | Disclaimer/copyright/links in sentence case instead of uppercase | §3 |
| V4 | buttons (all pages) | Light sheen sweep + 2 px lift on hover/focus | Sheen applied only while hovered so resting contrast stays auditable |
| V5 | home page | Minimal hover feedback: blurb lift + icon zoom, image zoom, logo lift, testimonial lift, accordion title colour, animated link underline, carousel bullet lift | §5 |
| V6 | home + /special-offers/ | "$99 New Patient Special" and "$19.99 Emergency Exam Special" images replaced by text cards with the exact wording + "Request An Appointment" button | `src/lib/enhancements.js`; text styled as `<p>` so the heading outline is unchanged |
| V7 | all appointment forms | Modern field styling (rounded, soft fill, blue focus ring, error state), rounded popup | §7 |
| V8 | all appointment forms | New **required** consent: "I agree to the Privacy Policy and Terms of Use. I understand this form is for appointment requests only, not for emergencies or detailed health information." Validated in the browser (message + focus) and on the server (`/api/contact`). The SMS opt-in checkbox is now optional (its own text says consent is not a condition of purchase) | Wording pending client/legal approval (APPROVALS P10) |

Regression after these changes: functional 21/21, keyboard 10/10, consent 13/13, agentic 3/3, W3C 0 new errors
(80 remaining SEO-owned heading messages), axe 0 new violations / 0 lost features (2,472 → 605 nodes). SEO: titles,
descriptions, canonicals, robots, schema and headings unchanged; main-content text changes on 48 pages are the
added consent sentence (form pages) and the text specials.

| V9 | all appointment forms | SMS text-message consent checkbox made **required** (owner request): red asterisk, browser validation message "Please agree to receive text messages to continue.", server-side check | Legal flag: contradicts the checkbox's own "Consent is not a condition of purchase" wording; see APPROVALS P10 |
| V10 | footer | Disclaimer container widened to 1600px; "SEO & AI Powered by K Business Solutions Inc." shown as a prominent pill (larger, bold, brand colours) | owner request |
| V11 | header (desktop) | Services dropdown is now a mega menu: 4 grouped columns (General & Preventive, Cosmetic, Restorative, Additional Services) + Emergency Dentistry callout card; all links unchanged | owner request; nested lists inherit the panel's visibility so the closed panel never intercepts clicks |
| V12 | specials | Text cards now include the photos cropped from the original promo images (`/assets/img/specials/`), full-width 54px button aligned to the card | owner request |
| V13 | popup form | Popup z-index raised above the sticky header (was 9999 vs header 10010) | bug fix |
| V14 | all forms | SMS text-message consent checkbox and its text removed (supersedes V9); server no longer expects it | owner request; APPROVALS P10 |
| V15 | mobile/tablet menu | Services opens a white mega card: group headings with every service listed (no extra taps per group) + Emergency Dentistry callout; two columns from 600px | owner request; desktop links/menus unchanged |
| V16 | home + /location/albuquerque-nm/ (mobile) | Fix: insurance-logo masonry grid could start in one overflowing row (horizontal scroll) until the first scroll; layout now re-runs on load and on size changes | defect present since the clone (screenshot runs scroll first, so it was misclassified as 1–3 px rounding) |
| V17 | all pages (performance) | Mobile PageSpeed work: (1) per-page stylesheet now ships only the rules whose classes/ids appear in the site (`scripts/build/purge-css.mjs`, run as `prebuild`, output `public/assets/css/pp/`; home 56 KB → 30 KB gzipped, all pages ~45–50% smaller); accessibility-toolbar mode styles moved to `a11y-modes.css`, loaded only when a toolbar mode is used; (2) cookie bar painted with the first render (stored choice / GPC checked before paint) instead of appearing after JavaScript; (3) home reveal animation no longer re-hides content that is already on screen; hero entrance animation desktop-only | No visual change (screenshots of all pages at 1440/390 compared before/after); originals kept in `public/assets/css/p/` as purge source |
