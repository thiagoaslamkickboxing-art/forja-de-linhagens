// Verificação de tipos (TypeScript em modo checkJs) com linha de base.
// O código é JS comum concatenado; o tsc vê os arquivos de src/game.order.json num só escopo global (tsconfig.json).
// O código antigo tem ~90 avisos "de estilo" (textContent = número, propriedades criadas em tempo de execução).
// Eles ficam em tools/verify/tsc-baseline.json; este script só FALHA quando aparece um erro NOVO.
// Uso: npm run typecheck            → compara com a linha de base
//      npm run typecheck -- --update → aceita o estado atual como nova linha de base (depois de revisar!)
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const baseFile = path.join(__dirname, 'tsc-baseline.json');
const tsc = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc');
let outTxt = '';
try { outTxt = execFileSync(process.execPath, [tsc, '-p', 'tsconfig.json', '--pretty', 'false'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 }); }
catch (e) { outTxt = (e.stdout || '') + (e.stderr || ''); }
// chave sem linha/coluna (o código muda de lugar sem o erro mudar): arquivo|código|mensagem
const errs = [];
for (const ln of outTxt.split(/\r?\n/)) {
  const m = /^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(ln);
  if (m) errs.push({ key: `${m[1].replace(/\\/g, '/')}|${m[4]}|${m[5]}`, where: `${m[1]}:${m[2]}`, code: m[4], msg: m[5] });
}
const count = {}; for (const e of errs) count[e.key] = (count[e.key] || 0) + 1;
if (process.argv.includes('--update')) {
  fs.writeFileSync(baseFile, JSON.stringify(Object.fromEntries(Object.entries(count).sort()), null, 1) + '\n');
  console.log(`Linha de base atualizada: ${errs.length} avisos aceitos em ${path.relative(root, baseFile)}`);
  process.exit(0);
}
const base = fs.existsSync(baseFile) ? JSON.parse(fs.readFileSync(baseFile, 'utf8')) : {};
const seen = {}, fresh = [];
for (const e of errs) { seen[e.key] = (seen[e.key] || 0) + 1; if (seen[e.key] > (base[e.key] || 0)) fresh.push(e); }
const fixed = Object.keys(base).reduce((a, k) => a + Math.max(0, base[k] - (count[k] || 0)), 0);
if (fresh.length) {
  console.log(`TYPECHECK: ${fresh.length} erro(s) NOVO(s) (fora da linha de base):`);
  for (const e of fresh) console.log(`  ${e.where}  ${e.code}  ${e.msg}`);
  process.exitCode = 1;
} else console.log(`TYPECHECK OK: nenhum erro novo (${errs.length} avisos antigos na linha de base${fixed ? `, ${fixed} já corrigidos: rode com --update` : ''}).`);
