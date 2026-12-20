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
window.addEventListener('error', (e) => {
  if (e.error instanceof Error) captureException(e.error);
});
window.addEventListener('unhandledrejection', (e) =>
  captureException(e.reason instanceof Error ? e.reason : new Error('Unhandled rejection'))
);
