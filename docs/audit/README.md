# Phase A — WordPress baseline audit (frozen 2026-11-30)

Original: https://www.saluddentalgroupnm.com/ — WordPress 7.1.5, Divi 4.27.9 (child theme `saluddentalgroupnm`),
Divi Essential, Contact Form 7 6.2.6 + reCAPTCHA v3, Yoast SEO 28.9, One Click Accessibility (pojo-accessibility), jQuery 3.7.1.
Note: the brief says "Elementor"; the site is actually built with **Divi** (no Elementor detected).

## Tools and conditions

| Purpose | Tool / version | Conditions |
|---|---|---|
| URL discovery | Yoast sitemap index, WP REST API `/wp/v2/pages` `/posts` `/media`, `llms.txt`, internal-link crawl of all pages, manual probes | 2026-11-30 08:49–09:20 UTC, from cloud container |
| SEO export | `scripts/audit/extract_seo.py` (BeautifulSoup/html5lib) | raw server HTML |
| HTML validation | W3C Nu HTML Checker, `vnu-jar` 26.11.28 (local) | raw server HTML of every URL |
| Accessibility | axe-core 4.14.1 (tags wcag2a/aa, wcag21a/aa, wcag22aa, best-practice) via Playwright Chromium | 1366×900, after `load` + 1.5 s |
| Screenshots | Playwright Chromium, `scripts/audit/screens.cjs` | all URLs at 1440 & 390; key templates at 1920/1366/768/375; full page, DPR 1 |

## Coverage

* **59 live URLs** (58 in `page-sitemap.xml` + `/thank-you/` which is noindex). 0 blog posts, 0 categories with posts.
* `/dentist-in-albuquerque-nm/` (noindex test page) existed at 08:49 UTC but was **deleted at origin during the audit** (404 since ~09:00 UTC) — excluded.
* Discovery gaps (cannot be closed without access): Google Search Console indexed/landing pages, GA4 landing pages, backlink exports, server logs, the WordPress database / Yoast redirect manager. Recorded in `docs/BLOCKERS.md`. Completeness is therefore *evidence-based on public sources only*.
* `/old-site/` is a **separate legacy WordPress install** (noindex/nofollow, robots-disallowed). Not part of this migration — owner decision required.

## Files

| File | Content |
|---|---|
| `urls-original.txt` | the 59 baseline URLs |
| `url-inventory.csv` | per-URL source (sitemap / API / llms.txt), status, robots, canonical, title, H1 count, words, images, missing-alt, schema types |
| `seo-baseline.json` | per-URL title, description, canonical, robots, OG, headings, internal links, images+alt, JSON-LD, iframes, forms, main-content hash |
| `http-behavior-baseline.csv` | trailing-slash, historical redirects, 404s, query strings, feeds, apex/HTTP behaviour |
| `originals/` | robots.txt, llms.txt, sitemaps, feeds exactly as served (with headers) |
| `w3c/baseline-html.json` | per-page Nu checker errors/warnings |
| `a11y/baseline-axe.json` | per-page axe violations + structural facts (landmarks, headings, skip links, labels) |
| `key-templates.txt` | templates captured at all six viewports |

Screenshots (≈200 PNG, several hundred MB) are kept outside git; comparison metrics are committed under `docs/verification/`.

## Baseline results (existing defects — NOT caused by migration)

### W3C HTML (Nu checker): 0 of 59 pages pass — 21,459 errors
* 20,987 — Divi `<style>` blocks inside `<body>` ("Style rule … not allowed outside an @scope rule") and related CSS errors
* 114 — "A `style` element in `body` must be the first child of its parent"
* 54 / 26 / 24 / 24 — malformed module HTML: stray `</p>`, stray `</span>`, unclosed `<span>`, `</div>` with open elements
* 49 — duplicate IDs (`kbs-reviews-carousel` ×47 from nested Divi Essential wrappers, `kbs-services-carousel`, `ALR-Snap-On-Smile`)
* 36 — `div` inside `span`; 25 — `<a>` without `href`; 24 — empty `target=""`; 8 — iframe `width="100%"`; 6 — `href` on `span`
* 80 heading-level skips (reported by vnu as errors)

### Accessibility (axe-core): every page has violations
| Rule | Impact | Pages | Nodes |
|---|---|---|---|
| region (content outside landmarks) | moderate | 59 | 1612 |
| color-contrast | serious | 59 | 534 |
| heading-order | moderate | 50 | 78 |
| landmark-one-main (no `<main>`) | moderate | 59 | 59 |
| landmark-unique | moderate | 59 | 59 |
| meta-viewport-large (`maximum-scale=2.0`) | minor | 59 | 59 |
| tabindex (skip link `tabindex="1"`) | serious | 59 | 59 |
| frame-title (map iframes) | serious | 5 | 5 |
| label-content-name-mismatch | serious | 1 | 6 |
| label (form field without label) | critical | 1 | 1 |

Existing accessibility features to preserve: `lang="en-US"`, "Skip to content" link to `#main-content`, One Click Accessibility toolbar
(resize text, grayscale, high/negative contrast, light background, underline links, readable font, reset), focusable outline
option (`pojo-a11y-focusable`), labelled form fields, `prefers-reduced-motion` CSS rules, `aria-label="Accessibility Toolbar"`.

### SEO observations (handed to SEO team, not changed by developers)
* Every page: title, meta description, self-canonical, `index, follow` (except `/thank-you/`: `noindex, nofollow`, no canonical).
* Schema: Yoast graph (WebPage, WebSite+SearchAction, Organization, BreadcrumbList, ImageObject) + custom `MedicalOrganization` on all pages; `FAQPage` on home.
* Two `Organization`-type nodes share `@id …/#organization` (Yoast `Organization` and custom `MedicalOrganization`) — conflicting duplicate entity.
* `/services/clear-braces/` has 2 H1s; location Albuquerque page has 3 H1s.
* `llms.txt` lists Divi library taxonomy URLs that 301 to the homepage.
* `<a target="">` and `href="#"` "Services"/"Additional Services"/"Locations" parent menu items (no destination).
