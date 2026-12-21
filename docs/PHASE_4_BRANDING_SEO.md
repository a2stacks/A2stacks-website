# Phase 4 • A2Stacks Technologies

## Initial audit

Clean origin/main 8daec6e15b36c1fb88388e3dffbb64c73e76c62b contains Antigravity and Phase 3.1. All 14 routes listed below have one H1, images with alt attributes and no HTML noindex directive. Internal links, build, lint, 14 unit, 11 integration and 35 browser tests passed. Local formatting failed on existing files after Windows checkout.

The homepage publishes a neighborhood as a street address. Services mix full and shortened brand names in titles. Insights contains six summaries linking to services and skips H2. Both legal pages skip H2 and lack social images and JSON-LD. The privacy page omits session attribution. The other twelve pages already have a sharing image and JSON-LD. The shared footer matches the four supplied profiles and three mailboxes. The current 1200 × 630 banner can be reused. Pricing includes the agreed scope but related channels need consistent wording. The root output setting risks publishing development files. The sitemap contains hardcoded dates. Robots permits public access and references the apex sitemap. The permanent www rule depends on domain attachment.

## Release record and changed files

Branch feature/phase-4-branding-seo. Implementation 25542385280b60d07f6a0f8a7605368d527f9479. [Review the deployment](https://a2stacks-bbsx2af7w-ananta12-ds-projects.vercel.app) or [draft PR 15](https://github.com/a2stacks/A2stacks-website/pull/15). The subsequent documentation commit records this tested build.

New scripts/seo.mjs generates metadata in all 14 index.html files, sitemap.xml and the deployment directory. New scripts/check-seo.py checks the public output. Updated package.json, .gitignore, vercel.json, .github/workflows/ci.yml, partials/footer.html and assets/js/config.js. This report is the only new documentation. Existing robots.txt, logo, social image, brand styling and API handlers are retained.

## Proposed intent map

All targets are proposals. Volume, competition, rankings and lead impact are unmeasured.

| Route | Search need |
|---|---|
| / | Independent software engineers in Odisha |
| /services | Compare software development services |
| /pricing | Affordable business website cost, ₹5,999 scope |
| /web-development | Website development in Bhubaneswar and Odisha, custom web applications |
| /enterprise-software | Bhubaneswar custom software, CRM, ERP and business management |
| /ai-development | Odisha AI development, document assistants and support chatbots |
| /ai-agents | AI agents with tool access and human approval |
| /automation | Business process and AI workflow automation |
| /mobile-app-development | Custom Android apps in Bhubaneswar and Odisha |
| /case-studies | CADLAB and independent founder projects |
| /insights | Software buying guides and engineering decisions |
| /careers | Engineering applications and portfolio submissions |
| /privacy-policy | Inquiry privacy and campaign storage |
| /terms | Ownership, payment and delivery conditions |

## Search and identity

Use the pages registry for titles and summaries. The build emits HTML, Open Graph and X metadata with absolute apex URLs. It drops uncertain sitemap dates. A stable Organization identifies both founders and links the owner-supplied LinkedIn, X, Instagram and GitHub profiles. Links match the shared footer. Profile control requires owner verification. WebSite and WebPage reference the same entity graph. Breadcrumbs connect subpages to home. Six services declare coverage. Pricing, home and web development share one INR offer identity and scope. Avoid unsupported rating or business-location markup. The homepage FAQ remains visible without an FAQ rich-result claim.

Compare generated JSON-LD in the [Schema.org validator](https://validator.schema.org/) and [Google Rich Results Test](https://search.google.com/test/rich-results). Check service provider, offer seller, INR price, breadcrumbs, logo and the rendered package terms. External validator results remain pending. Inspect social cards in the LinkedIn Post Inspector after release.

The homepage links to services. Service discovery now leads to project evidence and an inquiry. Website scope and pricing link both ways. Automation leads to enterprise software, AI to agents, and Insights connects buyer decisions to pricing. For a new route add its source, layout registration, metadata entry, scripts/check-links.mjs route and browser coverage together. Run a clean build and both validators.

## Local discovery and email

Describe remote service to Angul, Bhubaneswar and wider India. The available evidence does not establish in-person customer contact. Treat Google Business Profile eligibility as unconfirmed. Online-only businesses are ineligible under [Google eligibility rules](https://support.google.com/business/answer/13763036). Use service content, authentic project evidence and linked profiles. If staff regularly meet customers, confirm the actual service model and hours before applying. Use A2Stacks Technologies, the apex website, +91 79789 91323 and a current applicable software company category. List genuine service areas, describe the six services above and supply original team and project photos with permission. Hide residential addresses and avoid virtual offices.

Read-only DNS checks found Zoho India MX priorities 10, 20 and 50, a single SPF record including zohomail.in, a Zoho DKIM public key and DMARC monitoring policy p=none. Resend DKIM at resend._domainkey.mail and both send.mail and rsend.mail CNAMEs resolve. Phase 3.1 independently verified Gmail receipt. Confirm current verification in Resend and inspect an authorized message for aligned authentication before tightening policy. Use info@a2stacks.com for general mail, inquiry@a2stacks.com for projects and career@a2stacks.com for applicants. No Phase 4 email was sent.

## Domain and search consoles

The canonical origin is https://a2stacks.com. HTTPS /pricing/ returned 308 to /pricing. The www HTTPS probe failed certificate name validation before redirect. With owner approval attach www.a2stacks.com to this Vercel project, check existing records and use the exact CNAME specified by Vercel. Preserve mail and verification records. Wait for certificate issuance. Use the existing permanent host redirect and verify HTTP and HTTPS www requests to /pricing?utm_source=instagram reach the apex with query intact and no loop. Verify the canonical excludes the query. Check preview response headers for X-Robots-Tag noindex or require preview access protection. Confirm production has no noindex header.

1. Open [Search Console](https://search.google.com/search-console) and check for an existing a2stacks.com Domain property. DNS already has a Google verification TXT. Verify ownership in the intended account. If needed obtain the account-specific TXT and request approval before adding it at the apex. Retain previous tokens. [Verification guide](https://support.google.com/webmasters/answer/9008080)
2. Submit https://a2stacks.com/sitemap.xml once production serves the new build. Inspect home, pricing, service and case study URLs. Compare Google's selected canonical and live HTML. Review indexing, Core Web Vitals and manual actions weekly.
3. In [Bing Webmaster Tools](https://www.bing.com/webmasters/) import the verified property from Search Console or add the apex URL manually. Use the issued verification method with approval. Submit the sitemap, inspect URLs and review crawl reports. Ownership and submissions are pending.

## Insights and 30-day calendar

Current summaries remain on /insights. A future article needs owner approval, a permanent descriptive slug, unique metadata, an accountable author, actual publication date, meaningful revision dates, H1 and ordered subheads, relevant examples and licensed images with alt text. Give it Article JSON-LD referencing the organization and author, a contextual service link and one relevant CTA. Keep drafts outside public output. No article dates or testimonials have been inferred.

| Days | Editorial activity and destination |
|---|---|
| 1–3 | Record baseline impressions and clicks, collect real buyer questions and approve an editor |
| 4–6 | Draft Odisha website costs with the starter scope and recurring costs, link pricing |
| 7–9 | Review and publish approved material, outline why small firms need professional sites |
| 10–12 | Compare custom and subscription CRM using seat counts and maintenance assumptions |
| 13–15 | Show an AI support conversation with human handoff using fictional data |
| 16–18 | Illustrate workflow automation from inquiry to assignment |
| 19–21 | Prepare a website security and maintenance ownership checklist |
| 22–24 | Write a software partner selection guide with questions about handover |
| 25–27 | Draft ERP preparation steps covering data, roles and migration |
| 28–30 | Review approvals, publish ready pieces, link related pages, share excerpts and compare search queries, clicks and qualified inquiries |

## Attribution and QA

The authorized registry is identifiers in sanitizeCampaignParams in assets/js/config.js. Add owner-approved lowercase nonpersonal values to the appropriate array. Content is currently empty. Test exact, mixed-case, repeated, unknown and personal inputs in tests/utils.test.mjs and pricing navigation in tests/phase3.spec.mjs. Never embed names, emails or phone numbers. The latest recognized attribution replaces tab session state, which normally expires on tab closure. Inquiry keys remain local to deduplication. The privacy policy now describes sessionStorage, Vercel and Sentry. Phase 3.1 verified script HTTP 200 and a production page view. Vercel returned 402 for custom analytics queries. Browser conversion tests pass but paid reporting and ingestion remain unverified. [Vercel plan limits](https://vercel.com/docs/analytics/limits-and-pricing)

Locked install, build, formatting, lint, internal links, HTML nesting, JSON and XML checks, semantic SEO tests and GitHub Actions passed. Baseline and candidate each passed 14 unit, 11 integration and 35 browser tests, including axe in both themes, responsive navigation, pricing and attribution, assistant, FAQ, architecture demo, CADLAB, inquiry validation, mock challenge, WhatsApp, retry and idempotency. No new routes. Phase 3.1 production Lighthouse scored 73 mobile and 97 desktop. Phase 4 local scores were 93 and 99. Different environments preclude an improvement claim.

Preview returned HTTP 200 for home, pricing, privacy, robots and sitemap and 404 for the audit source. Preview inquiry configuration returned 503 while production returned 200. The endpoint requires a valid Turnstile pair. Configure isolated preview credentials and allowed hostname before testing the live preview form. Tests used mocks and local data. The public directory limits static deployment to page HTML, assets, favicon, robots and sitemap. Keep server secrets in environment settings.

## Release and rollback

- Review PR checks, preview, structured data, DNS, public contact links, campaign controls and social cards. Verify production environment scope separately.
- Obtain explicit approval before merging. After deployment check canonical redirects, robots, sitemap, challenge configuration and page views. Use an isolated environment for submission tests.
- If regression occurs, restore the previous approved Vercel deployment, then revert the merge through a reviewed PR. Recheck public routes and inquiry configuration. No database migration is required.
