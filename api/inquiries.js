/**
 * Vercel Serverless Function: POST /api/inquiries
 * Handles server-side validation, rate limiting, optional Turnstile verification,
 * Supabase PostgreSQL persistence, and Resend/Web3Forms email notification.
 */

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const ipBuckets = new Map();

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  if (ipBuckets.size > 500) {
    for (const [key, val] of ipBuckets.entries()) {
      if (now - val.windowStart > RATE_WINDOW_MS) {
        ipBuckets.delete(key);
      }
    }
  }
  const entry = ipBuckets.get(ip);
  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    ipBuckets.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_REQUESTS;
}

function validatePayload(body) {
  if (!body || typeof body !== 'object') {
    return 'Invalid request payload.';
  }
  if (body.botcheck === true || body.botcheck === 'true') {
    return 'Spam check failed.';
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const service = typeof body.service === 'string' ? body.service.trim() : '';
  const budget = typeof body.budget === 'string' ? body.budget.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    return 'Name must be between 2 and 120 characters.';
  }
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRe.test(email) || email.length > 254) {
    return 'A valid email address is required.';
  }
  if (phone.length > 30) {
    return 'Phone number is too long.';
  }
  if (service.length < 2 || service.length > 120) {
    return 'Please select a valid service capability.';
  }
  if (budget.length > 80) {
    return 'Budget tier value is too long.';
  }
  if (message.length < 10 || message.length > 4000) {
    return 'Project overview must be between 10 and 4000 characters.';
  }
  return null;
}

async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  const form = new URLSearchParams({ secret, response: token, remoteip: ip });
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form
  });
  const data = await res.json().catch(() => ({}));
  return Boolean(data.success);
}

async function saveToSupabase(record) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return { stored: false };

  const endpoint = `${url.replace(/\/$/, '')}/rest/v1/inquiries`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: 'return=representation'
    },
    body: JSON.stringify(record)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Database error (${res.status}): ${errText}`);
  }
  return { stored: true };
}

async function notifyTeam(record) {
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.INQUIRY_NOTIFY_EMAIL || 'a2stacksofficial@gmail.com';

  if (resendKey) {
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'A2Stacks Inquiries <onboarding@resend.dev>';
    const textBody = [
      `New Project Inquiry — A2Stacks Technologies`,
      `Name: ${record.name}`,
      `Email: ${record.email}`,
      `Phone: ${record.phone || 'Not specified'}`,
      `Service: ${record.service}`,
      `Budget: ${record.budget}`,
      ``,
      `Overview:`,
      record.message
    ].join('\n');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendKey}`
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: record.email,
        subject: `Project Brief: ${record.name} // A2Stacks Technologies`,
        text: textBody
      })
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Email notification failed (${res.status}): ${errText}`);
    }
    return { notified: true, provider: 'resend' };
  }

  const web3Key = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3Key) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: web3Key,
        subject: `Project Brief: ${record.name} // A2Stacks Technologies`,
        from_name: 'A2Stacks Website API',
        name: record.name,
        email: record.email,
        phone: record.phone || 'Not specified',
        service: record.service,
        budget: record.budget,
        message: record.message
      })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      throw new Error(json.message || `Web3Forms error (${res.status})`);
    }
    return { notified: true, provider: 'web3forms' };
  }

  return { notified: false };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.setHeader('Retry-After', '600');
    res.setHeader('X-RateLimit-Limit', String(RATE_MAX_REQUESTS));
    return res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes and try again.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON body.' });
    }
  }

  const validationError = validatePayload(body);
  if (validationError) {
    return res.status(400).json({ ok: false, error: validationError });
  }

  const turnstileOk = await verifyTurnstile(body.turnstileToken, ip);
  if (!turnstileOk) {
    return res.status(400).json({ ok: false, error: 'Security verification failed. Please retry.' });
  }

  const record = {
    name: body.name.trim(),
    email: body.email.trim(),
    phone: typeof body.phone === 'string' ? body.phone.trim() : '',
    service: body.service.trim(),
    budget: typeof body.budget === 'string' && body.budget.trim() ? body.budget.trim() : 'Flexible / TBD',
    message: body.message.trim(),
    source: 'website',
    status: 'new'
  };

  try {
    const dbResult = await saveToSupabase(record);
    const mailResult = await notifyTeam(record);

    if (!dbResult.stored && !mailResult.notified) {
      return res.status(503).json({
        ok: false,
        code: 'SERVER_EMAIL_NOT_CONFIGURED',
        error: 'Server-side inquiry storage and email provider are not configured yet.'
      });
    }

    return res.status(201).json({
      ok: true,
      stored: dbResult.stored,
      notified: mailResult.notified
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err.message || 'Unable to process inquiry at this time.'
    });
  }
};
