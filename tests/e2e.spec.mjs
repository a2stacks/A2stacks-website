import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4173';

test.describe('A2Stacks Website Critical User Journeys', () => {
  test('loads homepage with zero uncaught JS errors and initializes footer', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('h1')).toContainText('Software built to');
    await expect(page.locator('#currentYear')).toHaveText(String(new Date().getFullYear()));
    await expect(page.locator('#istClock')).toContainText('IST');
    expect(errors).toEqual([]);
  });

  test('toggles light and dark themes cleanly', async ({ page }) => {
    await page.goto(BASE_URL);
    const html = page.locator('html');
    const initial = await html.getAttribute('data-theme');

    await page.click('#themeToggle');
    const toggled = await html.getAttribute('data-theme');
    expect(toggled).not.toBe(initial);
  });

  test('opens and closes the Guided Assistant chatbot', async ({ page }) => {
    await page.goto(BASE_URL);
    const chatWin = page.locator('#aaChatbotWindow');

    await page.click('#botTrigger');
    await expect(chatWin).toHaveClass(/open/);

    await page.click('#chatCloseBtn');
    await expect(chatWin).not.toHaveClass(/open/);
  });

  test('FAQ accordion expands on click', async ({ page }) => {
    await page.goto(BASE_URL);
    const firstTrigger = page.locator('.faq-trigger').first();
    await firstTrigger.click();
    await expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');
  });

  test('CADLAB preview tabs switch without errors', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.click('[data-mock-view="metrics"]');
    await expect(page.locator('#cadlabMockup')).toContainText('Semantic HTML5');
  });

  test('mobile viewport (390px) has no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
});
