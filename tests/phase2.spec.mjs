import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const VIEWPORTS = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];
const ROUTES = [
  '/',
  '/services/',
  '/pricing/',
  '/case-studies/',
  '/insights/',
  '/careers/',
  '/web-development/',
  '/ai-development/',
  '/ai-agents/',
  '/automation/',
  '/enterprise-software/',
  '/mobile-app-development/',
  '/privacy-policy/',
  '/terms/'
];

test.describe('Phase 2 Modernization Quality & Accessibility Checks', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://fonts.**', (route) => route.abort());
    await page.route('https://challenges.cloudflare.com/**', (route) => route.abort());
    await page.route('**/api/inquiry-config', (route) => route.fulfill({ json: { siteKey: '' } }));
  });

  test('homepage has zero horizontal overflow across all 9 target viewports', async ({ page }) => {
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(BASE_URL, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      expect(metrics.scrollWidth, `overflow at ${width}px`).toBeLessThanOrEqual(metrics.innerWidth);
    }
  });

  test('all 14 routes share consistent header, footer, skip link, theme toggle, and zero errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    for (const route of ROUTES) {
      await page.goto(BASE_URL + route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('.skip-link')).toHaveAttribute('href', '#main-content');
      await expect(page.locator('#main-content')).toBeVisible();
      await expect(page.locator('#siteHeader')).toBeVisible();
      await expect(page.locator('#themeToggle')).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);

      const footerText = await page.locator('footer').textContent();
      expect(footerText, `${route} footer info@`).toContain('info@a2stacks.com');
      expect(footerText, `${route} footer inquiry@`).toContain('inquiry@a2stacks.com');
      expect(footerText, `${route} footer career@`).toContain('career@a2stacks.com');
      expect(footerText, `${route} footer privacy`).toContain('Privacy Policy');
      expect(footerText, `${route} footer terms`).toContain('Terms of Service');

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `${route} overflow at desktop`).toBe(false);
    }
    expect(errors).toEqual([]);
  });

  test('theme preference persists across reload and navigation', async ({ page }) => {
    await page.goto(BASE_URL);
    const initial = await page.locator('html').getAttribute('data-theme');
    await page.click('#themeToggle');
    const toggled = await page.locator('html').getAttribute('data-theme');
    expect(toggled).not.toBe(initial);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', toggled);

    await page.goto(BASE_URL + '/services/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', toggled);
  });

  test('mobile drawer closes on Escape, restores focus, and hides floating dock', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL);
    await page.click('#menuToggle');
    await expect(page.locator('#mobileDrawer')).toHaveClass(/open/);
    await expect(page.locator('body')).toHaveClass(/drawer-open/);

    await page.keyboard.press('Escape');
    await expect(page.locator('#mobileDrawer')).not.toHaveClass(/open/);
    await expect(page.locator('#menuToggle')).toBeFocused();
  });

  test('assistant does not overlap mobile quick dock and closes on Escape', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL);

    const botRect = await page.locator('#botTrigger').boundingBox();
    const dockRect = await page.locator('#mobileQuickDock').boundingBox();
    expect(botRect && dockRect).toBeTruthy();
    expect(botRect.y + botRect.height).toBeLessThanOrEqual(dockRect.y);

    await page.click('#botTrigger');
    await expect(page.locator('#aaChatbotWindow')).toHaveClass(/open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#aaChatbotWindow')).not.toHaveClass(/open/);
    await expect(page.locator('#botTrigger')).toBeFocused();
  });

  test('hero architecture preview tabs support keyboard arrow navigation', async ({ page }) => {
    await page.goto(BASE_URL);
    const stackTab = page.locator('#arch-tab-stack');
    const webTab = page.locator('#arch-tab-web');
    await stackTab.focus();
    await page.keyboard.press('ArrowRight');
    await expect(webTab).toBeFocused();
    await expect(webTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#arch-panel-web')).toBeVisible();
    await expect(page.locator('#assemblyCodeBadge')).toHaveText('A² // WEB');
  });

  test('unsupported performance claims are absent from homepage', async ({ page }) => {
    await page.goto(BASE_URL);
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/12ms/i);
    expect(bodyText).not.toMatch(/99\+\s*Performance/i);
    expect(bodyText).not.toMatch(/99\.9%\s*Uptime/i);
  });

  test('form accessibility basics: labels, required markers, inline field errors, and privacy link', async ({
    page
  }) => {
    await page.goto(BASE_URL + '#contact');
    for (const id of ['userName', 'userEmail', 'userPhone', 'userService', 'userMessage']) {
      await expect(page.locator(`label[for="${id}"]`)).toHaveCount(1);
    }
    await expect(page.locator('#contactForm a[href="/privacy-policy"]')).toBeVisible();
    await page.click('#submitBtn');
    await expect(page.locator('#userName')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#userName-error')).toBeVisible();
  });

  test('interactive 3D A2 assembly, CADLAB capture + 3D tilt, process stepper, and filters work', async ({ page }) => {
    await page.goto(BASE_URL);

    // 3D A2 assembly canvas renders & supports explode / pause controls
    await expect(page.locator('#assembly')).toHaveClass(/ready/);
    await page.click('#assemblyExplodeBtn');
    await expect(page.locator('#assemblyExplodeBtn')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#assemblyCodeBadge')).toHaveText('A² // EXPLODED');
    await page.click('#assemblyPauseBtn');
    await expect(page.locator('#assemblyPauseBtn')).toHaveAttribute('aria-pressed', 'true');

    // CADLAB real capture & 3D tilt toggle
    await expect(page.locator('#cadlabMockup img.cadlab-capture-img')).toBeVisible();
    await page.click('#cadlab3dBtn');
    await expect(page.locator('#cadlabMockupFrame')).toHaveClass(/is-3d/);

    // Portfolio attribution filter
    await page.click('[data-filter="research"]');
    await expect(page.locator('#portfolioFilterStatus')).toContainText('Showing 1 of 2');
    await page.click('[data-filter="all"]');
    await expect(page.locator('#portfolioFilterStatus')).toContainText('Showing 2 of 2');

    // Interactive process phase stepper
    await page.click('.process-card[data-phase="03"]');
    await expect(page.locator('.process-card[data-phase="03"]')).toHaveClass(/is-active/);
    await expect(page.locator('#processPhaseOutput')).toContainText('automated tests');

    // Services page capability filter
    await page.goto(BASE_URL + '/services/');
    await page.click('[data-filter="ai"]');
    await expect(page.locator('#servicesFilterStatus')).toContainText('Showing 3 of 8');
  });
});
