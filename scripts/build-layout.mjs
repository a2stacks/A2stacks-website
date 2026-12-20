import fs from 'node:fs';
// Only the marked regions are generated. Each page owns its head and main content.
const partial = (name) =>
  fs
    .readFileSync('partials/' + name + '.html', 'utf8')
    .trim()
    .replaceAll('\r\n', '\n');
const services = [
  'ai-agents',
  'ai-development',
  'automation',
  'enterprise-software',
  'mobile-app-development',
  'web-development'
];
for (const slug of [
  '',
  ...fs.readdirSync('.').filter((d) => fs.existsSync(d + '/index.html') && !['scratch', 'node_modules'].includes(d))
]) {
  const file = slug ? slug + '/index.html' : 'index.html';
  let page = fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  for (const part of ['header', 'footer']) {
    const start = '<!-- shared ' + part + ' -->',
      end = '<!-- end ' + part + ' -->';
    if (!page.includes(start) || !page.includes(end)) throw Error('Missing region in ' + file);
    let html = partial(part);
    if (slug) html = html.replace(/href="#(?!top")/g, 'href="/#').replaceAll('href="#top"', 'href="/"');
    if (part === 'header') {
      const ancestor = services.includes(slug);
      html = html.replaceAll(
        'href="/' + (ancestor ? 'services' : slug) + '"',
        'aria-current="' + (ancestor ? 'location' : 'page') + '" href="/' + (ancestor ? 'services' : slug) + '"'
      );
    }
    page = page.slice(0, page.indexOf(start)) + start + '\n  ' + html + '\n  ' + page.slice(page.indexOf(end));
  }
  fs.writeFileSync(file, page);
}
