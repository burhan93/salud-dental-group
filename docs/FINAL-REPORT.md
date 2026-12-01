# Final report — saluddentalgroupnm.com → Next.js (review build)

Date: 2026-11-30. Branch `claude/fervent-franklin-izy681`. Verified clone commit: `d91f8e8` (local tag
`clone-parity-v1`; tags cannot be pushed through this environment's git proxy). Review deployment: Vercel preview of
this branch, `https://salud-dental-group-git-claude-fervent-franklin-izy681-bi-f023.vercel.app/`
(protected by Vercel Authentication). Production DNS, the WordPress site and `main` are untouched.

**Release status: REVIEW BUILD DEPLOYED — NOT APPROVED FOR CUTOVER.** Open gates: WCAG colour contrast (brand
colours, needs approval D1), SEO-team items (headings, 35 missing meta descriptions, schema), legal/client approvals
(`docs/APPROVALS.md`), production form destination, and verification on the deployed URL (blocked by Vercel
Authentication from this environment).

Test conditions: local production build (`next build && next start`) in the cloud container, Playwright Chromium
1366×900 unless stated; original measured live on the same day. Tools and versions: `docs/audit/README.md`.

| # | Item | Result | Status |
|---|---|---|---|
| 1 | Total original URLs discovered | 59 live HTML URLs (58 sitemap + `/thank-you/`) + 30 non-page behaviours (redirects, feeds, archives, search, 404s) in `docs/audit/http-behavior-baseline.csv`. Discovery limited to public sources (no GSC/analytics/logs) | PASSED (with documented coverage gap B5) |
| 2 | Total URLs migrated | 59/59 pages + `/tag/services/`, `/author/slddpnm/`, `/category/blog/`, search (`/?s=term`, `/page/N/?s=term`, `/search/term/`; an *empty* `/?s=` shows the home page instead of WordPress's all-pages listing — unreachable from the site's search box, which is `required`), 5 RSS feeds, sitemaps, llms.txt, robots.txt; + 6 new policy/sitemap pages | PASSED |
| 3 | Number returning HTTP 200 | 65/65 page routes (59 original + 6 new); unknown URLs return genuine 404 with the WordPress template | PASSED |
| 4 | Existing redirects preserved | 301 to trailing slash (via `vercel.json` at Vercel's edge; local `next start` answers with Next's equivalent permanent 308 — confirm 301 on the deployed URL), `/about/`, `/patient_info_form/` (→PDF), `/services/night-guards/`, `/index.php`, `/sitemap.xml`, `/wp-sitemap.xml`, Divi taxonomy URLs (301), `/favicon.ico` (302) — same targets and status codes | PASSED (apex→www is a domain setting at cutover) |
| 5 | Unexpected new redirects | 0 | PASSED |
| 6 | Newly broken URLs | 0 among the 59 pages. Intentionally not served: `/wp-login.php`, `/wp-json/` (WordPress), `/old-site/` (separate legacy install, owner decision B7) | PASSED |
| 7 | SEO metadata comparison | Clone checkpoint: 59/59 pages identical in title, description, canonical, robots, OG, Twitter, GSC tag, all headings, main-content text hash, internal links, image src+alt, JSON-LD (`verification/seo-parity-clone.csv`). Final: titles/descriptions/canonicals/robots/schema/headings unchanged on all 59; only authorised differences: footer policy links (all pages), privacy-policy additions, 2 alt texts (`verification/seo-parity-final.csv`) | PASSED |
| 8 | Visual comparison | Clone: 134/146 screenshots pixel-identical, 5 near (<0.5 %), 7 minor (carousel off-screen lazy images, 1–3 px rounding) at 6 viewports. Final: every difference on 54 of 59 pages is confined to the authorised footer block; the rest are the clone-checkpoint items, privacy additions, and Google Maps tile timing (`verification/visual-final.csv`) | PASSED (documented differences) |
| 9 | Alt text added | 2 informative images (Albuquerque page), originals kept; suggestions for SEO team (`docs/alt-text-added.md`) | PASSED |
| 10 | Forms and integrations tested | Both CF7 forms reproduced (fields, required rules, SMS consent gating, validation messages, phone mask, date/time pickers, `/thank-you/` redirect); sandbox submission PASSED; Google Maps embeds PASSED; reCAPTCHA production-host only (UNTESTED on production); **real delivery UNTESTED — destination unknown (A5/B3)** | PARTIAL — delivery UNTESTED |
| 11 | Cookie consent results | 13/13: defaults denied (4 Consent Mode v2 signals), Deny = 0 analytics/ad requests, Allow = GTM+GA4 once (no duplicates), Preferences per category, withdrawal, footer "Privacy settings", GPC = Deny, preview hosts never load tags, form values never in tracking requests (`verification/functional/consent.json`) | PASSED |
| 12 | Accessibility results | axe-core: 0 new/increased violations and 0 lost features on all 59 pages; violation nodes 2,472 → 612. Fixed: landmarks, unique nav names, skip-link order/focus, zoom, frame titles, labels, bullet names, keyboard dropdowns/accordions/mobile menu, dialog. Keyboard/manual checks 10/10, 200 % reflow PASSED. **Remaining: colour contrast (brand green, ~577 nodes, approval D1) and heading order (78 nodes, SEO-owned)** — WCAG 2.2 AA therefore NOT met. Screen-reader testing with a real screen reader: UNTESTED | FAILED (contrast/headings pending) |
| 13 | Structured data results | All original JSON-LD reproduced byte-identical (Yoast graph, MedicalOrganization, FAQPage). No schema added by developers (SEO-team items H2/H3). Rich-results validation in Google tools: UNTESTED | PASSED (parity) / SEO items pending |
| 14 | Desktop Lighthouse (median of 3, local) | Perf 98–99, A11y 95–97, Best Practices 100, SEO 54–69 on review hosts because of the intentional preview `noindex`; SEO excluding `is-crawlable` 78–100 (remaining: 35 pre-existing missing meta descriptions, generic link text) (`verification/lighthouse/`) | PASSED perf / A11y & SEO targets not met (pre-existing items) |
| 15 | Mobile Lighthouse (local, 3 runs) | 2026-12-01 performance pass (phase-c-changes V17): per-page unused CSS removed (home render-blocking CSS 56 KB → 30 KB gzipped), Divi icon font as WOFF2 (92 KB → 29 KB), cookie bar painted at first render, start-up overflow of carousel/logo grid clipped (removed a mobile zoom-out shift). Local mobile: home 86–93 (CLS 0.017, was 0.11 with early bar), contact 84–96, services 82–88; Lantern runs remain bimodal locally. Original WordPress mobile (live): perf 42–65 | IMPROVED; 90+ reached on some runs, not consistently |
| 16 | Core Web Vitals | Lab: LCP 0.77–1.07 s desktop, 2.8–4.2 s mobile (simulated slow 4G); CLS ≤ 0.046; TBT ≤ 147 ms. Field data (CrUX/INP): UNTESTED | Lab PARTIAL / Field UNTESTED |
| 17 | AI agentic browsing | 3/3 on the review build (navigate to service by named menus, find address/phone in `<main>`, complete appointment form by labels); original WordPress 0/3 (`verification/functional/agentic-*.json`) | PASSED |
| 18 | W3C validation (every page) | HTML: 21,459 → 80 errors; 0 new errors; 14/66 routes fully valid; all 80 remaining are heading-level skips (SEO-owned). CSS: authored CSS 0 errors; original theme CSS keeps pre-existing errors (`verification/w3c.md`) | FAILED target of zero (80 SEO-owned heading messages) |
| 19 | Footer, policy and blog checks | State: **New Mexico**. Footer on every page: dental disclaimer, qualified copyright, "SEO & AI Powered by K Business Solutions Inc." (new tab, noopener noreferrer), links to actual policy URLs + Privacy settings. HIPAA NPP, Medical & Dental Disclaimer, Non-Discrimination (healthcare site), Accessibility statement, Terms, HTML sitemap, Privacy Policy additions — drafts, no lawsuit/"fully compliant" wording. Blog: no posts exist; reusable profile + disclaimer template built (doctor details NEEDS CONFIRMATION) | PASSED as drafts — approval pending |
| 20 | Items needing approval | `docs/APPROVALS.md` (P1–P9, A1–A11, D1–D3, H1–H8, R1–R4) | PENDING |
| 21 | Unresolved issues | Contrast (D1); SEO hand-off (headings, meta descriptions, schema); top-15 language taglines (A6); form destination (A5); GTM contents (A7); deployed-URL testing blocked by Vercel Authentication (B2); `/old-site/` (B7); live-site changes after snapshot need re-sync (R2); Lighthouse mobile < 90 on 4/5 pages | OPEN |

## Security
HTTPS/HSTS, CSP (only GTM/GA, reCAPTCHA, Google Maps), X-Content-Type-Options, Referrer-Policy, X-Frame-Options,
Permissions-Policy; server-side form validation, rate limit, no secrets in code (`.env.example` only); `npm audit` 0
vulnerabilities (PostCSS override); WordPress/jQuery/Divi runtime removed. No claim of HIPAA compliance is made on the
basis of HTTPS or hosting.

## Vercel usage and cost (projection)
Static (SSG) pages and assets served from the CDN; serverless only for `/api/contact`, search and robots.txt.
Repository/public assets ≈ 48 MB (per-page CSS ≈ 20 MB, media 17 MB). Expected traffic of a 3-office dental site fits
the Vercel Hobby/Pro included bandwidth and function limits; actual usage must be checked in Vercel → Usage after launch.

## Rollback
See README: WordPress stays the live origin until DNS is switched; keep WordPress hosting ≥ 90 days; Vercel instant
rollback via "Promote to Production" of a previous deployment.

## Phase E (after authorised cutover — not scheduled)
Verify production URLs, TLS, apex→www, forms (real delivery), consent + GA4 events, GSC sitemap submission and
coverage; compare search and conversion metrics at 7/14/30/60/90 days against the pre-launch baseline (which must
first be exported from GSC/GA4 — B5). No ranking or traffic outcome is guaranteed.
