import { test, expect } from '@playwright/test';
const base = 'http://127.0.0.1:4173';
test.beforeEach(async ({ page }) => {
  await page.route('https://fonts.**', (route) => route.abort());
  await page.route('**/api/inquiry-config', (r) => r.fulfill({ json: { siteKey: 'fake' } }));
  await page.route('https://challenges.cloudflare.com/**', (r) =>
    r.fulfill({
      contentType: 'application/javascript',
      body: "window.turnstile={render(el,opts){window.opts=opts;opts.callback('first');return 0},reset(){opts.callback('fresh')}}"
    })
  );
});
async function fill(page) {
  await page.goto(base + '/?service=AI%20chatbot#contact');
  await expect(page.locator('#userService')).toHaveValue('AI chatbot');
  await page.fill('#userName', 'Example Org');
  await page.fill('#userEmail', 'user@example.org');
  await page.fill('#userMessage', 'Build an assistant');
  await page.waitForTimeout(2700);
}
for (const width of [390, 1280])
  test('safe retries and receipt ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    const requests = [];
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    await page.route('**/api/inquiries', async (route) => {
      requests.push(route.request());
      if (requests.length === 1) await gate;
      const status = [503, 429, 201][requests.length - 1];
      await route.fulfill({
        status,
        headers: { 'Retry-After': '34' },
        json: status === 201 ? { ok: true, stored: true, notified: false } : { error: 'hidden' }
      });
    });
    await fill(page);
    await page.click('#submitBtn');
    await expect(page.locator('#submitBtn')).toBeDisabled();
    await expect(page.locator('#formStatusActions')).toBeHidden();
    await page.locator('#contactForm').evaluate((f) => f.requestSubmit());
    release();
    await expect(page.locator('#formStatusTitle')).toContainText('unavailable');
    await expect(page.locator('#retrySubmitBtn')).toBeVisible();
    await expect(page.locator('#fallbackMailtoLink')).toBeVisible();
    await expect(page.locator('#userMessage')).toHaveValue('Build an assistant');
    await expect(page.locator('#fallbackMailtoLink')).toHaveAttribute('href', /^mailto:/);
    await page.click('#retrySubmitBtn');
    await expect(page.locator('#formStatusMessage')).toContainText('34 seconds');
    await page.fill('#userMessage', 'Changed description');
    await page.click('#retrySubmitBtn');
    await expect(page.locator('#formStatusTitle')).toHaveText('Inquiry Received');
    await expect(page.locator('#retrySubmitBtn')).toBeHidden();
    await expect(page.locator('#fallbackMailtoLink')).toBeHidden();
    await expect(page.locator('#userName')).toHaveValue('');
    const keys = requests.map((r) => r.headers()['idempotency-key']);
    expect(keys).toHaveLength(3);
    expect(keys[0]).toBeTruthy();
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
    expect(requests[1].postDataJSON().turnstileToken).toBe('fresh');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
test('validation and security errors', async ({ page }) => {
  await fill(page);
  await page.fill('#userMessage', 'short');
  await page.click('#submitBtn');
  await expect(page.locator('#formStatusTitle')).toHaveText('Check Your Details');
  await expect(page.locator('#userMessage')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#userMessage-error')).toContainText('10 characters');
  await page.evaluate(() => window.opts['error-callback']());
  await expect(page.locator('#formStatusTitle')).toContainText('verification unavailable');
  await page.evaluate(() => window.opts['expired-callback']());
  await page.fill('#userMessage', 'A detailed project');
  await expect(page.locator('#userMessage-error')).toHaveCount(0);
  await page.route('**/api/inquiries', (r) => r.fulfill({ status: 403, json: {} }));
  await page.click('#submitBtn');
  await expect(page.locator('#formStatusTitle')).toContainText('verification failed');
});
test('contact CTA and WhatsApp draft', async ({ page, context }) => {
  await context.route('https://wa.me/**', (r) => r.abort());
  await page.goto(base);
  await page.locator('a[href="#contact"][data-select-service="Website design & development"]').first().click();
  await expect(page.locator('#userService')).toHaveValue('Website design & development');
  await page.click('#whatsappSubmitBtn');
  await expect(page.locator('#contactDraftLink')).toHaveAttribute('href', /^https:\/\/wa.me\/.*text=/);
  await expect(page.locator('#contactDraftStatus')).toContainText('send it');
  await expect(page.locator('#formStatusPanel')).toBeHidden();
});

test('main navigation and mobile drawer', async ({ page }) => {
  await page.goto(base);
  await page.click('#navLinks a[href="/services"]');
  await expect(page).toHaveURL(base + '/services/');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await page.click('#menuToggle');
  await expect(page.locator('#mobileDrawer')).toHaveAttribute('aria-hidden', 'false');
  await page.click('#drawerClose');
  await expect(page.locator('#mobileDrawer')).toHaveAttribute('aria-hidden', 'true');
});
