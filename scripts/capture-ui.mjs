import { chromium } from 'playwright';
import fs from 'node:fs';
const label = process.argv[2] || 'review';
if (!/^[a-zA-Z0-9_-]+$/.test(label)) throw Error('Use a simple capture label');
const dir = 'scratch/' + label;
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
try {
  await Promise.all(
    [390, 768, 1440].map(async (width) => {
      for (const colorScheme of ['dark', 'light']) {
        const p = await b.newPage({
          viewport: { width, height: width === 768 ? 1024 : 900 },
          colorScheme,
          reducedMotion: 'reduce'
        });
        await p.route('**/*', (r) =>
          r.request().url().startsWith('http://127.0.0.1:4188/') ? r.continue() : r.abort()
        );
        for (const route of ['', 'services/', 'case-studies/']) {
          await p.goto('http://127.0.0.1:4188/' + route);
          await p.addStyleTag({
            content:
              '*{animation:none!important;transition:none!important;scroll-behavior:auto!important}.reveal{opacity:1!important;transform:none!important}#istClock{visibility:hidden}'
          });
          await p.evaluate(() => document.querySelectorAll('img').forEach((i) => (i.loading = 'eager')));
          await p.waitForTimeout(300);
          const shot = async (name, loc = p, fullPage = false) =>
            loc.screenshot({
              path: dir + '/' + width + '-' + colorScheme + '-' + name + '.jpg',
              quality: 75,
              fullPage,
              timeout: 4000
            });
          if (route) {
            await shot(route.split('/')[0], p, true);
            continue;
          }
          console.log(
            width,
            colorScheme,
            await p.evaluate(() => [
              performance.getEntriesByType('navigation')[0].loadEventEnd,
              performance.getEntriesByType('resource').reduce((s, r) => s + r.encodedBodySize, 0) +
                performance.getEntriesByType('navigation')[0].encodedBodySize
            ])
          );
          await shot('hero');
          await shot('home', p, true);
          await shot('contact', p.locator('form').first());
          await shot('footer', p.locator('footer').last());
          await p.evaluate(() => scrollTo(0, 0));
          await p.locator('#botTrigger').evaluate((e) => e.click());
          await shot('chat');
          await p.locator('#chatCloseBtn').evaluate((e) => e.click());
          if (width < 1000) {
            await p.locator('#menuToggle').evaluate((e) => e.click());
            await shot('drawer');
          }
        }
        await p.close();
      }
    })
  );
} finally {
  await b.close();
}
