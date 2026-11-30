# Client profile — Salud Dental Group (auto-detected 2026-11-30)

Source: crawl of https://www.saluddentalgroupnm.com/ (contact page, footer, location pages, Yoast/Organization JSON-LD).
Items marked **NEEDS CONFIRMATION** could not be verified from the website.

| Field | Value | Evidence |
|---|---|---|
| Business name | Salud Dental Group (Yoast site name: "Salud Dental Group NM") | Footer, JSON-LD `MedicalOrganization.name` / `alternateName` |
| Legal / owner name for copyright | Salud Dental Group — **NEEDS CONFIRMATION** (no legal entity or owner legal name is published) | Footer: "© 2026. Salud Dental Group. All Rights Reserved." |
| Industry | **Dental** | Services, JSON-LD `medicalSpecialty: Dentistry` |
| State (policies written for) | **New Mexico** — all three offices are in NM | Contact page addresses |
| Main doctor | "Dr. Midthana" — first name, credentials (DDS/DMD) and photo are **not on the website** — **NEEDS CONFIRMATION** | Home, About, location pages |
| Doctor facts usable in a profile | "has more than 10 years of experience in dentistry"; "cared for local families since 2017" (practice) | Service/location page copy |
| Email address | **None published** — **NEEDS CONFIRMATION** (required for policy contact blocks) | No `mailto:` on any page |
| Privacy/HIPAA/Non-discrimination contact person | **NEEDS CONFIRMATION** | — |

## Locations (all New Mexico)

| Office | Address | Phone | Hours |
|---|---|---|---|
| Albuquerque (main office) | 3803 Atrisco Dr NW Ste D, Albuquerque, NM 87120 | (505) 833-1550 | Mon–Fri 8AM–5PM, Sat 8AM–2PM, Sun closed |
| Bernalillo | 510 NM-528 I, Bernalillo, NM 87004 | (505) 456-4848 | Mon–Fri 8AM–5PM, Sat 8AM–2PM, Sun closed |
| Chaparral | 320 McCombs Rd, Chaparral, NM 88081 | (575) 448-4848 | Mon–Fri 8AM–5PM, Sat 8AM–2PM, Sun closed |

## Tracking and integrations (live site)

| Integration | ID / endpoint | Where |
|---|---|---|
| Google Tag Manager | `GTM-NVLNWGR` | `<head>` snippet + `<noscript>` iframe on every page |
| Google Analytics 4 (direct gtag) | `G-Z1XN6VWXBM` | gtag.js on every page ("added on Sep 03rd, 2026 by BI (Kbizz Analytics)") |
| Google Search Console verification | `M4u_kKAu_jiYt9zrc4gvEVoPpJ11VTUvvdQoZpEtXME` | meta tag |
| Google reCAPTCHA v3 | site key `6LeK-iIuAAAAANJpNc4A7_rTfT1cRdeRonzlJCEI` | Contact Form 7 integration |
| Google Maps embeds | 3 iframe embeds (one per office) | Home, Contact, location pages |
| Meta Pixel / Google Ads / call tracking | **Not detected** in page source. GTM container contents cannot be inspected without GTM access — **NEEDS CONFIRMATION** | — |
| CRM / booking platform | **Not detected** | — |

## Forms

| Form | Fields | Where | Destination |
|---|---|---|---|
| CF7 #3206 "Request An Appointment" | Full name*, Email*, Phone*, Appointment date*, Appointment time*, Location*, Reason for visit*, How did you hear*, Message, SMS consent checkbox (required to enable submit) | Popup on every page (header/footer CTA), Contact page | WordPress Contact Form 7 → email recipient configured in WP admin (**not visible — NEEDS CONFIRMATION**). On success redirects to `/thank-you/`. |
| CF7 #49 "Request An Appointment" (short) | Full name*, Email*, Phone*, SMS consent checkbox | Sidebar of 45 service pages | Same as above (**NEEDS CONFIRMATION**) |

The forms advertise SMS messaging ("consent to receive text messages … Reply STOP … HELP"), so the practice
appears to use an SMS platform — provider **NEEDS CONFIRMATION**.

## Existing policies on the site

| Policy | URL | Status |
|---|---|---|
| Privacy Policy | `/privacy-policy/` | Exists ("last updated on October 20, 2021"). Keep URL and content; add only missing items in Phase C. |
| HIPAA Notice of Privacy Practices | — | Missing |
| Accessibility statement | — | Missing (site runs the "One Click Accessibility" toolbar plugin) |
| Notice of Non-Discrimination | — | Missing |
| Medical/Dental disclaimer | — | Missing |
| Terms of Use | — | Missing |
| HTML sitemap | — | Missing |
