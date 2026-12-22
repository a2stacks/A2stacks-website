import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const base = 'http://127.0.0.1:4173';
const events = (page) => page.evaluate(() => window.records);
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.records = [];
    window.addEventListener('a2stacks:conversion', (e) => window.records.push(e.detail));
  });
});
test('generated clean paths, crawler files, first-party styles and module boundaries', async ({ request }) => {
  const urls = [...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/a2stacks\.com([^<]+)/g)];
  expect(urls.length).toBe(14);
  for (const [, path] of urls) {
    const res = await request.get(base + path, { maxRedirects: 0 });
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('rel="canonical" href="https://a2stacks.com' + path + '"');
  }
  for (const path of ['/robots.txt', '/sitemap.xml', '/assets/style.min.css', '/assets/js/analytics.js'])
    expect((await request.get(base + path)).ok()).toBeTruthy();
  for (const path of [
    '/package.json',
    '/tests/phase5.spec.mjs',
    '/.env',
    '/.git/config',
    '/lib/runtime.js',
    '/api/inquiries.js',
    '/assets/errors.js.map'
  ])
    expect((await request.get(base + path)).status()).toBe(404);
});
test('campaign replacement, duplicates, referrer isolation and receipt replay', async ({ page }) => {
  await page.goto(base + '/pricing?utm_source=X&utm_campaign=Web_Launch&utm_medium=cpc&utm_content=secret', {
    referer: 'https://www.google.com/?q=secret'
  });
  await page.goto(base + '/services');
  expect((await events(page))[0]).toMatchObject({
    utm_source: 'x',
    utm_campaign: 'web_launch',
    referral: 'google.com'
  });
  await page.goto(base + '/?utm_source=bing&utm_medium=social&utm_medium=cpc&utm_campaign=%ZZ');
  const success = () =>
    page.evaluate(async () => {
      const { trackConversion } = await import('/assets/js/analytics.js');
      return trackConversion('inquiry_success', { service: 'private', email: 'secret' }, 'private-id');
    });
  expect(await success()).toMatchObject({ utm_source: 'bing' });
  expect(await success()).toBeNull();
  await page.reload();
  expect(await success()).toBeNull();
  expect(JSON.stringify(await events(page))).not.toMatch(/private|secret|utm_campaign|utm_medium/);
  expect(await page.locator('script[src*="insights/script"]').count()).toBe(0);
});
test('provider receives bounded data and can throw without disrupting form access', async ({ page }) => {
  await page.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'a2stacks.com' || u.pathname.startsWith('/_vercel') || u.pathname.startsWith('/api'))
      return r.abort();
    await r.fulfill({ response: await r.fetch({ url: base + u.pathname }) });
  });
  await page.addInitScript(() => {
    window.calls = [];
    window.va = (method, data) => {
      if (method === 'beforeSend') {
        window.filter = data;
        return;
      }
      window.calls.push(data);
      throw Error('offline');
    };
  });
  await page.goto('https://a2stacks.com/?utm_source=FACEBOOK&secret=private#private');
  const payload = await page.evaluate(async () => {
    const { trackConversion } = await import('/assets/js/analytics.js');
    trackConversion('unknown', {});
    trackConversion('inquiry_failure', { email: 'private', channel: 'email', service: 'private' }, 'private');
    return [window.filter({ url: location.href, referrer: 'private' }), window.calls];
  });
  expect(JSON.stringify(payload)).not.toMatch(/private|unknown|page_view/);
  expect(payload[0].url).toBe('https://a2stacks.com/?utm_source=facebook');
  expect(payload[1]).toContainEqual({ name: 'inquiry_failure', data: { utm_source: 'facebook', channel: 'email' } });
  await page.locator('form input[type=email]').first().fill('test@example.org');
});
test('restricted storage, delayed fonts, no canvas and reduced motion at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw Error('blocked');
      }
    });
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.route('**/*.woff2', async (r) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await r.abort();
  });
  await page.goto(base + '/?utm_source=LinkedIn');
  expect((await events(page))[0]).toMatchObject({ utm_source: 'linkedin' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.locator('.faq-trigger').first().click();
  await page.locator('#botTrigger').click();
  await expect(page.locator('#aaChatbotWindow')).toBeVisible();
  for (const name of ['faq_expand', 'chatbot_open'])
    expect((await events(page)).filter((e) => e.event === name)).toHaveLength(1);
});
