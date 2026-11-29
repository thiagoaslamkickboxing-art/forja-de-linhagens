// Confere que o CSS do build é a concatenação fiel de src/styles (fonts → base → theme),
// mudando apenas os url() de /fonts e /img para relativos. Uso: node tools/verify/check-css.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const css = fs.readdirSync(path.join(root, 'dist', 'assets')).filter(f => f.endsWith('.css'));
if (css.length !== 1) { console.log('esperava 1 CSS em dist/assets, achei', css); process.exit(1); }
const built = fs.readFileSync(path.join(root, 'dist', 'assets', css[0]), 'utf8');
const norm = s => s.replace(/url\("?\.\.\/(fonts|img)\//g, 'url("/$1/').replace(/\s+/g, ' ').trim();
const src = ['fonts', 'base', 'theme'].map(n => fs.readFileSync(path.join(root, 'src', 'styles', n + '.css'), 'utf8')).join('\n');
const a = norm(src), b = norm(built);
if (a === b) { console.log(`CSS OK: ${css[0]} = fonts + base + theme (ignorando só espaços e url relativos)`); process.exit(0); }
let i = 0; while (a[i] === b[i]) i++;
console.log('CSS DIFERENTE na posição', i, '\nfonte:', a.slice(i - 80, i + 120), '\nbuild:', b.slice(i - 80, i + 120));
process.exit(1);
