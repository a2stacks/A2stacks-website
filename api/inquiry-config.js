import { endpoint, env, verificationConfigured } from '../lib/runtime.js';
export default endpoint('config', 'GET', (req, res, log, reply) =>
  verificationConfigured() ? reply(200, { siteKey: env.TURNSTILE_SITE_KEY }) : reply(503, 'unavailable')
);
