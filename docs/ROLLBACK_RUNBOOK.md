# Production Incident Detection & Rollback Runbook

## 1. Automated Quality Gates (Before Production)
CI uses npm ci and also gates on ESLint, Prettier, database integration tests and contact browser tests.

Every Pull Request to `main` runs `.github/workflows/ci.yml`:
1. `npm run build` — verifies CSS bundling and minification (`assets/style.min.css`, `assets/subpage.min.css`).
2. `npm test` — runs unit tests (`tests/utils.test.mjs`) for XSS escaping, inquiry validation, and conversion tracking.
3. Static Validation — verifies balanced HTML tags, `vercel.json` JSON syntax, and `sitemap.xml`.
4. Playwright E2E (`tests/e2e.spec.mjs`) — verifies zero uncaught JS errors, theme toggle, chatbot, FAQ, CADLAB tabs, and mobile layout.

**Branch Protection Setup (GitHub):**
1. Go to **GitHub Repo → Settings → Branches → Add branch protection rule** for `main`.
2. Enable **Require a pull request before merging** and **Require status checks to pass before merging** (`Build, Unit Tests & Static Validation`, `Playwright E2E Tests`).

---

## 2. Vercel rollback
After incident approval, if a production deployment introduces a regression on `a2stacks.com`:
1. Open **Vercel Dashboard → A2stacks-website → Deployments**.
2. Locate the last known healthy **Production** deployment.
3. Click **`⋯` (More)** → **Instant Rollback** (or **Promote to Production**).
4. Verify public pages and /api/inquiry-config. Exercise submissions only in an isolated Preview. Observe genuine production receipts.

For inquiry incidents, follow [Phase 1 recovery](PHASE_1_PRODUCTION_HARDENING.md#monitoring-and-recovery) before rollback. Pause retries when duplicate delivery is suspected. Preserve inquiry records, submission keys and jobs. Legacy builds may reintroduce browser delivery and bypass durable storage. Use a compatible version or fix forward. Reconcile provider acceptance before resuming.

---

## 3. Git Code Rollback (Permanent Fix)
After stabilizing production via Vercel Instant Rollback, revert the faulty commit in Git:
```bash
git fetch origin
git switch -c fix/revert-production-incident origin/main
git revert <BAD_COMMIT_SHA>
git push -u origin fix/revert-production-incident
```
Open a reviewed PR and run all checks before merging. Never use `git reset --hard` + force push on `main`; `git revert` preserves audit history.

---

## 4. Observability & Alerting Checklist (manual setup)
- **Uptime Monitoring (UptimeRobot):** Monitor `https://a2stacks.com` (HTTP 200) and `https://a2stacks.com/privacy-policy` every 5 minutes, alerting `a2stacksofficial@gmail.com`.
- **Error Tracking (Sentry):** Forward sanitized structured server events only. Never send request bodies or headers.
- **Visitor Analytics (Vercel Analytics):** Enable in **Vercel → Analytics**; `assets/js/analytics.js` already forwards PII-free conversion events to `window.va('event', ...)`.
