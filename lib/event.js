// Construct a new event. Never forward request context, source lines or arbitrary messages.
export function cleanEvent(event, category, origin) {
  const frames = [];
  for (const frame of event.exception?.values?.[0]?.stacktrace?.frames || []) {
    let filename = frame.filename || '';
    if (origin && !filename.startsWith(origin + '/')) continue;
    filename = filename.split(/[?#]/)[0].replaceAll('\\', '/');
    const match = filename.match(/\/(assets\/js|api|lib)\/([\w.-]+\.js)$/);
    if (match)
      frames.push({
        filename: (origin || 'app://') + match[0],
        lineno: frame.lineno,
        colno: frame.colno,
        in_app: true
      });
  }
  const { event_id, timestamp, platform, environment, release } = event;
  return {
    event_id,
    timestamp,
    platform,
    environment,
    release,
    level: 'error',
    fingerprint: [category, '{{ default }}'],
    exception: { values: [{ type: 'Error', value: category, stacktrace: { frames } }] }
  };
}
