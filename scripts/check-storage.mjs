import { supabaseConnection } from '../lib/runtime.js';

// Non-blocking diagnostic for production builds. Never print URLs, credentials or response bodies.
if (process.env.VERCEL === '1' && process.env.VERCEL_ENV === 'production') {
  try {
    const { base, headers, hadRestPath } = supabaseConnection();
    if (hadRestPath) console.log('Storage check: normalized Data API path');
    for (const path of ['inquiries?select=id,submission_key', 'inquiry_jobs?select=inquiry_id,state']) {
      const response = await fetch(base + '/' + path + '&limit=0', {
        method: 'HEAD',
        headers,
        redirect: 'error',
        signal: AbortSignal.timeout(5000)
      });
      console.log('Storage check: ' + path.split('?')[0] + ' HTTP ' + response.status);
    }
  } catch {
    console.warn('Storage check: configuration or connection failed');
  }
}
