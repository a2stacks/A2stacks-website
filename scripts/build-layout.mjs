import fs from 'node:fs';
import path from 'node:path';

const loadPartial = (name) => fs.readFileSync(path.resolve('partials', name), 'utf8').trim();

const partials = {
  header: loadPartial('header.html'),
  drawer: loadPartial('drawer.html'),
  'hero-contours': loadPartial('hero-contours.html'),
  footer: loadPartial('footer.html'),
  chatbot: loadPartial('chatbot.html'),
  'mobile-dock': loadPartial('mobile-dock.html')
};

const pages = [
  { file: 'index.html', active: 'home', isHome: true },
  { file: 'services/index.html', active: 'services', isHome: false },
  { file: 'pricing/index.html', active: 'pricing', isHome: false },
  { file: 'case-studies/index.html', active: 'cases', isHome: false },
  { file: 'insights/index.html', active: 'insights', isHome: false },
  { file: 'careers/index.html', active: 'careers', isHome: false },
  { file: 'web-development/index.html', active: 'services', isHome: false },
  { file: 'ai-development/index.html', active: 'services', isHome: false },
  { file: 'ai-agents/index.html', active: 'services', isHome: false },
  { file: 'automation/index.html', active: 'services', isHome: false },
  { file: 'enterprise-software/index.html', active: 'services', isHome: false },
  { file: 'mobile-app-development/index.html', active: 'services', isHome: false },
  { file: 'privacy-policy/index.html', active: '', isHome: false },
  { file: 'terms/index.html', active: '', isHome: false }
];

function renderPartial(template, page) {
  const keys = ['HOME', 'SERVICES', 'PRICING', 'CASES', 'INSIGHTS', 'CAREERS'];
  let out = template
    .replaceAll('{{HOME_HREF}}', page.isHome ? '#siteHeader' : '/')
    .replaceAll('{{CONTACT_HREF}}', page.isHome ? '#contact' : '/#contact');

  for (const k of keys) {
    const isActive = page.active === k.toLowerCase();
    out = out
      .replaceAll(`{{ACTIVE_${k}}}`, isActive ? ' active' : '')
      .replaceAll(`{{CURRENT_${k}}}`, isActive ? ' aria-current="page"' : '');
  }
  return out;
}

let updated = 0;
for (const page of pages) {
  const fullPath = path.resolve(page.file);
  let html = fs.readFileSync(fullPath, 'utf8');
  let changed = false;

  for (const [name, template] of Object.entries(partials)) {
    const pattern = new RegExp(`<!-- @partial:${name} -->[\\s\\S]*?<!-- @end:${name} -->`, 'g');
    const rendered = `<!-- @partial:${name} -->\n${renderPartial(template, page)}\n<!-- @end:${name} -->`;
    if (pattern.test(html)) {
      html = html.replace(pattern, rendered);
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(fullPath, html, 'utf8');
    updated++;
  }
}

console.log(`Built shared static layout partials across ${updated} HTML pages.`);
