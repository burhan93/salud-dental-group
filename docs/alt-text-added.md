# Alt text — added and suggested

Baseline: 34 distinct `<img>` src/alt pairs across 59 pages; **every image already had an `alt` attribute**.
Original alt text is kept exactly. Only informative images with an **empty** alt were given alt text.

## Added (Phase C, live on the review site)

| Page | Image | Original alt | New alt | Reason |
|---|---|---|---|---|
| /location/albuquerque-nm/ | `/wp-content/uploads/icon-google.webp` (35×35, next to "4.6 ★★★★★ 300+ Reviews") | `""` | `Google` | The logo identifies the source of the rating; the text does not say "Google". |
| /location/albuquerque-nm/ (8 service cards) | `/wp-content/uploads/0general-dentistry-locations-img.webp` | `""` | `Dentist examining a patient in a dental chair` | Photo is informative; repeated identical images share the same alt. No location claim added because it is not verified that the photo was taken at the practice. |

## Suggestions for the SEO team (NOT applied — original alt kept)

| Image | Current alt | Suggested alt |
|---|---|---|
| `logo.webp` (header/footer, all pages) | Salud Dental Group NM | Salud Dental Group logo - family dentistry in Albuquerque, NM |
| `aetna-logo.webp` | aetna | Aetna logo |
| other insurance logos (Ameritas, Cigna, Delta Dental, …) | brand name | "<Brand> logo" for consistency |
| `membership-cover.webp` on /location/albuquerque-nm/ | Albuquerque NM | Describe the photo (needs visual review) |
| `membership-cover.webp` on /patient-information/ | Patient Information | Describe the photo (needs visual review) |
| `membership-cover.webp` on home | "Our Annual Membership Plan " (trailing space) | Our Annual Membership Plan |
| `patient-first-care-icon.webp` | Led by Dr. Midthana | Decorative icon next to the same heading → `alt=""` (avoid repeating the heading) |
| `clinical-experience-icon.webp`, `advanced-technology-icon.webp`, `insurances-icon.webp` | repeat the adjacent heading | `alt=""` (decorative icons) |
| `welcome-cover.webp` | Quality Dentistry in New Mexico | Describe what the photo shows |

Background images set in CSS (hero photos, section backgrounds) are presentational and have no alt by design.
