import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
const {
  SENTRY_BROWSER_DSN: dsn,
  VERCEL_ENV: environment = 'development',
  VERCEL_GIT_COMMIT_SHA: release
} = process.env;
const outfile = 'assets/errors.js';
if (!dsn) await writeFile(outfile, '// Monitoring disabled\n');
else {
  if (new URL(dsn).origin !== 'https://o4512633313624064.ingest.de.sentry.io') throw Error('Check Sentry CSP origin');
  await build({
    entryPoints: ['scripts/browser-errors.js'],
    bundle: true,
    outfile,
    minify: true,
    define: { SETTINGS: JSON.stringify({ dsn, environment, release }) }
  });
}
