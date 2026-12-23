import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import submit from '../api/inquiries.js';
import worker from '../api/retry.js';
import config from '../api/inquiry-config.js';

const db = new PGlite();
const host = 'a2stacks.com';
const payload = {
  name: 'Sample Co',
  email: 'visitor@example.org',
  service: 'AI chatbot',
  message: 'Build a chatbot',
  turnstileToken: 'fake-response'
};
const secret = randomUUID();
Object.assign(process.env, {
  VERCEL_ENV: 'production',
  SUPABASE_URL: 'https://db.invalid',
  SUPABASE_SERVICE_ROLE_KEY: secret,
  UPSTASH_REDIS_REST_TOKEN: secret,
  UPSTASH_REDIS_REST_URL: 'https://redis.invalid',
  TURNSTILE_SITE_KEY: 'test-public',
  TURNSTILE_SECRET_KEY: secret,
  INQUIRY_NOTIFY_EMAIL: 'team@example.org',
  RESEND_FROM_EMAIL: 'from@example.org',
  RESEND_API_KEY: secret,
  CRON_SECRET: secret,
  INQUIRY_RATE_LIMIT_MAX: '5',
  INQUIRY_RATE_LIMIT_WINDOW_SECONDS: '600'
});
let fail, keys, logs;
const original = console.log;
const query = async (sql) => (await db.query(sql)).rows;
before(async () => {
  const schema = readFileSync('supabase/inquiries.sql', 'utf8').replace(/create extension.*;/, '');
  const migration = readFileSync('supabase/phase1.sql', 'utf8');
  await db.exec(
    'create role anon;create role authenticated;create role service_role bypassrls;' +
      schema +
      "insert into inquiries(name,email,service,message) values('old','old','old','old');" +
      migration +
      migration
  );
  console.log = (line) => logs.push(line);
});
after(async () => {
  console.log = original;
  await db.close();
});
beforeEach(() => {
  fail = '';
  keys = [];
  logs = [];
});
globalThis.fetch = async (url, { body, headers, signal }) => {
  assert.ok(signal);
  const args = JSON.parse(body);
  if (url.includes('redis.invalid')) {
    assert.equal(args[0], 'EVAL');
    assert.equal(args[4], 600);
    assert.ok(!body.includes('192.0.2.1'));
    if (fail === 'redis') throw Error(secret);
    return Response.json({ result: [fail === 'limited' ? 6 : 1, 37] });
  }
  if (url.includes('cloudflare.com')) {
    if (fail === 'timeout') throw new DOMException(secret, 'TimeoutError');
    return Response.json({
      success: fail !== 'expired',
      hostname: fail === 'host' ? 'other' : host,
      action: fail === 'action' ? 'other' : 'inquiry'
    });
  }
  if (url.startsWith('https://db.invalid/')) {
    assert.match(url, /^https:\/\/db\.invalid\/rest\/v1\/rpc\/\w+$/);
    assert.equal(headers.apikey, process.env.SUPABASE_SERVICE_ROLE_KEY.trim());
    assert.equal(headers.Authorization, headers.apikey.startsWith('sb_secret_') ? undefined : 'Bearer ' + secret);
    if (fail === 'db') return Response.json({ error: secret }, { status: 503 });
    const fn = url.split('/').pop();
    const placeholders = Object.keys(args).map((key, i) => key + '=> $' + (i + 1));
    const result = await db.query('select ' + fn + '(' + placeholders.join(',') + ') as result', Object.values(args));
    return Response.json(result.rows[0].result);
  }
  assert.equal(url, 'https://api.resend.com/emails');
  keys.push(headers['Idempotency-Key']);
  if (fail === 'mail') throw new DOMException(secret, 'TimeoutError');
  return Response.json({ id: 'accepted' });
};
async function request(body = payload, key = randomUUID(), handler = submit, extra = {}) {
  const headers = {
    'x-vercel-forwarded-for': '192.0.2.1',
    host,
    'content-type': 'application/json',
    'idempotency-key': key,
    ...extra
  };
  const res = {
    setHeader(k, v) {
      this[k] = v;
    },
    status(n) {
      this.http = n;
      return this;
    },
    json(v) {
      this.body = v;
    }
  };
  await handler({ method: handler === config ? 'GET' : 'POST', headers, body }, res);
  assert.equal(res.body.requestId, res['X-Request-Id']);
  for (const value of [payload.name, payload.email, payload.message, payload.turnstileToken, secret, '192.0.2.1'])
    assert.ok(!JSON.stringify([logs, res.body]).includes(value));
  return res;
}
test('migration preserves old rows and restricts public access', async () => {
  assert.deepEqual(await query("select submission_key from inquiries where name='old'"), [{ submission_key: null }]);
  assert.deepEqual(
    await query(
      "select has_table_privilege('anon','inquiries','SELECT') as can_read,has_function_privilege('authenticated','claim_inquiry(uuid,text)','EXECUTE') as can_claim"
    ),
    [{ can_read: false, can_claim: false }]
  );
});
test('malformed, oversized, invalid key, origin, type', async () => {
  assert.equal((await request('{')).http, 400);
  assert.equal((await request('a'.repeat(16385))).http, 413);
  assert.equal((await request(payload, 'invalid')).body.code, 'key');
  assert.equal((await request(payload, undefined, submit, { origin: 'https://other.invalid' })).http, 403);
  assert.equal((await request(payload, undefined, submit, { 'content-type': 'text/plain' })).http, 415);
});
test('public config exposes site key only and missing secret fails closed', async () => {
  assert.equal((await request(null, undefined, config)).body.siteKey, 'test-public');
  delete process.env.TURNSTILE_SECRET_KEY;
  try {
    assert.equal((await request()).http, 503);
  } finally {
    process.env.TURNSTILE_SECRET_KEY = secret;
  }
});
test('distributed quota includes expiry and requires trusted IP', async () => {
  fail = 'limited';
  const r = await request();
  assert.equal(r.http, 429);
  assert.equal(r['Retry-After'], '37');
  assert.equal((await request(payload, undefined, submit, { 'x-vercel-forwarded-for': undefined })).http, 503);
});
test('verification required', async () => {
  assert.equal((await request({ ...payload, turnstileToken: '' })).http, 403);
  for (fail of ['expired', 'host', 'action']) assert.equal((await request()).http, 403);
});
test('outages fail closed with safe errors', async () => {
  for (fail of ['redis', 'db', 'timeout']) assert.equal((await request()).http, 503);
  assert.equal(keys.length, 0);
});
test('Data API and project URLs both reach the exact RPC route with either key format', async () => {
  const base = process.env.SUPABASE_URL;
  try {
    for (const suffix of ['/', '/rest/v1', '/rest/v1/']) {
      process.env.SUPABASE_URL = base + suffix;
      for (const key of [secret, 'sb_secret_' + secret]) {
        process.env.SUPABASE_SERVICE_ROLE_KEY = ' ' + key + '\n';
        const result = await request();
        assert.equal(result.http, 201);
        assert.equal(result.body.notified, true);
      }
    }
    process.env.SUPABASE_URL = base + '/unexpected';
    assert.equal((await request()).http, 503);
  } finally {
    process.env.SUPABASE_URL = base;
    process.env.SUPABASE_SERVICE_ROLE_KEY = secret;
  }
});
test('parallel requests share a single record and notification, conflicting edit rejected', async () => {
  const key = randomUUID();
  const results = await Promise.all([request(payload, key), request(payload, key)]);
  assert.deepEqual(results.map((r) => r.http).sort(), [200, 201]);
  assert.equal(results[0].body.id, results[1].body.id);
  assert.equal((await request(payload, key)).body.notified, true);
  assert.equal((await request({ ...payload, name: 'Different' }, key)).http, 409);
  assert.equal(keys.length, 1);
});
test('mail timeout preserves receipt and authenticated worker recovers once', async () => {
  fail = 'mail';
  const key = randomUUID();
  const r = await request(payload, key);
  assert.equal(r.body.status, 'received_pending_notification');
  assert.equal((await request(payload, key)).body.stored, true);
  assert.equal((await request(null, undefined, worker)).http, 401);
  const run = () => request(null, undefined, worker, { authorization: 'Bearer ' + secret });
  assert.equal((await run()).body.processed, false);
  await db.exec("update inquiry_jobs set due_at=now() where state='pending'");
  fail = '';
  await Promise.all([run(), run()]);
  assert.deepEqual(keys, ['inquiry/' + r.body.id, 'inquiry/' + r.body.id]);
  assert.equal((await request(payload, key)).body.notified, true);
});

