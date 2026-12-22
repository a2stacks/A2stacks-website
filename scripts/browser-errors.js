import { init, captureException } from '@sentry/browser';
import { cleanEvent } from '../lib/event.js';
init({
  ...SETTINGS,
  defaultIntegrations: false,
  sendDefaultPii: false,
  autoSessionTracking: false,
  sendClientReports: false,
  beforeSend: (event) => cleanEvent(event, 'Browser exception', location.origin)
});
const reported = new WeakSet();
function report(error) {
  if (reported.has(error)) return;
  reported.add(error);
  try {
    captureException(error);
  } catch {
    // A monitoring outage must not generate another exception.
  }
}
window.addEventListener('error', (e) => {
  if (e.error instanceof Error) report(e.error);
});
window.addEventListener('unhandledrejection', (e) =>
  report(e.reason instanceof Error ? e.reason : new Error('Unhandled rejection'))
);
