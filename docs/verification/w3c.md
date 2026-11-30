# W3C validation — final review build

Tool: W3C Nu HTML Checker, `vnu-jar` 26.11.28 (local), raw server HTML of every route (`scripts/audit/w3c.mjs`).

| Measure | Baseline (WordPress) | Clone checkpoint | Final review build |
|---|---|---|---|
| Routes tested | 59 | 59 | 66 (59 original + 6 new pages + 404) |
| Errors | 21,459 | 228 | 80 |
| Routes with zero errors | 0 / 59 | 6 / 59 | 14 / 66 |
| New errors vs baseline | — | 0 | 0 |

## Remaining errors (all pre-existing, SEO-team owned)

All 80 remaining messages are *heading-level skips* (e.g. "The heading h4 follows the heading h2, skipping 1 heading level"). The Nu checker reports these as errors; heading text/hierarchy is an SEO-owned signal, so developers did not change it (hand-off H1 in docs/APPROVALS.md). Zero HTML errors remain otherwise.

| Page | Heading-skip messages |
|---|---|
| contact-us.html | 1 |
| location__albuquerque-nm.html | 1 |
| location__bernalillo.html | 1 |
| location__chaparral.html | 1 |
| patient-information.html | 1 |
| services.html | 1 |
| services__childrens-dentistry.html | 2 |
| services__clear-aligners.html | 1 |
| services__clear-braces.html | 1 |
| services__cosmetic-dentistry.html | 2 |
| services__custom-night-guards.html | 2 |
| services__dental-bonding.html | 2 |
| services__dental-bridges.html | 2 |
| services__dental-checkup.html | 1 |
| services__dental-cleaning-and-examinations.html | 2 |
| services__dental-crowns.html | 2 |
| services__dental-fillings.html | 2 |
| services__dental-implant-restoration.html | 1 |
| services__dental-implant-surgery.html | 1 |
| services__dental-implants.html | 2 |
| services__dental-inlays-and-onlays.html | 2 |
| services__dental-restorations.html | 1 |
| services__dental-sealants.html | 1 |
| services__dental-veneers-and-dental-laminates.html | 2 |
| services__denture-relining.html | 1 |
| services__dentures-and-partial-dentures.html | 2 |
| services__early-orthodontic-treatment.html | 1 |
| services__emergency-dentistry.html | 2 |
| services__family-dentistry.html | 2 |
| services__full-mouth-reconstruction.html | 2 |
| services__general-dentistry.html | 2 |
| services__gum-contouring.html | 2 |
| services__gum-disease-treatment.html | 2 |
| services__immediate-dentures.html | 1 |
| services__implant-supported-dentures.html | 1 |
| services__invisalign.html | 2 |
| services__laser-dentistry.html | 2 |
| services__mouth-guards.html | 1 |
| services__oral-cancer-screening.html | 2 |
| services__oral-surgery.html | 1 |
| services__preventative-dental-care.html | 1 |
| services__restorative-dentistry.html | 2 |
| services__root-canal-treatment.html | 2 |
| services__root-scaling-and-planing.html | 1 |
| services__same-day-dentistry.html | 1 |
| services__sedation-dentistry.html | 2 |
| services__smile-makeover.html | 2 |
| services__snap-on-smile.html | 1 |
| services__teeth-whitening.html | 2 |
| services__tooth-extraction.html | 2 |
| services__wisdom-teeth-removal.html | 2 |
| special-offers.html | 1 |

## CSS (W3C CSS Validator, jigsaw.w3.org, profile css3svg, 2026-11-30)

| File | Errors | Warnings | Notes |
|---|---|---|---|
| `public/assets/css/additions.css` (all CSS authored in this migration) | **0** | **0** | PASSED |
| `css/p/index.css` (original WordPress CSS, home) | 23 | 924 | pre-existing |
| `css/p/privacy-policy.css` (original, also used by the 6 new pages) | 3 | 310 | pre-existing |
| `css/p/services__dental-crowns.css` (original, service template) | 8 | 409 | pre-existing |
| `css/p/location__albuquerque-nm.css` (original, location template) | 14 | 850 | pre-existing |

The page stylesheets are the original Divi / Divi Essential / child-theme CSS, unchanged (design freeze). Their
errors are pre-existing: an `align-item` typo and `background-repeat-y` in the child theme, `transition-delay: 0`
values, and Divi/vendor parse hacks. Browsers ignore invalid declarations, so they have no visual effect; they are
listed for a later CSS clean-up rather than edited now. Warnings are vendor prefixes and unknown-at-validation-time
properties. **Result: authored CSS PASSED; third-party/original CSS FAILED (pre-existing, documented).**

## Warnings

Info/warning messages (e.g. trailing slash on void elements, `type` on JSON-LD scripts) are stored per page in `final-html.json`.
