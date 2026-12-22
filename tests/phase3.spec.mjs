import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const VIEWPORTS = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];

test.describe('Phase 3 Conversion Optimization & Guided Assistant Regression Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://fonts.**', (route) => route.abort());
    await page.route('**/api/inquiry-config', (route) => route.fulfill({ json: { siteKey: 'fake' } }));
    await page.route('https://challenges.cloudflare.com/**', (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: "window.turnstile={render(el,opts){window.opts=opts;opts.callback('tok');return 0},reset(){opts.callback('fresh')}}"
      })
    );
  });

  test('/pricing page exposes ₹5,999 offer, scope policy, SEO metadata, and zero overflow across all 9 viewports', async ({
    page
  }) => {
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${BASE_URL}/pricing/`, { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `pricing overflow at ${width}px`).toBe(false);
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/pricing/?utm_source=Instagram&utm_campaign=Starter_5999`, {
      waitUntil: 'domcontentloaded'
    });
    await expect(page.locator('h1')).toContainText('5,999');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://a2stacks.com/pricing');
    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLd).toContain('"price": "5999"');
    await expect(page.locator('#pricing-faq')).toBeVisible();
    await expect(page.locator('footer a[href="/privacy-policy"]')).toBeVisible();

    // Active nav indicator works on /pricing
    await expect(page.locator('#navLinks a[href="/pricing"]')).toHaveAttribute('aria-current', 'page');
  });

  test('navigating from /pricing offer preselects website service cleanly without exposing PII in URL', async ({
    page
  }) => {
    await page.goto(`${BASE_URL}/pricing/?utm_source=facebook&utm_campaign=web_launch&invalid=<script>`, {
      waitUntil: 'domcontentloaded'
    });
    await page.click('a[data-track-cta="pricing_hero_starter"]');
    await page.waitForURL(/#contact$/);
    expect(page.url()).toContain('plan=business-website');
    const attribution = await page.evaluate(
      async () => (await import('/assets/js/analytics.js')).initAnalytics().attribution
    );
    expect(attribution.utm_source).toBe('facebook');
    expect(attribution.utm_campaign).toBe('web_launch');
    await expect(page.locator('#userService')).toHaveValue('Website design & development');
  });

  test('Guided Assistant on internal pages never reports populated form fields and keeps URLs free of PII', async ({
    page
  }) => {
    await page.goto(`${BASE_URL}/services/`, { waitUntil: 'domcontentloaded' });
    await page.click('#botTrigger');
    await expect(page.locator('#aaChatbotWindow')).toHaveClass(/open/);

    await page.fill('#chatInput', 'autofill my name is Rohan Das, email rohan@example.com, website starter');
    await page.click('#chatSendBtn');
    await expect(page.locator('.chat-msg.bot').last()).toContainText('no fields were populated on this page', {
      timeout: 3000
    });

    // Clicking Go to Inquiry Form preserves only service, never name/email
    await page.locator('.msg-action-btn:has-text("Go to Inquiry Form")').click();
    await page.waitForURL(/#contact$/);
    expect(page.url()).toContain('service=Website+design+%26+development');
    expect(page.url()).not.toContain('Rohan');
    expect(page.url()).not.toContain('rohan@example.com');
  });

  test('Guided Assistant on homepage reports only populated fields, syncs budget aria-pressed, and checks validation before submit', async ({
    page
  }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.click('#botTrigger');
    await page.fill('#chatInput', 'autofill my name is Meera Rao, email meera@acme.in, crm growth tier');
    await page.click('#chatSendBtn');

    const lastBot = page.locator('.chat-msg.bot').last();
    await expect(lastBot).toContainText('Name, Email, Service, Overview, Budget Tier', { timeout: 3000 });
    await expect(page.locator('#userName')).toHaveValue('Meera Rao');
    await expect(page.locator('#userService')).toHaveValue('Custom CRM system');
    await expect(page.locator('#budgetInput')).toHaveValue('Growth / Custom');
    await expect(page.locator('.budget-pill[data-budget="Growth / Custom"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.budget-pill[data-budget="Starter / MVP"]')).toHaveAttribute('aria-pressed', 'false');

    // Clear name so form becomes incomplete; clicking Validate & Submit Form must NOT claim submission
    await page.fill('#userName', '');
    await lastBot.locator('button:has-text("Validate & Submit Form")').click();
    await expect(page.locator('#userName')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('.chat-msg.bot').last()).toContainText('fix the highlighted field');
  });

  test('WhatsApp button works cleanly from assistant on internal pages via wa.me popup', async ({ page }) => {
    await page.addInitScript(() => {
      window.__openedUrls = [];
      window.open = (url) => {
        window.__openedUrls.push(String(url));
        return null;
      };
    });
    await page.goto(`${BASE_URL}/pricing/`, { waitUntil: 'domcontentloaded' });
    await page.click('#botTrigger');
    await page.fill('#chatInput', 'autofill my name is Kiran, crm needed');
    await page.click('#chatSendBtn');
    await expect(page.locator('.msg-action-btn:has-text("Open WhatsApp Draft")')).toBeVisible({ timeout: 3000 });
    await page.click('.msg-action-btn:has-text("Open WhatsApp Draft")');

    const opened = await page.evaluate(() => window.__openedUrls);
    expect(opened.some((u) => u.startsWith('https://wa.me/917978991323?text='))).toBe(true);
    await expect(page.locator('.chat-msg.bot').last()).toContainText('Review and send');
  });

  test('conversion analytics funnel tracks clean metadata, deduplicates replays, and excludes PII', async ({
    page
  }) => {
    let calls = 0;
    await page.route('**/api/inquiries', async (route) => {
      calls++;
      await route.fulfill({
        status: calls === 1 ? 503 : 201,
        json: calls === 1 ? { error: 'retry' } : { ok: true, stored: true, notified: true }
      });
    });

    await page.addInitScript(() => {
      window.__funnelEvents = [];
      window.addEventListener('a2stacks:conversion', (e) => window.__funnelEvents.push(e.detail));
    });

    await page.goto(`${BASE_URL}/?utm_source=linkedin&utm_campaign=q4_launch&secret_email=leak@bad.com#pricing`, {
      waitUntil: 'domcontentloaded'
    });

    await page.click('a[data-track-cta="home_pricing_website"]');
    await page.fill('#userName', 'Test Studio Client');
    await page.fill('#userEmail', 'client@example.org');
    await page.fill('#userMessage', 'Need a five-page company website this month.');
    await page.waitForTimeout(2600);

    await page.click('#submitBtn');
    await expect(page.locator('#formStatusTitle')).toContainText('Temporarily unavailable');
    await page.click('#retrySubmitBtn');
    await expect(page.locator('#formStatusTitle')).toHaveText('Inquiry Received');

    const events = await page.evaluate(() => window.__funnelEvents);
    const names = events.map((e) => e.event);
    expect(names).toContain('cta_click');
    expect(names).toContain('service_select');
    expect(names).toContain('contact_form_start');
    expect(names).toContain('inquiry_attempt');
    expect(names).toContain('inquiry_failure');
    expect(names).toContain('inquiry_success');

    // contact_form_start & inquiry_success must each fire only once
    expect(events.filter((e) => e.event === 'contact_form_start')).toHaveLength(1);
    expect(events.filter((e) => e.event === 'inquiry_success')).toHaveLength(1);

    // Zero PII and strict UTM attribution on events
    const serialized = JSON.stringify(events);
    expect(serialized).not.toContain('Test Studio Client');
    expect(serialized).not.toContain('client@example.org');
    expect(serialized).not.toContain('leak@bad.com');
    expect(events.find((e) => e.event === 'inquiry_success').utm_source).toBe('linkedin');
  });
});
