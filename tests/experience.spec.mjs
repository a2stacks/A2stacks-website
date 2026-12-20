import { test, expect } from '@playwright/test';
const origin = 'http://127.0.0.1:4173';
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (r) =>
    r
      .request()
      .url()
      .startsWith(origin + '/')
      ? r.continue()
      : r.abort()
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
});
for (const [path, counts] of [
  ['/', [1, 1, 1, 1, 4]],
  ['/services/', [2, 3, 2, 1, 8]]
]) {
  test('Service selection on ' + path, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(origin + path);
    const group = page.getByRole('group', { name: 'Filter services' });
    for (const [i, name] of ['Web', 'Business', 'AI', 'Mobile', 'All'].entries()) {
      const button = group.getByRole('button', { name, exact: true });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('article[data-category]:visible')).toHaveCount(counts[i]);
      await expect(group.getByRole('status')).toContainText(String(counts[i]));
    }
  });
}
test('Static rendering and scenario selection', async ({ page }) => {
  await page.goto(origin);
  await expect(page.locator('#assembly.ready')).toBeVisible();
  await expect(page.locator('.pause-scene')).toBeHidden();
  await page.locator('.flow-switch button').last().click();
  await expect(page.locator('.flow-demo ol')).not.toContainText('Project brief');
  await expect(page.locator('.flow-title')).toContainText('03');
});
test('Unavailable canvas keeps illustration and links', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto(origin);
  await expect(page.locator('.still')).toBeVisible();
  await expect(page.locator('.hero-actions a').first()).toBeVisible();
  await expect(page.locator('.pause-scene')).toBeHidden();
});
test('Motion can be paused and resumed', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { value: 8 }));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(origin);
  const button = page.locator('.pause-scene');
  await button.click();
  await expect(button).toHaveText('Play motion');
  await button.click();
  await expect(button).toHaveText('Pause motion');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(button).toBeHidden();
});

test('Independent work expands with the keyboard', async ({ page }) => {
  await page.goto(origin);
  const work = page.locator('.work-index');
  await expect(work.locator('.work-row:visible')).toHaveCount(2);
  await work.locator('summary').press('Enter');
  await expect(work.locator('.work-row:visible')).toHaveCount(6);
  await work.locator('summary').press('Space');
  await expect(work.locator('.work-row:visible')).toHaveCount(2);
});
