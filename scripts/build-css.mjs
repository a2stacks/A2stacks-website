import fs from 'node:fs';
import path from 'node:path';

function minifyCss(css) {
  // Preserve calc() expressions intact so + and - operators retain mandatory whitespace.
  const calcs = [];
  let out = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/calc\((?:[^()]+|\([^()]*\))*\)/g, (m) => {
    calcs.push(m.replace(/\s+/g, ' ').trim());
    return `__CALC_${calcs.length - 1}__`;
  });
  out = out
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
  return out.replace(/__CALC_(\d+)__/g, (_, i) => calcs[Number(i)]);
}

const cssParts = [
  'assets/css/tokens.css',
  'assets/css/base.css',
  'assets/css/components.css',
  'assets/css/layouts.css',
  'assets/css/responsive.css'
];

const combined = cssParts.map((p) => fs.readFileSync(path.resolve(p), 'utf8')).join('\n');
const minifiedMain = minifyCss(combined);
fs.writeFileSync(path.resolve('assets/style.css'), combined, 'utf8');
fs.writeFileSync(path.resolve('assets/style.min.css'), minifiedMain, 'utf8');

const subpageCss = fs.readFileSync(path.resolve('assets/subpage.css'), 'utf8');
const minifiedSubpage = minifyCss(subpageCss);
fs.writeFileSync(path.resolve('assets/subpage.min.css'), minifiedSubpage, 'utf8');

console.log(
  `Built assets/style.min.css (${(combined.length / 1024).toFixed(1)} KB -> ${(minifiedMain.length / 1024).toFixed(1)} KB)`
);
console.log(
  `Built assets/subpage.min.css (${(subpageCss.length / 1024).toFixed(1)} KB -> ${(minifiedSubpage.length / 1024).toFixed(1)} KB)`
);
