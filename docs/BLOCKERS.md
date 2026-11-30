# Blockers and access gaps

Items that could not be completed or verified from this environment. Work continued on everything else.

| # | Item | Impact | What is needed | Owner |
|---|---|---|---|---|
| B1 | `gh auth status` failed (the `GH_TOKEN` in this environment is invalid), so the GitHub username could not be confirmed with the CLI. Git pushes go through the session's authorised git proxy to `burhan93/salud-dental-group`, branch `claude/fervent-franklin-izy681`. | Low — pushes succeed; `gh` API calls (PRs, checks) unavailable from here | Re-authenticate `gh` if PR automation is wanted | Owner |
| B2 | **Vercel deployment status cannot be read from this environment** (no Vercel token / CLI login; `vercel.com` API not reachable here). Deployment depends on the existing Git integration of the Vercel project `salud-dental-group`. | Review URL must be confirmed by a person | Open Vercel → Deployments, confirm the branch deployment is **Ready**, share its URL. If the project is not connected to this repo, connect it (do not create a new project). | Owner |
| B3 | Form destination (Contact Form 7 mail recipient) is configured inside WordPress admin and is not visible publicly. | Production form delivery not configured; preview runs in sandbox mode | Practice email/CRM endpoint → set `FORM_WEBHOOK_URL` + `FORM_DELIVERY_ENABLED=true` on Production only | Client |
| B4 | GTM container `GTM-NVLNWGR` contents (Google Ads, Meta Pixel, call tracking, conversion tags) cannot be inspected without GTM access. | Cannot confirm which ad/conversion tags fire; consent mapping of each tag unverified | GTM read access | Client / K Bizz analytics |
| B5 | No Search Console, GA4, backlink or server-log access. | URL discovery limited to sitemap, WP REST API, llms.txt, internal links and probes; no pre-launch traffic/ranking baseline | GSC + GA4 read access; export top landing pages | Client |
| B6 | WordPress admin/database not available. Yoast redirect manager / server redirect rules could not be exported. | Only redirects discoverable by probing are preserved (`docs/audit/http-behavior-baseline.csv`) | Export of server/Yoast redirects | Client / host |
| B7 | `/old-site/` is a separate legacy WordPress install (noindex, robots-disallowed) still served on the domain. | Not migrated; would 404 after cutover | Decide: retire, archive elsewhere, or keep on WordPress host | Owner |
| B8 | The live site was edited during the audit (a page deleted at ~09:00 UTC; a new header template for the Albuquerque page). | Baseline frozen at 2026-11-30 ~09:20 UTC; later WordPress edits are not in the clone | Content freeze on WordPress until cutover, or re-sync before release (`scripts/migrate/`) | Client / Owner |
| B9 | Doctor's full name, credentials and photo, practice email, legal entity name and privacy/HIPAA contact person are not published on the site. | Blog profile component and policy contact blocks use only verified data; items marked NEEDS CONFIRMATION | Client confirmation | Client |
| B10 | Real-user Core Web Vitals (CrUX/field data) unavailable. | Only lab (Lighthouse) metrics reported; field CWV = UNTESTED | GSC/CrUX access after launch | Owner |
