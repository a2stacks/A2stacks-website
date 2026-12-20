import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const KEY_ROUTES = ['/', '/pricing/', '/services/', '/case-studies/'];

test.describe('Automated Axe-Core WCAG 2.2 AA Accessibility Checks', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://fonts.**', (route) => route.abort());
    await page.route('https://challenges.cloudflare.com/**', (route) => route.abort());
    await page.route('**/api/inquiry-config', (route) => route.fulfill({ json: { siteKey: '' } }));
  });

  for (const route of KEY_ROUTES) {
    for (const theme of ['dark', 'light']) {
      test(`${route} (${theme} theme) passes automated axe critical/serious checks`, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem('a2stacks_theme', t), theme);
        await page.goto(BASE_URL + route, { waitUntil: 'networkidle' });
        await page.waitForTimeout(200);

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        const severe = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
        expect(
          severe.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(',')).join(' | ')}`),
          `Axe severe violations on ${route} (${theme})`
        ).toEqual([]);
      });
    }
  }

  test('open Guided Assistant and mobile navigation drawer pass axe critical/serious checks', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => localStorage.setItem('a2stacks_theme', 'dark'));
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    await page.click('#botTrigger');
    await expect(page.locator('#aaChatbotWindow')).toHaveClass(/open/);
    await page.waitForTimeout(350);
    const botScan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const botSevere = botScan.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(botSevere.map((v) => v.id)).toEqual([]);

    await page.keyboard.press('Escape');
    await page.click('#menuToggle');
    await expect(page.locator('#mobileDrawer')).toHaveClass(/open/);
    await page.waitForTimeout(350);
    const drawerScan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const drawerSevere = drawerScan.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(drawerSevere.map((v) => v.id)).toEqual([]);
  });
});
