import { chromium } from 'playwright';
import fs from 'node:fs';
if (!/^[a-z0-9_-]+$/i.test(process.argv[2] || '')) throw new Error('Provide a capture folder name');
const dir = 'scratch/' + process.argv[2];
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const routes = ['', ...fs.readdirSync('.').filter((d) => fs.existsSync(d + '/index.html'))];
const data = [];
try {
  const widths = [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1366, 768],
    [1440, 900],
    [1920, 1080]
  ];
  await Promise.all(
    [0, 1, 2].map(async () => {
      while (widths.length) {
        const [width, height] = widths.shift();
        const p = await b.newPage({ viewport: { width, height }, colorScheme: 'dark', reducedMotion: 'reduce' });
        await p.route('**/*', (r) =>
          r.request().url().startsWith('http://127.0.0.1:4173/') ? r.continue() : r.abort()
        );
        for (const route of routes) {
          await p.goto('http://127.0.0.1:4173/' + route);
          await p.addStyleTag({
            content:
              '*{animation:none!important;transition:none!important;scroll-behavior:auto!important}#istClock{visibility:hidden}'
          });
          await p.evaluate(async () =>
            Promise.all(
              [...document.images].map((i) => {
                i.loading = 'eager';
                return i.decode().catch(() => {});
              })
            )
          );
          const result = await p.evaluate(() => ({
            load: performance.getEntriesByType('navigation')[0].loadEventEnd,
            bytes: [...performance.getEntriesByType('resource'), ...performance.getEntriesByType('navigation')].reduce(
              (s, r) => s + r.encodedBodySize,
              0
            ),
            overflow: document.documentElement.scrollWidth - innerWidth,
            heading: document.querySelector('h1').innerText,
            sections: [...document.querySelectorAll('main h2')].map((h) => h.innerText)
          }));
          data.push({ route, width, ...result });
          const path = dir + '/' + (route || 'home') + '-' + width;
          await p.screenshot({ path: path + '.jpg', quality: 70, fullPage: true });
          if (!route) await p.screenshot({ path: path + '-hero.jpg', quality: 85 });
        }
        await p.close();
      }
    })
  );
  fs.writeFileSync(dir + '/metrics.json', JSON.stringify(data));
  console.log(data.length, data.filter((r) => r.overflow > 1).length);
} finally {
  await b.close();
}
