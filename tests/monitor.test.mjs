import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanEvent } from '../lib/event.js';
test('reports only first-party locations without personal data', () => {
  const origin = 'https://a2stacks.com';
  const event = cleanEvent(
    {
      request: { data: 'private' },
      user: { email: 'private' },
      breadcrumbs: ['private'],
      exception: {
        values: [
          {
            value: 'private',
            stacktrace: {
              frames: [
                { filename: origin + '/assets/js/main.js?private', lineno: 23, vars: { name: 'private' } },
                { filename: 'https://private/assets/js/main.js' }
              ]
            }
          }
        ]
      }
    },
    'Browser exception',
    origin
  );
  assert.equal(JSON.stringify(event).includes('private'), false);
  assert.equal(event.exception.values[0].stacktrace.frames.length, 1);
  assert.equal(event.exception.values[0].stacktrace.frames[0].lineno, 23);
});
