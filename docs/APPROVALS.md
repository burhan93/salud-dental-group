# Approvals required before original-domain cutover

Review site: Vercel preview of branch `claude/fervent-franklin-izy681`
(`https://salud-dental-group-git-claude-fervent-franklin-izy681-bi-f023.vercel.app/`, protected by Vercel Authentication).
Nothing below is live on www.saluddentalgroupnm.com. DNS, the WordPress site and the `main` branch are untouched.

## Policies and legal text

Status for every item in this section:
**DEPLOY TO VERCEL REVIEW NOW — CLIENT APPROVAL AND LEGAL REVIEW PENDING BEFORE DOMAIN CUTOVER**

| # | Item | URL | Notes |
|---|---|---|---|
| P1 | HIPAA Notice of Privacy Practices (new draft, HHS provider model) | /hipaa-notice-of-privacy-practices/ | Replace word-for-word with the practice's own NPP if one exists. Needs privacy contact person/title and an email (none published). |
| P2 | Accessibility Policy & Statement (new) | /accessibility-policy/ | Mentions known contrast items honestly; no compliance claim. |
| P3 | Notice of Non-Discrimination (new draft) | /notice-of-non-discrimination/ | Confirm Section 1557 applicability, 1557 coordinator, grievance procedure; add the remaining 13 of NM's top-15 language taglines from official OCR translations (only English + Spanish included). |
| P4 | Medical and Dental Disclaimer (new) | /medical-disclaimer/ | Mentions self-pay starting prices (site shows $99 / $369 offers). |
| P5 | Terms of Use (new) | /terms-of-use/ | New Mexico governing law. |
| P6 | Privacy Policy — "Additional Privacy Information" section appended (existing 2021 text kept word for word) | /privacy-policy/ | Describes tested cookie/consent/GPC/DNT behaviour, Google Maps/reCAPTCHA, SMS, children, retention. Existing text contains claims the client should review (e.g. "we may also obtain information from publicly available sources on your browsing activity"). |
| P7 | HTML sitemap (new) | /sitemap/ | |
| P8 | Footer: dental disclaimer, qualified copyright notice, "SEO & AI Powered by K Business Solutions Inc.", policy links, "Privacy settings" | every page | Replaces "© 2026. Salud Dental Group. All Rights Reserved. \| Powered By K Business Solutions Inc." |
| P10 | Required form consents: privacy/terms consent (new) **and the SMS text-message consent (now required, owner request)** | all forms | **Legal review required:** the SMS text says "Consent is not a condition of purchase", and TCPA rules generally do not allow requiring marketing-text consent as a condition of service. Making it required contradicts that wording — legal should confirm, or reword / make it optional before cutover. |
| P11 | Owner-requested visual refresh (submenus, home animations, hover effects, shiny buttons, text-based specials, form styling, sentence-case footer) | all pages | See docs/verification/phase-c-changes.md V1–V8; client sign-off on the new look before cutover. |
| P9 | New policy pages are `noindex, follow` and not in `page-sitemap.xml` until approved | — | SEO team decides indexing/sitemap inclusion at approval. |

## Client facts — NEEDS CONFIRMATION

| # | Item |
|---|---|
| A1 | Legal entity / owner name for the copyright notice (currently "Salud Dental Group"). |
| A2 | Practice email address for policies (none on the website; policies list phone/address only). |
| A3 | Privacy officer / HIPAA contact and Section 1557 coordinator (name or title). |
| A4 | Dr. Midthana's full name, credentials and photo (blog profile component ready; no blog posts exist). |
| A5 | Form delivery destination (email/CRM) → `FORM_WEBHOOK_URL`; current WordPress recipient unknown. |
| A6 | Official New Mexico top-15 LEP language list + OCR translated taglines for the non-discrimination notice. |
| A7 | GTM container contents (Google Ads, Meta Pixel, call tracking?). Consent bar currently offers "Analytics" and "Advertising measurement"; if the container fires ad tags, map them to the advertising consent signal in GTM. |
| A8 | Status of New Mexico 2026 privacy bills (HB 214, SB 53). |
| A9 | Whether personal information is "sold" or "shared" (CCPA definitions) and annual revenue — statement intentionally omitted. |
| A10 | SMS platform provider (forms collect SMS consent). |
| A11 | Whether the practice receives federal financial assistance (Medicaid/CHIP) — determines Section 1557 obligations. |

## Design / accessibility decisions — owner approval

| # | Item | Proposal |
|---|---|---|
| D1 | **Color contrast (WCAG 1.4.3) — not fixed (brand colours).** White text on the brand green `#8cc63f` buttons (header phone buttons, CTA buttons) is 2.04:1; light-green links on white 1.81:1. ~577 nodes site-wide. | Darken the button green to about `#4c7a1d` (≥4.5:1 with white) or use dark text on the existing green; links `#4c7a1d`. Visible brand change → needs approval. |
| D2 | Heading order (78 nodes) and 80 W3C heading-level warnings | SEO team owns headings; hand-off item H1. |
| D3 | Cookie bar appearance (new UI element, site font/colours) | Approve wording and placement. |

## SEO team hand-off (pending SEO-team verification; developers did not change these)

| # | Item |
|---|---|
| H1 | Heading hierarchy skips (h2→h4, h1→h3) on 50 pages; `/services/clear-braces/` has 2 H1s; `/location/albuquerque-nm/` has 3 H1s. |
| H2 | Duplicate `@id …/#organization` (Yoast Organization + custom MedicalOrganization). Consider a single Dentist/MedicalBusiness entity with address, phone, geo, opening hours for each location; LocalBusiness per location page. |
| H3 | FAQPage schema exists on home only; service pages have FAQ accordions without schema. |
| H4 | `llms.txt` (Yoast-generated, preserved as-is) lists Divi library URLs that redirect to the homepage. |
| H5 | Titles/descriptions/indexing for the new policy pages; sitemap inclusion. |
| H6 | Alt-text suggestions in `docs/alt-text-added.md`. |
| H7 | Divi taxonomy URLs (`/layout_type/…`, `/scope/…`) 301 to the homepage (preserved existing behaviour). |
| H8 | `/category/blog/` is indexable but empty; `/blog/` has no posts. |

## Release decisions — owner

| # | Item |
|---|---|
| R1 | `/old-site/` legacy WordPress install: retire or keep elsewhere (not migrated). |
| R2 | Content freeze on WordPress until cutover, or re-run `scripts/migrate/resync.sh` before release (the live site changed during the audit). |
| R3 | Production env vars (`FORM_DELIVERY_ENABLED`, `FORM_WEBHOOK_URL`, `RECAPTCHA_SECRET_KEY`), domain setup and DNS switch (owner only). |
| R4 | Image/asset licences: stock photos and insurance logos were migrated as-is from WordPress; ownership/licence of each asset is not documented — confirm the practice holds rights to republish them. |
