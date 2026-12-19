import { randomUUID } from 'node:crypto';
export const env = process.env;
export function endpoint(operation, method, run) {
  return async (req, res) => {
    const start = Date.now(),
      requestId = randomUUID();
    const log = { operation, requestId, database: 'unused', notification: 'unused', rate: 'unused' };
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Request-Id', requestId);
    const reply = (status, result) => {
      const body =
        typeof result === 'string'
          ? { code: result, error: status >= 500 ? 'Temporarily unavailable. Please retry.' : 'Request rejected.' }
          : result;
      console.log(
        JSON.stringify({
          ...log,
          timestamp: new Date().toISOString(),
          status,
          durationMs: Date.now() - start,
          code: body.code || 'ok'
        })
      );
      return res.status(status).json({ ok: status < 400, requestId, ...body });
    };
    if (req.method !== method) {
      res.setHeader('Allow', method);
      return reply(405, 'method');
    }
    try {
      return await run(req, res, log, reply);
    } catch {
      return reply(503, 'unavailable');
    }
  };
}
export async function post(url, body, headers = {}, timeout = 4000) {
  if (!url.startsWith('https://')) throw Error();
  const response = await fetch(url, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(timeout),
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body)
  });
  return { status: response.status, ok: response.ok, data: await response.json() };
}
export async function rpc(log, name, args) {
  log.database = 'failed';
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw Error();
  const result = await post(env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/rpc/' + name, args, {
    apikey: key,
    Authorization: 'Bearer ' + key
  });
  if (!result.ok) throw Error();
  log.database = 'ok';
  return result.data;
}
export function email(value) {
  return (
    typeof value === 'string' &&
    value.length <= 254 &&
    /^[a-z0-9_%+.'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(value) &&
    !value.includes('..') &&
    !/^\.|\.@/.test(value)
  );
}

export function verificationConfigured() {
  const keys = [env.TURNSTILE_SITE_KEY, env.TURNSTILE_SECRET_KEY];
  const local = env.VERCEL_ENV === 'development' || (!env.VERCEL_ENV && env.NODE_ENV === 'test');
  return keys[0] !== keys[1] && keys.every((key) => key?.trim() && (local || !/^\dx0{10}/.test(key)));
}
