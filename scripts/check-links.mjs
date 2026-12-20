import fs from 'node:fs';
import path from 'node:path';

const ROUTES = new Set([
  '/',
  '/services',
  '/pricing',
  '/case-studies',
  '/insights',
  '/careers',
  '/web-development',
  '/ai-development',
  '/ai-agents',
  '/automation',
  '/enterprise-software',
  '/mobile-app-development',
  '/privacy-policy',
  '/terms'
]);

const htmlFiles = ['index.html', ...[...ROUTES].filter((r) => r !== '/').map((r) => `${r.slice(1)}/index.html`)];
const idsByRoute = new Map();

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const route = file === 'index.html' ? '/' : `/${path.dirname(file)}`;
  const ids = new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => m[1]));
  idsByRoute.set(route, ids);
}

const errors = [];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const currentRoute = file === 'index.html' ? '/' : `/${path.dirname(file)}`;

  for (const match of html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)) {
    const raw = match[1];
    if (
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.startsWith('mailto:') ||
      raw.startsWith('tel:') ||
      raw.startsWith('javascript:')
    ) {
      continue;
    }

    if (raw.startsWith('#')) {
      const targetId = raw.slice(1);
      if (targetId && !idsByRoute.get(currentRoute)?.has(targetId)) {
        errors.push(`${file}: missing same-page anchor #${targetId}`);
      }
      continue;
    }

    const [pathOnly, hashPart] = raw.split('#');
    const cleanPath = pathOnly.split('?')[0];
    if (!cleanPath.startsWith('/')) continue;

    const normalizedRoute = cleanPath.length > 1 && cleanPath.endsWith('/') ? cleanPath.slice(0, -1) : cleanPath;

    if (ROUTES.has(normalizedRoute)) {
      if (hashPart && !idsByRoute.get(normalizedRoute)?.has(hashPart)) {
        errors.push(`${file}: missing cross-page anchor ${normalizedRoute}#${hashPart}`);
      }
      continue;
    }

    const diskPath = path.resolve(cleanPath.slice(1));
    if (!fs.existsSync(diskPath)) {
      errors.push(`${file}: missing local asset or route ${cleanPath}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Internal link validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Validated all internal links, assets, and anchors cleanly across ${htmlFiles.length} HTML pages.`);