test('an abandoned claim is fenced and retry attempts are bounded', async () => {
  fail = 'mail';
  const r = await request();
  const id = r.body.id;
  const claim = async () => {
    await db.query('update inquiry_jobs set due_at=now() where inquiry_id=$1', [id]);
    return (await db.query("select claim_inquiry($1,'resend') as job", [id])).rows[0].job;
  };
  assert.equal((await claim()).attempt, 2);
  assert.equal((await claim()).attempt, 3);
  assert.equal((await db.query("select finish_inquiry($1,2,'sent') as state", [id])).rows[0].state, null);
  assert.equal((await claim()).attempt, 4);
  assert.equal((await claim()).attempt, 5);
  assert.equal(await claim(), null);
  assert.equal((await db.query('select state from inquiry_jobs where inquiry_id=$1', [id])).rows[0].state, 'failed');
});
test('outbox failure rolls back inquiry insert', async () => {
  const previous = await query('select count(*) from inquiries');
  await db.exec('alter table inquiry_jobs add constraint simulate_failure check (false) not valid');
  try {
    assert.equal((await request()).http, 503);
    assert.deepEqual(await query('select count(*) from inquiries'), previous);
  } finally {
    await db.exec('alter table inquiry_jobs drop constraint simulate_failure');
  }
});

test('bounded concurrent bursts recover after dependency faults', { timeout: 15000 }, async (t) => {
  for (const concurrency of [1, 5, 10, 20]) {
    const key = randomUUID();
    const beforeMail = keys.length;
    const results = await Promise.all(
      Array.from({ length: concurrency }, async () => {
        const start = performance.now();
        const response = await request(payload, key);
        return { status: response.http, ms: performance.now() - start };
      })
    );
    const times = results.map((r) => r.ms).sort((a, b) => a - b);
    assert.equal(results.filter((r) => r.status === 201).length, 1);
    assert.ok(results.every((r) => [200, 201].includes(r.status)));
    assert.equal(keys.length - beforeMail, 1);
    assert.equal(
      (await db.query('select count(*)::int as n from inquiries where submission_key=$1', [key])).rows[0].n,
      1
    );
    t.diagnostic(
      JSON.stringify({
        concurrency,
        accepted: results.length,
        medianMs: times[Math.ceil(times.length / 2) - 1],
        p95Ms: times[Math.ceil(times.length * 0.95) - 1]
      })
    );
  }
  const key = randomUUID();
  for (const [fault, status] of [
    ['limited', 429],
    ['timeout', 503],
    ['db', 503],
    ['redis', 503]
  ]) {
    fail = fault;
    assert.equal((await request(payload, key)).http, status);
  }
  fail = '';
  assert.equal((await request(payload, key)).http, 201);
});
