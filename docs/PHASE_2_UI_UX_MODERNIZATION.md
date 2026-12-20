# Phase 2 UI and UX modernization

Review branch `fix/phase-2-ui-ux-consistency` against `ff64e7d`. This is a frontend-only release candidate. Production has not changed.

## Audit and scope

The baseline had 13 public pages, three navigation patterns, mixed CSS versions, and separate legal-page chrome. The clock, animated background, terminal, floating metrics, announcement and chat prompt competed for attention. Mobile quick actions collided with the assistant. Privacy and terms did not load the same theme initializer. Several narrow headings exceeded their boxes. Initial checks included 33 passing tests, after normalizing local Windows line endings. Axe reported contrast, link distinction, control sizing and accessible-name problems.

The update covers /, /services, /web-development, /enterprise-software, /ai-development, /ai-agents, /automation, /mobile-app-development, /case-studies, /insights, /careers, /privacy-policy and /terms. Titles, metadata, canonical links and JSON-LD were compared to the baseline. No edits to API handlers, database, credentials, Sentry filtering or Vercel settings.

## Design and source ownership

- Edit `partials/header.html` and `partials/footer.html` once. The layout builder writes only marked regions of each static index. Edit the surrounding head and main directly. Use `npm run build` and commit generated HTML and both minified CSS files. CI checks for drift. The root and one-level directories containing index.html are public page sources.
- Base variables and the final semantic layer in `assets/css/system.css` define paper, surface, ink, borders, accent, status colors, spacing, type, elevation, layers and focus. The CSS builder appends the system layer after subpage styles. Keep both stylesheet references in order. Reuse DM Sans and Playfair Display with local fallbacks. The minifier preserves arithmetic spaces and descendant pseudo-selectors.
- Shared static navigation includes the drawer, skip link, active links and a noscript fallback. The early theme script owns preference storage. Both module entry points reuse the same controls. Footer links cover the service routes, social profiles, policies, phone and three purpose-specific addresses.
- Hero examples show website, agent and CRM flows without fabricated scores. Replaced the decorative terminal, counters and perpetual effects. The client CADLAB demo remains interactive. Existing founder photos, professional links and independently built projects remain separate from studio work. There were no local client screenshots to substitute for the illustrative preview.
- Form changes include field errors, selected and busy states, compact verification on narrow containers, privacy and keyboard focus. The guided assistant remains rule-based. The mobile dock reserves space for its launcher. Existing inquiry submission, draft fallback and retries retain Phase 1 semantics.

## Visual review

Baseline and candidate contact sheets show hero, drawer, assistant, form, footer, services and case studies. The comparison prompted fixes to launcher placement, the mobile action row, contrast and heading wrapping. The previous timed prompt is suppressed to avoid hiding content.

![Before](phase2/before.png)

![After](phase2/after.png)

The separate local archive contains 46 captures per revision, including full homepages. For repeatable captures serve a built checkout with `python -m http.server 4188 --bind 127.0.0.1`, then run `node scripts/capture-ui.mjs review`. Use distinct labels for each comparison. This records 390, 768 and 1440px in both themes, with external resources blocked, animations disabled and the clock hidden. Drawer views are captured only on mobile and tablet. Review differences before accepting new baselines.

## Validation and performance

- Locked install, build, lint, Prettier, HTML tag nesting, JSON, sitemap XML, 11 unit, 11 local integration and 17 Chromium tests. The six new browser tests cover responsive layout, links, keyboard behavior, saved theme, no-script navigation, architecture selection and CADLAB. Existing contact assertions are retained and supplemented.
- 13 routes × two themes × 320, 360, 390, 430, 768, 1024, 1280, 1440 and 1920px. No page overflow or flagged heading/button clipping. Includes 768 × 390 landscape and 640 × 400 reduced layout space as a zoom proxy. Tab, reverse Tab, Enter, Escape and focus return exercised with Playwright.
- Axe WCAG A/AA tags on every page at 1280px plus the homepage at 390px, both themes. No violations reported across 28 scans. This does not certify WCAG compliance or cover every open/invalid state.
- Local Chromium sample, six cold contexts per revision, external fonts and provider scripts excluded. Median homepage resource plus document encoded bytes fell from 375,435 to 356,990 (about 5%). Median navigation load event fell from about 441 ms to 229 ms. Local timings vary and cannot predict production Core Web Vitals. The combined minified CSS grew from about 147 to 150 KiB. The smaller HTML and removal of animation code offset this.
- Tests intercepted verification and submission locally. No live submission or customer mail. Screen readers, native mobile keyboards, browser zoom, actual hosted font variation, Turnstile and cross-browser Safari/Firefox behavior need human preview checks. CI uses Node 24 and the existing Vercel project uses Node 26.x. No runtime change.

## Preview, rollback and release checklist

1. Review the branch diff, screenshots and GitHub Actions. For local checks run `npm ci`, `npm run build`, `npm run lint`, `npm run format:check`, `npm test` and `npm run test:integration`. Install Playwright Chromium, serve on loopback port 4173, then run `npm run test:e2e`.
2. Inspect the branch preview on Vercel without promoting it. Keep production credentials out of preview. A missing preview verification key should fail closed. Use separate staging credentials for provider testing.
3. Verify real-device focus, zoom, drawer, short landscape, project filters, chat, both themes and contact flows. Check external links and validate release timing on a representative network.
4. Obtain explicit approval before merging or deploying. Monitor the site and API after release. To roll back, restore the last verified deployment of ff64e7d or revert this frontend change through a reviewed PR. Preserve storage, jobs, DNS and secrets.

## Files changed

```text

M	.github/workflows/ci.yml
M	ai-agents/index.html
M	ai-development/index.html
M	assets/css/base.css
M	assets/css/layouts.css
A	assets/css/system.css
M	assets/js/animations.js
M	assets/js/chatbot.js
M	assets/js/contact.js
M	assets/js/navigation.js
A	assets/js/subpage.js
M	assets/js/theme.js
M	assets/style.min.css
M	assets/subpage.min.css
M	automation/index.html
M	careers/index.html
M	case-studies/index.html
A	docs/PHASE_2_UI_UX_MODERNIZATION.md
A	docs/phase2/after.png
A	docs/phase2/before.png
M	enterprise-software/index.html
M	index.html
M	insights/index.html
M	mobile-app-development/index.html
M	package-lock.json
M	package.json
A	partials/footer.html
A	partials/header.html
M	privacy-policy/index.html
M	scripts/build-css.mjs
A	scripts/build-layout.mjs
A	scripts/capture-ui.mjs
M	services/index.html
M	terms/index.html
M	tests/contact.spec.mjs
A	tests/layout.spec.mjs
M	web-development/index.html
```
