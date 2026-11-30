# Salud Dental Group — website (Next.js)

Faithful migration of **https://www.saluddentalgroupnm.com/** (WordPress 7.1 + Divi 4.27 + Divi Essential +
Contact Form 7 + Yoast SEO) to **Next.js 15 (App Router), native JavaScript (ES6+), JSX, standard CSS and
semantic HTML**, hosted on **Vercel**. No WordPress runtime, PHP, jQuery, Tailwind or Bootstrap.

> Status: **review build**, also pushed to `main` on owner request (2026-11-30) so Vercel builds a
> Production deployment on `salud-dental-group.vercel.app`. Production DNS still points to WordPress; the
> vercel.app host stays non-indexable and sends no analytics (only `www.saluddentalgroupnm.com` is treated as production).
> See `docs/FINAL-REPORT.md` and `docs/APPROVALS.md` before any cutover.

## How it works

| Layer | Implementation |
|---|---|
| Routing | `app/[[...slug]]/` statically generates every original URL (`trailingSlash: true`); unknown URLs → genuine 404 (`dynamicParams = false`). Root layout receives route params so each page gets its exact `<head>` and `<body class>`. |
| Content | `content/pages/*.json` — the page body exactly as WordPress rendered it (frozen snapshot, scripts removed, same-site URLs made host-relative), plus title, meta, canonical, Open Graph, JSON-LD. Rendered server-side as crawlable HTML. |
| Header / footer / menus / forms / accessibility toolbar | JSX components in `src/components/` (`generated/` is produced from the original markup by `scripts/migrate/build_components.py`); menus are data (`src/data/menus.json`) with WordPress-identical active-state classes. |
| Styling | `public/assets/css/p/<page>.css` — every stylesheet of the original page concatenated in the original cascade order, with fonts/icons self-hosted under `public/assets/`. |
| Images & files | `public/wp-content/uploads/**` — the complete media library at the **same URLs** as WordPress. |
| Behaviour | `src/scripts/*.js` — native re-implementations of Divi (sticky header, dropdowns, mobile menu, toggles/accordions, row classes, scroll-to-top, smooth scroll, clickable modules), Divi Essential (Swiper 5.4.5 sliders, masonry grid), Contact Form 7 (validation, acceptance, messages), phone mask, date/time pickers and the One Click Accessibility toolbar. Swiper is the same MIT build the original used, loaded only on pages with sliders. |
| Forms | `app/api/contact/route.js` — server-side validation, rate limit, optional reCAPTCHA v3, delivery to `FORM_WEBHOOK_URL`. **Sandbox mode** (no delivery, nothing stored, no personal data logged) on every non-production deployment or when delivery is not configured. |
| URL behaviour | No middleware. `vercel.json` (301 to trailing slash at Vercel's edge, WordPress status; Next's built-in 308 is the fallback), `next.config.mjs` (historical redirects with original status codes, WordPress search rewrites to `/search-results/<page>/<term>/`, `/page/N/`, feeds). |
| Search | `/?s=` reproduced (`src/lib/search.js`, WordPress ordering, 5 per page, original result markup). |
| SEO files | `public/sitemap_index.xml`, `public/page-sitemap.xml`, `public/llms.txt` (original files), `app/robots.txt/route.js`, RSS feeds via `app/api/feed`. |
| Tracking | GTM `GTM-NVLNWGR` + GA4 `G-Z1XN6VWXBM` as on WordPress, **loaded only on `www.saluddentalgroupnm.com`** so preview/review deployments send no analytics. |
| Preview safety | Every host except `www.saluddentalgroupnm.com` gets `X-Robots-Tag: noindex, nofollow, noarchive` and a `Disallow: /` robots.txt. |

## Local development

```bash
npm ci
```

```bash
npm run build
```

```bash
npm start
```

Node 20+ required. Copy `.env.example` to `.env.local` only if you need to test form delivery.

## Deployment (Vercel)

1. The Vercel project is connected to this GitHub repository. Every push to a branch creates a **Preview** deployment
   (non-indexable, sandboxed forms, no analytics).
2. Production = the `main` branch. **Do not merge to `main` until the owner approves the release** (`docs/APPROVALS.md`).
3. Production environment variables (Vercel → Settings → Environment Variables → Production):
   `FORM_DELIVERY_ENABLED=true`, `FORM_WEBHOOK_URL=<practice email/CRM relay>`, optional `FORM_WEBHOOK_TOKEN`,
   optional `RECAPTCHA_SECRET_KEY`. Never commit secrets.
4. Domain cutover (owner only): add `www.saluddentalgroupnm.com` and `saluddentalgroupnm.com` to the Vercel project,
   set the apex to redirect to `www` (the original answers 301), then change DNS at the registrar.

## Rollback plan

* **Before DNS cutover:** nothing to roll back — WordPress keeps serving the domain.
* **After cutover:** point DNS back to the WordPress host (keep the WordPress hosting account active for at least
  90 days after cutover; lower DNS TTL to 300 s a day before cutover so a revert propagates quickly).
* **Bad deploy on Vercel:** Vercel → Deployments → previous Ready deployment → *Promote to Production*
  (instant), or `git revert` the offending commit and push.

## Verification tooling (`scripts/`)

| Script | Purpose |
|---|---|
| `scripts/audit/extract_seo.py` + `compare_seo.py` | per-URL SEO export and field-by-field comparison |
| `scripts/audit/w3c.mjs` + `compare_w3c.py` | W3C Nu HTML Checker (vnu-jar) on every page, issue-level regression check |
| `scripts/audit/a11y.cjs` + `compare_a11y.py` | axe-core + structural accessibility facts, issue-level regression check |
| `scripts/audit/screens.cjs` + `visual_diff.py` | full-page screenshots and pixel comparison |
| `scripts/audit/fetch_html.sh` | raw server HTML (no JS) for every URL |
| `scripts/test/functional.cjs` | interactive behaviour checks (menus, sticky header, sliders, accordions, popup, form, pickers, mask, mobile menu, toolbar) |
| `scripts/test/search-parity.mjs` | search ordering vs. live WordPress results |
| `scripts/migrate/*.py` | one-time extraction from the frozen WordPress snapshot |

Results live in `docs/audit/` (baseline) and `docs/verification/` (clone and final).
