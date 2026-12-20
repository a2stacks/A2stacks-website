import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from '../api/inquiries.js';
import { deliver } from '../lib/notify.js';
const valid = {
  name: '  Test Team ',
  email: 'Team@Example.org',
  service: 'Web software',
  budget: 'Enterprise Scale',
  message: 'Some project details'
};
test('normalization and strict allowlists', () => {
  const result = normalize(valid);
  assert.equal(result.name, 'Test Team');
  assert.equal(result.email, 'team@example.org');
  for (const changes of [
    { name: undefined },
    { email: 'x@example.org\nBcc: a@example.org' },
    { service: 'unknown' },
    { budget: 'other' },
    { message: '' },
    { phone: 123 },
    { botcheck: 'on' },
    { botcheck: true },
    { extra: true }
  ])
    assert.equal(normalize({ ...valid, ...changes }), null);
});
test('delivery decisions avoid uncertain fallback and unsafe reply headers', async () => {
  Object.assign(process.env, {
    RESEND_API_KEY: 'fake',
    RESEND_FROM_EMAIL: 'from@example.org',
    INQUIRY_NOTIFY_EMAIL: 'team@example.org',
    WEB3FORMS_ACCESS_KEY: 'fake'
  });
  const job = { data: valid, provider: 'resend', id: 'example' };
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(url);
    throw Error();
  };
  assert.equal(await deliver(job), 'retry');
  assert.equal(calls.length, 1);
  assert.equal(await deliver({ ...job, provider: 'web3forms' }), 'review_required');
  globalThis.fetch = async () => Response.json({}, { status: 400 });
  assert.equal(await deliver(job), 'rejected');
  assert.equal(await deliver({ ...job, data: { email: 'bad' } }), 'invalid_reply');
});
