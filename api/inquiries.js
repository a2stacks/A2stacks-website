import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { endpoint, env, post, rpc, email, verificationConfigured } from '../lib/runtime.js';
import { processJob } from '../lib/notify.js';

const services = [
  'Website design & development',
  'Portfolio website',
  'Custom CRM system',
  'AI-integrated dashboard',
  'AI chatbot',
  'Web software',
  'Android application',
  'Something else'
];
const budgets = ['Starter / MVP', 'Growth / Custom', 'Enterprise Scale', 'Flexible / TBD'];
const fields = ['name', 'email', 'phone', 'service', 'budget', 'message'];
const allowed = new Set([...fields, 'botcheck', 'channel', 'turnstileToken']);
export function normalize(body) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some((key) => !allowed.has(key)) ||
    ![undefined, false, '', 'false'].includes(body.botcheck) ||
    ![undefined, 'email'].includes(body.channel)
  )
    return null;
  const data = { phone: '', budget: 'Flexible / TBD' };
  for (const key of fields) {
    const value = body[key] === undefined ? data[key] : body[key];
    if (typeof value !== 'string' || /[\p{Cs}\u0000]/u.test(value) || (key !== 'message' && /\p{Cc}/u.test(value)))
      return null;
    data[key] = value.trim().normalize('NFC').replace(/\r\n?/g, '\n');
  }
  data.email = data.email.toLowerCase();
  if (
    data.name.length < 2 ||
    data.name.length > 120 ||
    !email(data.email) ||
    !/^[-+\d(). ]{0,30}$/.test(data.phone) ||
    !services.includes(data.service) ||
    !budgets.includes(data.budget) ||
    data.message.length < 10 ||
    data.message.length > 4000
  )
    return null;
  return data;
}
const script =
  "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return {n,redis.call('TTL',KEYS[1])}";
async function limit(req) {
  const ip =
    env.VERCEL === '1' || env.VERCEL_ENV === 'production'
      ? req.headers['x-vercel-forwarded-for']
      : req.socket?.remoteAddress;
  const max = Number(env.INQUIRY_RATE_LIMIT_MAX || 5),
    window = Number(env.INQUIRY_RATE_LIMIT_WINDOW_SECONDS || 600);
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  if (!token || !isIP(ip) || ![max, window].every((n) => Number.isSafeInteger(n) && n > 0 && n <= 86400)) throw Error();
  const key = 'inquiry:' + createHmac('sha256', token).update(ip).digest('hex');
  const { ok, data } = await post(
    env.UPSTASH_REDIS_REST_URL,
    ['EVAL', script, 1, key, window],
    { Authorization: 'Bearer ' + token },
    2000
  );
  const [count, ttl] = data.result;
  if (!ok || !Number.isInteger(count) || count < 1 || !Number.isInteger(ttl) || ttl < 0) throw Error();
  return count > max ? Math.max(1, ttl) : 0;
}
async function verify(token, host) {
  if (!verificationConfigured()) throw Error();
  if (typeof token !== 'string' || !token.trim() || token.length > 2048) return false;
  const { ok, data } = await post('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    secret: env.TURNSTILE_SECRET_KEY,
    response: token
  });
  if (
    !ok ||
    typeof data.success !== 'boolean' ||
    data['error-codes']?.some((c) => ['invalid-input-secret', 'missing-input-secret', 'internal-error'].includes(c))
  )
    throw Error();
  return data.success && data.hostname === host && data.action === 'inquiry';
}
export default endpoint('inquiry', 'POST', async (req, res, log, reply) => {
  const h = req.headers,
    host = h.host?.split(':')[0];
  if (
    !host ||
    (env.VERCEL_ENV === 'production' && host !== 'a2stacks.com') ||
    (h.origin &&
      h.origin !== 'https://' + h.host &&
      !(env.VERCEL_ENV === 'development' && h.origin === 'http://' + h.host))
  )
    return reply(403, 'origin');
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(h['content-type'] || '')) return reply(415, 'content_type');
  const size = 16384;
  if (Number(h['content-length']) > size) return reply(413, 'too_large');
  const k = h['idempotency-key'];
  if (typeof k !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(k))
    return reply(400, 'key');
  let body;
  try {
    const raw = req.body;
    const source = typeof raw === 'string' || Buffer.isBuffer(raw) ? raw : JSON.stringify(raw);
    if (Buffer.byteLength(source) > size) return reply(413, 'too_large');
    body = JSON.parse(source);
  } catch {
    return reply(400, 'json');
  }
  log.rate = 'unavailable';
  const wait = await limit(req);
  log.rate = wait ? 'limited' : 'allowed';
  if (wait) {
    res.setHeader('Retry-After', String(wait));
    return reply(429, 'limited');
  }
  const data = normalize(body);
  if (!data) return reply(422, 'invalid');
  if (!(await verify(body.turnstileToken, host))) return reply(403, 'verification');
  const saved = await rpc(log, 'record_inquiry', { k, data });
  if (saved?.conflict) return reply(409, 'conflict');
  if (
    !saved?.id ||
    typeof saved.created !== 'boolean' ||
    !['sent', 'pending', 'sending', 'failed'].includes(saved.state)
  )
    throw Error();
  log.notification = saved.state;
  if (saved.created) {
    try {
      await processJob(log, saved.id);
    } catch {
      log.delivery = 'deferred';
    }
  }
  const notified = log.notification === 'sent';
  return reply(saved.created ? 201 : 200, {
    stored: true,
    id: saved.id,
    notified,
    status: notified ? 'received' : 'received_pending_notification'
  });
});
