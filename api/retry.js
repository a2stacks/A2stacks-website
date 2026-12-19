import { timingSafeEqual } from 'node:crypto';
import { endpoint, env } from '../lib/runtime.js';
import { processJob } from '../lib/notify.js';

export default endpoint('retry', 'POST', async (req, res, log, reply) => {
  if (!env.CRON_SECRET || env.CRON_SECRET.length < 32) return reply(503, 'unavailable');
  const expected = Buffer.from('Bearer ' + env.CRON_SECRET),
    actual = Buffer.from(req.headers.authorization || '');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return reply(401, 'unauthorized');
  const processed = await processJob(log);
  return reply(200, { processed });
});
