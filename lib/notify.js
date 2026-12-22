import { email, env, post, rpc } from './runtime.js';

export async function deliver({ id, data, provider }) {
  const { name, email: reply, phone, service, budget, message } = data;
  const subject = 'New A2Stacks project inquiry';
  if (!email(reply)) return 'invalid_reply';
  try {
    if (provider === 'web3forms') {
      if (!env.WEB3FORMS_ACCESS_KEY) return 'configuration';
      const result = await post('https://api.web3forms.com/submit', {
        access_key: env.WEB3FORMS_ACCESS_KEY,
        subject,
        name,
        email: reply,
        phone,
        service,
        budget,
        message
      });
      return result.ok && result.data.success === true ? 'sent' : 'review_required';
    }
    const from = env.RESEND_FROM_EMAIL,
      to = env.INQUIRY_NOTIFY_EMAIL;
    if (!env.RESEND_API_KEY || !email(from) || !email(to)) return 'configuration';
    const result = await post(
      'https://api.resend.com/emails',
      {
        from,
        to: [to],
        subject,
        reply_to: reply,
        text: [
          'Name: ' + name,
          'Email: ' + reply,
          'Phone: ' + phone,
          'Service: ' + service,
          'Budget: ' + budget,
          '',
          message
        ].join('\n')
      },
      { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Idempotency-Key': 'inquiry/' + id }
    );
    if (result.ok && result.data?.id) return 'sent';
    return result.ok ||
      result.status >= 500 ||
      [408, 429].includes(result.status) ||
      result.data?.name === 'concurrent_idempotent_requests'
      ? 'retry'
      : 'rejected';
  } catch {
    return provider === 'resend' ? 'retry' : 'review_required';
  }
}
export async function processJob(log, target = null) {
  log.notification = 'pending';
  const preferred = env.RESEND_API_KEY ? 'resend' : env.WEB3FORMS_ACCESS_KEY ? 'web3forms' : null;
  if (!preferred || (preferred === 'resend' && (!email(env.RESEND_FROM_EMAIL) || !email(env.INQUIRY_NOTIFY_EMAIL))))
    throw Error();
  const job = await rpc(log, 'claim_inquiry', { target, preferred });
  if (!job) return false;
  log.notification = 'sending';
  log.attempt = job.attempt;
  const outcome = await deliver(job);
  log.delivery = outcome;
  const state = await rpc(log, 'finish_inquiry', { target: job.id, attempt: job.attempt, outcome });
  if (!['pending', 'sent', 'failed'].includes(state)) throw Error();
  log.notification = state;
  return true;
}
