import { test, expect } from '@playwright/test';
import { readdirSync, existsSync } from 'node:fs';
const base = 'http://127.0.0.1:4173';
const routes = [
  '/',
  ...readdirSync('.')
    .filter((name) => existsSync(name + '/index.html') && name !== 'scratch')
    .map((name) => '/' + name)
];
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (r) =>
    r
      .request()
      .url()
      .startsWith(base + '/')
      ? r.continue()
      : r.abort()
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
});
for (const colorScheme of ['light', 'dark']) {
  test('routes, links, responsive layout and axe in ' + colorScheme, async ({ page }) => {
    test.setTimeout(180000);
    await page.emulateMedia({ colorScheme });
    const ids = new Map(),
      links = [];
    for (const route of routes) {
      await page.goto(base + route);
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('footer a[href^="mailto:"]')).toHaveCount(3);
      ids.set(route, await page.locator('[id]').evaluateAll((nodes) => nodes.map((n) => n.id)));
      links.push(...(await page.locator('a[href]').evaluateAll((nodes) => nodes.map((n) => n.href))));
      await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
      for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: width === 768 ? 390 : 900 });
        const bad = await page.evaluate(() =>
          [...document.querySelectorAll('main h1,main h2,main h3,main button,.nav,.service-card,footer a')]
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return (
                r.width &&
                (r.left < -2 || r.right > innerWidth + 2 || (e.clientWidth && e.scrollWidth > e.clientWidth + 4))
              );
            })
            .map((e) => e.className)
        );
        expect.soft(bad, route + ' at ' + width).toEqual([]);
        expect
          .soft(await page.evaluate(() => document.documentElement.scrollWidth), route)
          .toBeLessThanOrEqual(width + 1);
        if (width === 1280 || (width === 390 && route === '/')) {
          const issues = await page.evaluate(async () =>
            (
              await window.axe.run({
                runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
              })
            ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)])
          );
          expect.soft(issues, route + ' at ' + width).toEqual([]);
        }
      }
    }
    for (const href of new Set(links)) {
      const url = new URL(href);
      if (url.origin !== base) continue;
      const path = url.pathname.replace(/\/$/, '') || '/';
      if (!ids.has(path)) {
        expect.soft(existsSync('.' + path), href).toBe(true);
        continue;
      }
      if (url.hash) expect.soft(ids.get(path), href).toContain(url.hash.slice(1));
    }
  });
}
test('keyboard navigation and theme persistence across pages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/services/');
  await expect(page.locator('#navLinks [aria-current=page]')).toHaveText('Services');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.locator('#menuToggle').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#drawerClose')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('.drawer-phone')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menuToggle')).toBeFocused();
  await page.click('#themeToggle');
  const theme = await page.locator('html').getAttribute('data-theme');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await page.goto(base + '/?service=AI%20chatbot#contact');
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await expect(page.locator('#userService')).toHaveValue('AI chatbot');
  await page.locator('.budget-pill').nth(1).click();
  await expect(page.locator('.budget-pill[aria-pressed=true]')).toHaveCount(1);
  await expect(page.locator('.budget-pill').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#chooseWhatsAppBtn').click();
  await expect(page.locator('#chooseWhatsAppBtn')).toHaveAttribute('aria-pressed', 'true');
});
test('assistant clears quick actions, opens and restores keyboard focus', async ({ page }) => {
  await page.goto(base);
  for (const [width, height] of [
    [320, 640],
    [768, 390],
    [1280, 800]
  ]) {
    await page.setViewportSize({ width, height });
    const trigger = page.locator('#botTrigger');
    const box = await trigger.boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    const cta = await page.locator('.mobile-dock-cta').boundingBox();
    if (cta) expect(cta.x + cta.width).toBeLessThanOrEqual(box.x);
    await trigger.click();
    await expect(page.locator('#chatInput')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }
});
test('primary links survive disabled scripting', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  await page.route('**/*', (r) =>
    r
      .request()
      .url()
      .startsWith(base + '/')
      ? r.continue()
      : r.abort()
  );
  await page.goto(base + '/careers/');
  await expect(page.locator('.fallback-links a[href="/services"]')).toBeVisible();
  await expect(page.locator('main h1')).toBeVisible();
  await page.close();
});

test('architecture demo, CADLAB and compact layout at 200 percent equivalent', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 400 });
  await page.goto(base);
  for (const [label, copy] of [
    ['AI agent', 'Knowledge search'],
    ['CRM', 'Assignment'],
    ['Website', 'Secure API']
  ]) {
    const button = page.locator('.flow-switch').getByRole('button', { name: label });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.flow-demo ol')).toContainText(copy);
  }
  for (const view of ['metrics', 'tech', 'overview']) {
    const tab = page.locator('[data-mock-view="' + view + '"]');
    await tab.click();
    await expect(tab).toHaveAttribute('aria-pressed', 'true');
  }
  await expect(page.locator('#cadlabMockup a[href^="https://cadlab.co.in"]').first()).toBeVisible();
});
