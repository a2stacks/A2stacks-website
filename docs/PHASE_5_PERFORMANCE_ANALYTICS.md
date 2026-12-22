# Phase 5 review guide

## Release boundary

[Draft PR 17](https://github.com/a2stacks/A2stacks-website/pull/17) tracks `feature/phase-5-performance-analytics` from main `62abaea1360f1944b2f1a187315ae4a703ea8ed2` (includes #15 and the CADLAB follow-up #16). Website implementation commit `2434679d2f51cfadca24f2d3fc7429e6b3886860` produced [this preview](https://a2stacks-1efxcyf6p-ananta12-ds-projects.vercel.app). Final implementation including CI is `5d6e3b2632ccb90e3086e5c44af0ff982698092c`. Use `gh pr view 17 --json headRefOid,statusCheckRollup` for the exact current head including this report and live checks. No production promotion, accounts, DNS, paid features, secrets, cron or webmaster changes.

## What changed and how to maintain it

* A browser parses HTML and CSS, calculates line breaks and element positions, then paints. External font CSS added another blocking request before text could settle. All 14 HTML pages now preload only the body face. `assets/css/tokens.css` defines three Latin variable WOFF2 files under `assets/fonts` with their OFL licenses. Other scripts use system fallback. An initial mobile run scored 84 with CLS 0.278. The layout-shift trace flagged the hero and blocking Playfair reproduced a three-line title instead of two. Putting Times New Roman ahead of Georgia in the fallback stack kept two lines at 412px. Check extra languages and font failures at narrow widths whenever copy changes.
* `base.css` retains movement but removes the low-contrast fade seen by axe. Rebuild `assets/style.css` and `style.min.css` from sources. Dynamic states remain intact. LCP was text in the route samples. Keep the small above-fold portraits, lazy CADLAB images, original social banners and PDF links. The two roughly 2 MB portrait originals do not appear in the measured initial mobile load. Avoid loading them instead of thumbnails.
* Script work shares a thread with user input and layout. In `assets/js/animations.js`, mobile render density is capped at 1.5, low quality at 1 and desktop at 2. Draw intervals are at least 40/30 ms on mobile/desktop. This trades some smoothness for fewer pixels and frames. Keep visibility, pause, SVG and reduced-motion guards. The reveal observer disconnects after fallback. `navigation.js` stops the clock when hidden. `chatbot.js` creates the initial conversation at open, so the trigger stays available. This lazy rendering saves DOM work while the module still downloads. Exercise assistant autofill, reset, FAQ, drawer, keyboard and animation controls after edits.
* CDNs reuse resources near visitors. Existing filenames change contents between deployments. `vercel.json` allows storage but requires asset revalidation so a browser can reuse unchanged bytes after checking freshness. Reserve immutable caching for fingerprinted URLs. HTML, robots, sitemap and security policies retain existing behavior. API responses use no-store. No new app dependency, framework, tracking SDK or database. The CI-only CLI is pinned separately.
* Larger analytics code added 3,722 transferred bytes. Desktop JS boot and blocking increased in these samples. Keep monitoring them. There is no isolated CPU attribution to individual modules.

## Measurement

22 December 2026 UTC, Windows, Node 24.11, Chrome headless 159, Lighthouse 13.9.1. Three cold navigations per mode per build, median per metric. Default simulated mobile and desktop preset, four categories. Reproduce with `npm ci`, `npm run build`, `python scripts/serve.py`, then `npx --yes lighthouse@13.9.1 http://127.0.0.1:4173/ --chrome-flags=--headless --only-categories=performance,accessibility,best-practices,seo --output=json`. Add `--preset=desktop` for desktop. Local baseline used Python's static handler for the same generated root. Production is a separate reference with compression, real latency, analytics and monitoring. No preview secrets in local runs. Machine load and providers vary. Raw local files in ignored scratch use prod, pre5 and stable5 prefixes.

Positive improvement means more score points or fewer units locally. Server response is Lighthouse's server timing. Navigation TTFB appears separately below. Network rows count transfer bytes including headers. Third-party overlaps other categories. Font time is the slowest request duration. FCP measures first content and LCP the largest visible content. CLS measures unexpected movement. TBT sums blocking portions of long tasks. For real users review the 75th percentile by device in Search Console or CrUX when sufficient traffic exists. Target LCP ≤2.5 s, CLS ≤0.1 and interaction to next paint ≤200 ms. No field INP or ranking claim. Lab goals are mobile 90, desktop 95, accessibility and best practices 95, SEO 100 and TBT ≤200 ms.

Route observations below are single Playwright snapshots at 390×844, 1.25 seconds after DOM ready, showing candidate tag, class if present and paint time in ms. The original local route server redirected directory paths to trailing slashes in both samples. These are diagnostic observations outside the Lighthouse medians. The stable fallback follow-up was remeasured separately on the homepage.


### Mobile homepage

| Metric | Local baseline | Phase 5 | Improvement* | Status | Production baseline |
|---|---:|---:|---:|---|---:|
| Performance | 93 | 98 | 5 | Met | 77 |
| Accessibility | 100 | 100 | 0 | Met | 100 |
| Best practices | 100 | 100 | 0 | Met | 100 |
| SEO | 100 | 100 | 0 | Met | 100 |
| LCP ms | 2557.4 | 1804.2 | 753.2 | Met | 2179.7 |
| FCP ms | 2557.4 | 1804.2 | 753.2 | Lower | 2179.7 |
| TBT ms | 86 | 44 | 42 | Met | 830.1 |
| CLS | 0 | 0.00215 | -0.00215 | Met | 0 |
| Speed Index ms | 2557.4 | 1804.2 | 753.2 | Lower | 2795.0 |
| Server response ms | 1 | 1 | 0 | Same | 85 |
| JS boot ms | 399.9 | 338.3 | 61.6 | Lower | 355.2 |
| Script B | 107322 | 111044 | -3722 | Higher | 72809 |
| CSS B | 77404 | 76525 | 879 | Lower | 17230 |
| Total B | 437927 | 398136 | 39791 | Lower | 271168 |
| Image B | 12548 | 12548 | 0 | Same | 12468 |
| Font B | 147439 | 105123 | 42316 | Lower | 147439 |
| Third-party B | 148939 | 0 | 148939 | Lower | 148830 |
| Requests | 23 | 20 | 3 | Lower | 24 |
| Long tasks | 4 | 3 | 1 | Lower | 6 |
| Slowest font ms | 159.1 | 8.1 | 151.0 | Lower | 233.6 |

### Desktop homepage

| Metric | Local baseline | Phase 5 | Improvement* | Status | Production baseline |
|---|---:|---:|---:|---|---:|
| Performance | 100 | 100 | 0 | Met | 97 |
| Accessibility | 100 | 100 | 0 | Met | 100 |
| Best practices | 100 | 100 | 0 | Met | 100 |
| SEO | 100 | 100 | 0 | Met | 100 |
| LCP ms | 635.7 | 405.6 | 230.1 | Met | 927.7 |
| FCP ms | 635.7 | 405.6 | 230.1 | Lower | 927.7 |
| TBT ms | 0 | 11.5 | -11.5 | Met | 0 |
| CLS | 0.01132 | 0.00051 | 0.0108 | Met | 0.01257 |
| Speed Index ms | 753.2 | 590.1 | 163.1 | Lower | 1156.3 |
| Server response ms | 1 | 1 | 0 | Same | 82 |
| JS boot ms | 103.3 | 128.2 | -24.9 | Higher | 80.8 |
| Script B | 107322 | 111044 | -3722 | Higher | 72809 |
| CSS B | 77404 | 76525 | 879 | Lower | 17230 |
| Total B | 559785 | 519302 | 40483 | Lower | 393677 |
| Image B | 133714 | 133714 | 0 | Same | 133708 |
| Font B | 148240 | 105123 | 43117 | Lower | 148239 |
| Third-party B | 149631 | 0 | 149631 | Lower | 149630 |
| Requests | 24 | 21 | 3 | Lower | 25 |
| Long tasks | 2 | 2 | 0 | Same | 2 |
| Slowest font ms | 200.3 | 9.6 | 190.6 | Lower | 286.7 |

### Mobile route samples

| Route | Production LCP | Local before | Local after | TTFB ms (prod / before / after) |
|---|---|---|---|---|
| / | P hero-lead 1064 | P hero-lead 504 | P hero-lead 200 | 317 / 3 / 31 |
| /services | P subpage-lead 1048 | P subpage-lead 420 | P subpage-lead 184 | 234 / 6 / 96 |
| /pricing | P subpage-lead 1132 | P subpage-lead 448 | P subpage-lead 220 | 260 / 7 / 101 |
| /web-development | P subpage-lead 956 | P subpage-lead 488 | P subpage-lead 192 | 226 / 17 / 75 |
| /enterprise-software | H1 subpage-title 960 | H1 subpage-title 560 | P subpage-lead 200 | 240 / 9 / 82 |
| /ai-development | P subpage-lead 924 | P subpage-lead 484 | P subpage-lead 196 | 179 / 9 / 96 |
| /ai-agents | P subpage-lead 780 | P subpage-lead 388 | P subpage-lead 236 | 204 / 7 / 100 |
| /automation | P subpage-lead 756 | P subpage-lead 388 | P subpage-lead 188 | 161 / 9 / 100 |
| /mobile-app-development | H1 subpage-title 820 | H1 subpage-title 452 | P subpage-lead 184 | 182 / 9 / 98 |
| /case-studies | P subpage-lead 868 | P subpage-lead 532 | P subpage-lead 216 | 284 / 10 / 99 |
| /insights | P  864 | P  500 | P  200 | 171 / 7 / 105 |
| /careers | P  828 | P  392 | P subpage-lead 208 | 243 / 6 / 109 |
| /privacy-policy | P  828 | P  428 | P  188 | 210 / 7 / 84 |
| /terms | P  812 | P  412 | P  200 | 225 / 7 / 100 |


## Conversion measurement

The registry is in `assets/js/analytics.js`. Use its event names consistently. Only a2stacks.com invokes Vercel Analytics. Preview and local use the in-page event stream. For browser automation, intercept outbound calls before navigating or use the local build. Avoid running synthetic journeys against production.

| Event | Trigger |
|---|---|
| page_view | One page initialization locally, automatic pageview at Vercel |
| cta_click, service_select | Tagged CTA, service card, assistant selection or service dropdown change |
| pricing_view | Pricing page or first intersection with pricing section |
| case_study_view | Directory arrival, proof navigation or CADLAB view choice |
| chatbot_open, chatbot_interaction | Open assistant, submit a nonempty query or suggestion |
| contact_form_start | First tracked form engagement, our inquiry start |
| inquiry_attempt | Valid submission about to request storage |
| inquiry_success | HTTP success with ok and stored true even if notification is pending |
| inquiry_failure | Unconfirmed response or transport failure |
| whatsapp_click, email_click | WhatsApp launch intent including drafts, or mailto action |
| faq_expand | Opening an FAQ |

Page traffic → service/pricing engagement → start → receipt. Compare pricing views, service selects and WhatsApp clicks per pageview. Divide successes by starts for completion and failures by attempts for failure rate. Group successes by approved campaign and divide by matching landing visits when available. Label these event ratios. Repeat clicks, cross-page visits, blocked scripts, attribution gaps and retries prevent exact session rates. Proof navigation can also generate a directory view. A WhatsApp click cannot confirm delivery. For qualification or revenue, a future authenticated CRM should aggregate actual stored leads and outcomes separately.

**Accuracy.** Contact captures the confirmed key before clearing pending state. A tab remembers up to 50 successful keys in session storage, with in-memory fallback. No guarantee across tabs, storage denial or eviction. API idempotency remains authoritative. IDs and free text never enter event properties. Local metadata uses per-event allowlists. Provider data includes at most two approved values in campaign, service, CTA, source, section, channel priority order. Local events include more diagnostics. Referral is a separate session category for recognized Google, Bing, LinkedIn, Instagram, Facebook, X or t.co hosts, otherwise other. The provider hook clears referrer, query noise and fragments. Do not assume a provider referral report or complete campaign funnel.

**Attribution.** In `assets/js/config.js` sources are instagram, linkedin, facebook, x, google and bing. Mediums are paid_social, social, organic, referral and cpc. Campaigns are starter_5999, web_launch and q4_launch. No utm_content is approved. Use lowercase parameter names. Values normalize to lowercase and duplicates per key are dropped. Any recognized set replaces the previous set, otherwise the session persists. Add only reviewed non-personal identifiers and test malformed, duplicate, replacement and storage-denied cases. The privacy policy reflects session use. No new cookie, tracking provider or replay. Before adding tracking review jurisdiction, consent, retention and processor terms with the owner.

**Provider evidence.** Vercel's pageview query returned 5 for the sampled window. Custom event counts returned HTTP 402 requiring Pro or Enterprise access. A simulated provider verified event calls, redaction and failure isolation. Real custom event acceptance, ingestion and campaign reporting remain unverified. Keep current pageviews and compare with aggregate database receipts for now. For hosted funnels, consider GA4 after consent and configuration review, or evaluate a managed privacy-focused tracker such as Plausible for cost and data handling. A first-party counter requires abuse controls, storage and retention. Avoid that maintenance until justified. With approved access, verify one labeled journey in an isolated project, compare event counts against a stored receipt and inspect sanitized network payloads before trusting attribution.

## Operations

The API records structured JSON via `lib/runtime.js` and `lib/notify.js`. Filter Vercel logs by environment, operation, status, code, result, category and durationMs. Correlate a specific X-Request-Id with requestId in logs only. Do not group metrics by IDs. Inspect database, dbOperation, dbStatus, dbError, rate, notification, delivery and attempt. Count stored responses separately from unique database rows. A replay can return an existing receipt. A provider acceptance still requires Resend delivery evidence.

**Error reporting.** Browser bundle and Node reporter bind environment and commit from Vercel. Errors only with no additional sampling, tracing, session replay or public maps. Clean events retain approved frame names and positions, remove context and group by category. Browser WeakSet suppresses repeat Error objects. Separate backend failures can group in Sentry. Node flush waits up to 750 ms and catches provider exceptions. Check private release artifacts for minified frames. Tests used SDK doubles and redaction fixtures. With no preview DSN the browser stub is expected. Live Sentry ingestion, alert delivery and release tagging need isolated verification. No extra health endpoint was necessary. Existing availability checks and public configuration plus restricted logs cover distinct failure modes.

**Manual alert plan.** Start with these low-volume thresholds, then tune after a week. In Vercel filter production logs and set alerts where available, otherwise review counts manually. Use Sentry issue alerts scoped to production, uptime email notifications and GitHub Actions failure notifications. Confirm actual recipients with authorized tests. These rules were not activated.

| Signal | Investigation and action |
|---|---|
| 3 API 5xx in 10 min or over 5% of 20+ calls, p95 over 4 s for 15 min | Split by operation. Inspect dependency errors and deployment timing. Check config and trusted origin. Separate verification 403, validation 422 and quota 429 from storage failures. |
| 2 storage errors in 10 min or any failed job | Check Supabase project health, RPC permissions and migrations, service configuration and read-only counts. Never paste credentials into logs. Confirm receipt before requesting resubmission. |
| 2 deferred deliveries in 15 min, pending over 10 min or no successful scheduled calls for 5 min | Inspect Resend events and suppression reasons. Check inquiry_jobs by state and age, Cron run history and corresponding pg_net HTTP statuses. Resolve authorization or provider problems before retry. Never replay an uncertain send blindly. |
| Critical form error once or same browser exception 3 times in 15 min | Match Sentry release and first-party frame to browser and network errors. Check whether the backend received a request. |
| Any failed release or 2 consecutive availability failures | Check Actions and Vercel deployment logs, redirect, TLS and CDN status. Escalate to owner for rollback. |

Cron was previously reported active. A short read-only Vercel sample showed configuration calls and did not establish retry cadence. A completed SQL invocation alone cannot confirm HTTP success. Check authenticated POST /api/retry results in existing logs. A 200 with processed false means idle. No production job triggered, email sent or queue modified.

## Tests and deployment

Baseline 14 unit and 11 integration passed, 34/35 Chromium passed with the homepage contrast failure. Baseline format check flagged config.js line endings. Final local npm ci, build, lint, format:check, check:links and Python SEO checks passed. 16 unit, 11 integration and 39 Chromium tests passed, zero skipped or failed. Six additions in tests/monitoring.test.mjs and tests/phase5.spec.mjs. Updated tests/contact.spec.mjs for clean navigation and tests/phase3.spec.mjs to read attribution without emitting an invalid event. Earlier reruns included transient CTA and WhatsApp failures. Both passed on the complete rerun and hosted Playwright.

* Coverage includes 320–1920px layouts, 375px with delayed failing fonts, reduced motion and unavailable canvas, storage denial, keyboard use, themes, form retries, challenge simulation, assistant and CTA handling. Nine axe checks cover key pages and overlays for serious/critical issues. This does not certify WCAG conformance. Firefox 162 and WebKit 27.2 passed the four Phase 5 smoke checks each during development. Before/after dark/light 390px captures of home, services, pricing and case studies remain under local scratch. No physical device or full slow-network matrix.
* PGlite and provider doubles exercise security, rate limits, concurrent receipts, rollback, mail timeout, retry recovery and fencing. Preview checks on the implementation SHA returned 200 with noindex on all 14 routes, CSS, analytics module, sitemap and robots. Package manifest returned 404. GET inquiries returned 405. Config returned 503, both API responses no-store. This blocks real challenge and delivery tests. Production read-only www and trailing slash pricing probes returned permanent 308 redirects to canonical pricing.
* CI in .github/workflows/ci.yml runs against dist/public using scripts/serve.py on loopback. It serves clean paths and tolerates directory slashes. Vercel handles redirects and API routing. Run python scripts/budgets.py with CHROME_PATH set to the browser executable. Three mobile runs each on home, pricing, web-development and ai-agents scored local medians 98, 100, 100 and 100. The first hosted run passed build and browser tests but Chrome failed to launch in Lighthouse. The subsequent CI change opts into Playwright-style unsandboxed Chromium only in the disposable hosted Linux job, against local generated pages. Use the PR check for the current result. Playwright's lockfile selects Chromium. Lighthouse JSON artifacts expire after 14 days.
* Budgets stop material regressions. Minimum median performance 75, maximum LCP 4000 ms, TBT 600 ms and CLS 0.15 allow runner variance. Median transfer caps are 650000 bytes total, 150000 script, 95000 stylesheet, 120000 font, 250000 image and 32 requests. Largest file cap 2100000 bytes accommodates existing print and portrait sources. Limits allow headroom over the measured homepage and a deferred screenshot. Investigate failures with saved waterfalls and repeat comparable local tests before changing limits.

**Owner actions.** Vercel project metadata still reports Node 26.x. Align Project Settings → Build and Deployment → Node.js Version with package engines and CI at 24.x after approval. Confirm actual build and function versions. Supply only isolated preview credentials for challenge, Redis, database, mail and monitoring, then retest. Review plan access, alert settings and scheduler evidence. Approve a separate release before deploying and repeat production medians afterward. To roll back before release close the draft. After an authorized release restore the previous known-good Vercel deployment, revert the merge through a reviewed PR and recheck canonical pages, config and queue health. No database rollback required.
