import * as Sentry from '@sentry/node';
import { cleanEvent } from './event.js';
let client;
export async function reportFailure(log, status, error) {
  const { SENTRY_DSN: dsn, VERCEL_ENV: environment = 'development', VERCEL_GIT_COMMIT_SHA: release } = process.env;
  if (!dsn || !(status >= 500 || (log.delivery && log.delivery !== 'sent'))) return;
  try {
    client ??= Sentry.init({
      dsn,
      environment,
      release,
      defaultIntegrations: false,
      sendDefaultPii: false,
      sendClientReports: false,
      beforeSend: (event) => cleanEvent(event, event.tags?.category || 'API failure')
    });
    const reason =
      log.database === 'failed' ? 'storage' : log.delivery && log.delivery !== 'sent' ? 'notification' : 'unavailable';
    Sentry.captureException(error instanceof Error ? error : new Error('Service failure'), {
      tags: { category: log.operation + ' ' + reason }
    });
    await Sentry.flush(750);
  } catch {
    /* Monitoring must never change the API response. */
  }
}
