import { randomUUID } from 'node:crypto';
import { reportFailure } from './monitor.js';
export const env = process.env;
export function endpoint(operation, method, run) {
  return async (req, res) => {
    const start = Date.now(),
      requestId = randomUUID();
    const log = { operation, requestId, database: 'unused', notification: 'unused', rate: 'unused' };
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Request-Id', requestId);
    const reply = async (status, result, error) => {
      await reportFailure(log, status, error);
      const body =
        typeof result === 'string'
          ? { code: result, error: status >= 500 ? 'Temporarily unavailable. Please retry.' : 'Request rejected.' }
          : result;
      console.log(
        JSON.stringify({
          ...log,
          environment: ['production', 'preview'].includes(env.VERCEL_ENV) ? env.VERCEL_ENV : 'development',
          result: body.stored ? 'stored' : body.processed === false ? 'idle' : status < 400 ? 'ok' : 'rejected',
          category:
            log.database === 'failed'
              ? 'storage'
              : log.delivery && log.delivery !== 'sent'
                ? 'notification'
                : status === 429
                  ? 'quota'
                  : status >= 500
                    ? 'dependency'
                    : status >= 400
                      ? 'request'
                      : 'none',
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
    } catch (error) {
      return reply(503, 'unavailable', error);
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
// Supabase displays both the project URL and the full Data API endpoint.
export function supabaseConnection() {
  const url = new URL(env.SUPABASE_URL.trim());
  const key = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !/^\/(?:rest\/v1\/?)?$/.test(url.pathname) ||
    !key ||
    /\s/.test(key) ||
    key.startsWith('sb_publishable_')
  )
    throw Error('Invalid Supabase configuration');
  const headers = { apikey: key };
  // Modern secrets are opaque API keys. Only legacy service-role JWTs go in both headers.
  if (!key.startsWith('sb_secret_')) headers.Authorization = 'Bearer ' + key;
  return { base: url.origin + '/rest/v1', headers, hadRestPath: url.pathname !== '/' };
}
export async function rpc(log, name, args) {
  log.database = 'failed';
  log.dbOperation = name;
  log.dbError = 'configuration';
  const { base, headers } = supabaseConnection();
  log.dbError = 'transport_or_response';
  const result = await post(base + '/rpc/' + name, args, headers);
  if (!result.ok) {
    log.dbStatus = result.status;
    const code = result.data?.code;
    log.dbError = ['PGRST202', 'PGRST301', 'PGRST205', '42501', '42P01', '42703', '23505', '23502', '42883'].includes(
      code
    )
      ? code
      : 'rejected';
    throw Error();
  }
  delete log.dbError;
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
