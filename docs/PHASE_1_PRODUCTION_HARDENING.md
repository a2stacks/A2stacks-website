# Phase 1 production hardening

## Review summary

Branch `fix/phase-1-production-hardening` starts at `9544600` on `fix/production-stability`, which already includes the modular site and API. Review the phase diff against that commit. Check the base before opening a PR to main.

The old handler trusted a forwarded IP, counted requests in process memory and accepted arbitrary service and budget values. Missing secrets could disable verification. An email alone could pass as success. A database insert followed by a mail error could expose provider details, trigger a second insert and send a second notification. The browser sent data directly to Web3Forms during outages and could retry a stale copy. CI installed an unlocked browser runner and skipped lint and formatting. No AGENTS.md was present.

Before changes, 8 unit and 6 browser tests passed. ESLint passed. Prettier flagged animations, chatbot, config, contact, navigation, inquiries and utils tests. Windows npm launchers failed in the ampersand-containing directory, so the checks used the Node entry points. The new scripts use those entry points too.

## Changes and request contract

- `index.html`, `assets/js/contact.js`, `config.js` and `analytics.js` implement form states, Turnstile, confirmation and safe analytics. The browser keeps a UUID v4 and submission snapshot in memory. Retries use current fields and fresh verification. Editing creates a different key on submission. Reloading loses this protection. Manual drafts require sending. The public Web3Forms key was removed. Review and rotate that previously published key before using Web3Forms again.
- `api/inquiry-config.js` returns only the public site key and response metadata. `vercel.json` permits Turnstile scripts and frames, restricts connections and forms to self and retains HSTS, nosniff, DENY, referrer and permissions protections. See [Cloudflare CSP guidance](https://developers.cloudflare.com/turnstile/reference/content-security-policy/). `privacy-policy/index.html` describes processing.
- `api/inquiries.js` accepts same-origin POST JSON up to 16 KiB with an Idempotency-Key UUID, name, email, optional phone, service, optional budget, message and turnstileToken. The live form defines the allowed options. Absent budget defaults to Flexible / TBD. Legacy clients must refresh to supply a key and token. Validation checks the declared length and serialized body. Vercel can parse or reject requests before handler execution.
- Redis EVAL increments and expires an HMAC-keyed fixed window using the [Vercel client header](https://vercel.com/docs/headers/request-headers#x-vercel-forwarded-for). Missing IP or limiter failure returns 503. Every retry consumes quota. A 429 includes Retry-After in seconds. [Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) checks success, hostname and inquiry action. Use a new token for each attempt. Never replay a captured request.
- `supabase/phase1.sql` adds a nullable unique submission_key and one inquiry_jobs row per new keyed inquiry. record_inquiry commits both or neither. A 201 confirms storage, a 200 replay returns the same id and current notification state, and changed data under the same key gives 409. A timeout can hide a commit. Retry unchanged with the same key. Failed or deferred mail returns received_pending_notification. Never ask the visitor to repeat a confirmed submission.
- `lib/runtime.js` provides safe logging, response IDs and bounded HTTP calls (2 seconds for Redis, 4 per other call). `lib/notify.js` attempts delivery immediately after commit. `api/retry.js` processes one due job per authorized POST. claim_inquiry uses row locking with SKIP LOCKED and a two-minute lease. finish_inquiry checks the attempt number to reject stale writers. Resend transient and uncertain failures back off 1, 2, 4 and 8 minutes, up to five attempts. The worker stops replay at 23 hours from first attempt, within [Resend's 24-hour retention](https://resend.com/docs/dashboard/emails/idempotency-keys). Keep sender, content and recipient stable during retries. Sent means provider acceptance. Inbox delivery and bounces require provider monitoring.
- Web3Forms is selected only when Resend is absent. Jobs stay with their initial provider. Ambiguous Web3Forms results and abandoned sends require review. Permanent failures stop automatic retries. Missing mail configuration leaves new jobs pending and the worker returns 503. The database remains authoritative.
- `.env.example`, `.gitignore`, `package.json`, `package-lock.json`, `eslint.config.mjs`, `.github/workflows/ci.yml` and `tests/{inquiries.test,api.integration,contact.spec}.mjs` cover configuration and QA. Animations, chatbot, navigation and utils tests received formatting only. See [rollback runbook](ROLLBACK_RUNBOOK.md).

## Local checks

Use Node 24, Python 3 and a clean checkout. Run the following from the root. On Windows use npm.cmd if script policies require it.

```sh
npm ci
npm run build
npm run lint
npm run format:check
npm test
npm run test:integration
node node_modules/@playwright/test/cli.js install chromium
python -m http.server 4173 --bind 127.0.0.1
```

In another terminal run `npm run test:e2e` with BASE_URL unset. Stop the server afterward. Use a clean checkout without local secrets for static serving. The CI workflow also validates HTML tag balance, root JSON and sitemap XML. These are syntax checks. The static server does not emulate Vercel headers or functions. Use Vercel dev with isolated Development variables for manual API testing.

Local verification passed 10 unit, 10 integration and 11 Chromium tests plus locked installation, build, lint, formatting and static checks. Integration tests execute the migration twice in PGlite using built-in UUID support, simulated roles and mocked HTTP services. PGlite serializes statements on a single connection. Exercise real multi-session contention and PostgREST permissions in Preview. Browser tests mock verification and API replies. No live credentials are needed for CI.

## Configuration

In Vercel project settings, set environment variables separately for Development, Preview and Production. Use isolated databases, Redis instances, widget hostnames and test inboxes outside Production. Keep local values in ignored .env.local. Redeploy the intended environment after changes. Never expose environment dumps in builds, logs or frontend assets.

| Variables | Setup |
| --- | --- |
| SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY | HTTPS project URL and server-only service-role JWT for PostgREST |
| UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN | HTTPS REST endpoint and write token permitting EVAL, INCR, EXPIRE and TTL |
| INQUIRY_RATE_LIMIT_MAX, INQUIRY_RATE_LIMIT_WINDOW_SECONDS | Optional integers 1–86400, defaults 5 and 600 |
| TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY | Matching widget keys, only site key is public. Enable the intended hostname. Production expects a2stacks.com. Use real scoped keys in Preview. Dummy keys are limited to development or automated tests. No verification bypass. |
| RESEND_API_KEY, RESEND_FROM_EMAIL, INQUIRY_NOTIFY_EMAIL | Preferred transport. Use plain mailbox addresses and a verified sending domain |
| WEB3FORMS_ACCESS_KEY | Optional server-only alternative with recipient configured at Web3Forms |
| CRON_SECRET | Random private bearer secret of at least 32 characters shared only with the worker scheduler |

Use an approved HTTPS scheduler to POST to `/api/retry` with `Authorization: Bearer <CRON_SECRET>` every minute. Repeat while processed is true with a bounded batch limit suited to traffic. A false value ends the batch. Store the header in the scheduler secret store and disable redirects. Verify unauthorized requests fail. The worker is intentionally independent of [Vercel Cron plan limits](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing). No scheduler is provisioned. Without one, queued jobs require manual invocation. Confirm function duration accommodates the sequential calls (allow at least 30 seconds).

## Migration, preview and release

1. Back up the target database, compare public.inquiries against `supabase/inquiries.sql`, and record row counts, grants and policies. On a fresh Supabase project only, run that base file first. Apply `supabase/phase1.sql` in the SQL editor **before deploying the new functions**. Existing rows retain null keys and create no mail. RLS stays enabled. Public, anon and authenticated lose table and RPC access. Check any custom clients for reliance on those grants.
2. Confirm original row counts, unique index, RPC availability, service-role access and denial of anonymous reads and writes. Check there are no other exposed views or definer functions granting access. Keep Vercel system environment variables available.
3. In isolated Preview, verify the config response, CSP, mobile layout and challenge completion, expiry and reset. Test a fresh submission, two concurrent submissions with distinct valid tokens and a shared key, changed payload conflict, rate limit expiry and a simulated lost response. Expect one row, one job and at most one provider acceptance. Use a sandbox inbox only.
4. Interrupt test email delivery, confirm a receipt and pending job, then restore the provider and invoke the scheduler. Check attempts, lease recovery, final state, reply address and provider logs. Test missing limiter and verification credentials separately in Preview. Confirm 503 and no new rows. Examine logs for unexpected personal data.
5. Require green GitHub checks, approval, tested backup recovery, scoped production credentials, sender verification, scheduler readiness and alert ownership. Repeat the additive migration in Production before promoting the reviewed build. Never send synthetic records to Production. Inspect public routes, headers, config and subsequent legitimate traffic. No deployment, monitoring setup or live provider checks were performed during implementation.

## Monitoring and recovery

Use GET / and GET /api/inquiry-config for external HTTP checks. Expect 200 and a public site key on the latter. These probes cannot attest to database or provider health. Forward only allowlisted structured events to an approved monitoring sink. Alert on 5xx, deferred delivery, failed jobs, rate-limit spikes, overdue leases and missing scheduler activity. Correlate by X-Request-Id. Disable request body, header and session capture. Monitor the queue separately in the restricted SQL console.

```sql
select state, count(*), min(due_at) as earliest_due
from public.inquiry_jobs where state <> 'sent' group by state;
```

Pause the scheduler on suspected duplicates. Reconcile failed jobs against provider history by inquiry ID and attempt time. If accepted, mark the reviewed job sent under operator control. If definitively unsent, correct configuration and arrange one supervised delivery. Never bulk-reset uncertain jobs. Roll back the Vercel application to a verified compatible build, preserve both tables and review pending work before restarting. Legacy builds can bypass storage or replay mail and may contain the old browser key. Prefer a forward fix or disable legacy submission until safe. No destructive down migration is needed.
