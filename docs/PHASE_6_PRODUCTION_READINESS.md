# Phase 6 production readiness

23 December 2026. Candidate based on main at `17e5043279350bc747594c633fb7a120426f4f1d`. Engineering checks support review. Operational sign-off requires scheduler, delivery and backup evidence. [Draft PR #18](https://github.com/a2stacks/A2stacks-website/pull/18)

## Release checklist

| Status | Evidence |
|---|---|
| VERIFIED | npm ci and npm audit reported zero advisories. A tracked-file scan for common private key and provider token patterns returned zero matching files. No confirmed critical or high security finding in the reviewed scope. |
| VERIFIED | PGlite migration and integration fixtures exercised RLS/grants, restricted RPC execution, server validation, origin checks, verified host/action, quota, duplicate keys and retry authorization. Redaction tests cover logs, correlated response IDs and analytics. These results cover the repository configuration. |
| VERIFIED | Added one bounded concurrency and recovery test to tests/api.integration.mjs. Added .gitattributes to keep JS and MJS checkouts consistent with Prettier after a Windows checkout failed formatting. This report is the third changed file. |
| VERIFIED | Build, lint, formatting, links, SEO, 16 unit, 12 integration and 39 Chromium tests passed. Four Firefox and four WebKit smoke tests passed. Browser suite targets dist/public. Coverage includes 14 pages, keyboard and theme behavior, pricing, CADLAB, form, assistant, CTA links, metadata and structured data. |
| VERIFIED | Production HTTP checks include both permanent redirects, configuration 200 with no-store and canonical pages with CSP. Preview homepage 200 with noindex, internal package manifest 404 and inquiry config 503 with noindex. |
| IMPLEMENTED — EXTERNAL VERIFICATION PENDING | Browser and backend SDK mocks verify filtering, release/environment settings, error grouping and monitoring failure isolation. Actual alert delivery and isolated live inquiry delivery await staging access. |
| BLOCKED — ACCESS OR OWNER APPROVAL REQUIRED | Current database privileges, cron activity, pg_net outcomes and live outbox counts require dashboard access. No staging credential set was available. |
| NOT APPLICABLE | DNS, billing, production rollout and schema changes. |

## Local inquiry and failure recovery

The API ran in-process with PGlite and fixed provider doubles. Each burst reused one synthetic idempotency key. Across 36 successful responses, four distinct keys produced four rows and four notification submissions. No unexpected server errors or duplicates. The fault sequence then produced one expected 429 and three expected 503s (timeout, database and Redis), followed by a successful 201 after restoration. Strict cap of 41 requests and a 15-second test timeout. Reproduce with npm run test:integration.

| Simultaneous requests | Accepted | Median ms | p95 ms |
|---:|---:|---:|---:|
|1|1|5.4|5.4|
|5|5|6.2|8.8|
|10|10|7.3|12.3|
|20|20|11.2|17.9|

The existing mail-timeout test retained a stored receipt and reused the notification idempotency key during recovery. Concurrent workers, expired leases, stale completion fencing, the five-attempt limit, terminal failures and transactional rollback passed locally. PostgreSQL uses a two-minute lease and 1/2/4/8-minute delays. No production capacity or inbox delivery measurement follows from these fixtures.

## Performance and deployment

Three fresh Lighthouse 13.9.1 homepage runs per profile and environment. Medians below. Accessibility, best practices and SEO each scored 100 throughout the median comparisons.

| Build | Performance | LCP ms | TBT ms | CLS |
|---|---:|---:|---:|---:|
| Local mobile |98|1806|55.5|0.0022|
| Local desktop |100|406|1.5|0.0005|
| Production mobile |97|1072|208|0|
| Production desktop |100|398|0|0.0005|

Phase 5 local mobile was 98, 1800 ms LCP and 44 ms TBT. Production mobile TBT was 8 ms above the earlier 200 ms lab target. Scores met the Phase 6 targets. Field INP requires sufficient field data. Keep CI minimum 75 while collecting a longer hosted history across routes. Vercel still lists Node 26. The Phase 5 production build selected 24 via package engines. Local runs use 24.11 and CI selects 24. Owner can align Project Settings → Build and Deployment → Node.js Version → 24.x and verify on the next approved deployment.

## Operational sign-off

1. **Scheduler and queues.** Vercel production logs for 59 minutes showed config calls and zero retry calls. In Supabase Cron → Jobs open the existing retry job, verify active, schedule and recent run timestamps. In SQL Editor compare the corresponding pg_net request IDs, timestamps, status and response to Vercel POST /api/retry logs. Expect 200 and ok true, including idle runs. Inspect aggregate states with `select state, count(*), min(due_at) from public.inquiry_jobs group by state;`. Investigate failures and overdue leases before authorizing any replay. Keep Vault values out of diagnostics.
2. **Alerts.** In Sentry open each project → Alerts → Create issue alert. Select the intended environment, critical frontend errors or backend storage/notification category, existing email recipient and a test issue in staging. Correlate request IDs in Vercel Logs. Use the [Phase 5 alert thresholds](PHASE_5_PERFORMANCE_ANALYTICS.md#operations) for sustained 5xx, database and delivery failures. Inspect pending age over ten minutes, terminal failures and scheduler gaps over five minutes in Supabase. Where free alert automation is unavailable assign an operator for manual review. Check GitHub Actions notification preferences for failed deployments and the existing homepage/API uptime monitors for availability. Confirm actual alert receipt before marking operational.
3. **Analytics.** Production pageview query returned 11. Custom-event query still returned 402. Browser tests cover receipt timing, allowlists, attribution, click tracking and deduplication. Keep Vercel pageviews at current cost. GA4 would add collection and consent work. Self-hosted aggregate counters would require retention, abuse controls and maintenance. Use Search Console URL Inspection and Bing Webmaster Tools URL Inspection on the homepage and one service page to confirm indexed canonical URLs. Dashboard indexing evidence is pending.
4. **Recovery.** Last owner evidence showed Supabase Free. The provider recommends off-site logical dumps on Free. Owner must confirm current plan, actual backup inventory, dates and retention in Database → Backups. GitHub main and backup refs preserve code. Vercel retains eligible deployments for rollback. Neither contains customer database backups. Proposed RPO 24 hours and RTO four hours depend on a daily protected dump and a timed restoration rehearsal. [Supabase backup documentation](https://supabase.com/docs/guides/platform/backups)
5. **Restore drill.** A synthetic PGlite database with both repository migrations was snapshotted, closed and restored into a fresh instance. The sample row and anonymous read denial survived. Production recoverability is pending. Owner should authorize daily encrypted off-site roles/schema/data dumps, restrict access, retain seven daily copies initially and verify backup age. Restore into an isolated compatible Supabase project with outbound jobs disabled. Apply only migrations newer than the backup in commit order. Check grants, RPCs, row counts and outbox states. Reconcile sent notifications before enabling workers. Record elapsed time and last restored transaction before authorizing cutover. During an application incident select the last known-good production deployment in Vercel → Deployments → Rollback, verify canonical pages and config, then revert the release through a reviewed PR.
