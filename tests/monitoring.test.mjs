import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { runInNewContext } from 'node:vm';

async function bundle(entry, sdk, context) {
  const output = await build({
    entryPoints: [entry],
    write: false,
    bundle: true,
    format: 'iife',
    globalName: 'monitor',
    plugins: [
      {
        name: 'offline',
        setup(builder) {
          builder.onResolve({ filter: /^@sentry\// }, () => ({ path: 'mock', namespace: 'fake' }));
          builder.onLoad({ filter: /.*/, namespace: 'fake' }, () => ({ contents: sdk }));
        }
      }
    ]
  });
  runInNewContext(output.outputFiles[0].text, context);
  return context.monitor;
}
test('browser reporter filters repeated exceptions even during transport failure', async () => {
  const listeners = {};
  const context = {
    Error,
    SETTINGS: { environment: 'preview' },
    window: { addEventListener: (k, f) => (listeners[k] = f) },
    count: 0
  };
  await bundle(
    'scripts/browser-errors.js',
    `export function init(settings){globalThis.settings=settings}
 export function captureException(){globalThis.count++; throw Error("offline")}`,
    context
  );
  const error = Error('private');
  listeners.error({ error });
  listeners.unhandledrejection({ reason: error });
  assert.equal(context.count, 1);
  assert.equal(context.settings.environment, 'preview');
  assert.equal(context.settings.sendDefaultPii, false);
});
test('backend only reports relevant failures and tolerates unavailable Sentry', async () => {
  const context = { process: { env: { SENTRY_DSN: 'mock', VERCEL_ENV: 'preview' } }, count: 0 };
  const monitor = await bundle(
    'lib/monitor.js',
    `export function init(){return {}}
 export function captureException(){globalThis.count++}
 export function flush(){ throw Error("offline") }`,
    context
  );
  await monitor.reportFailure({}, 422);
  assert.equal(context.count, 0);
  await monitor.reportFailure({ operation: 'inquiries' }, 503);
  await monitor.reportFailure({ operation: 'inquiries', delivery: 'deferred' }, 202);
  assert.equal(context.count, 2);
});
