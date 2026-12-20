import fs from 'node:fs';
import path from 'node:path';

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>~])\s*/g, '$1')
    .replace(/: +/g, ':')
    .replace(/;}/g, '}')
    .trim();
}

const cssParts = [
  'assets/css/base.css',
  'assets/css/layouts.css',
  'assets/css/components.css',
  'assets/css/animations.css',
  'assets/css/responsive.css'
];

const combined = cssParts.map((p) => fs.readFileSync(path.resolve(p), 'utf8')).join('\n');
const minifiedMain = minifyCss(combined);
fs.writeFileSync(path.resolve('assets/style.min.css'), minifiedMain, 'utf8');

const subpageCss = ['assets/subpage.css', 'assets/css/system.css']
  .map((file) => fs.readFileSync(file, 'utf8'))
  .join('\n');
const minifiedSubpage = minifyCss(subpageCss);
fs.writeFileSync(path.resolve('assets/subpage.min.css'), minifiedSubpage, 'utf8');

console.log(
  `Built assets/style.min.css (${(combined.length / 1024).toFixed(1)} KB -> ${(minifiedMain.length / 1024).toFixed(1)} KB)`
);
console.log(
  `Built assets/subpage.min.css (${(subpageCss.length / 1024).toFixed(1)} KB -> ${(minifiedSubpage.length / 1024).toFixed(1)} KB)`
);
