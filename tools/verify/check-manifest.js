// Compara dist/asset-manifest.json com um asset-manifest gerado pelo script antigo (generate-assets.ps1).
// Uso: node tools/verify/check-manifest.js <asset-manifest-antigo.json>
// Esperado: mesmos recursos (img, música, vídeo, fontes) com o mesmo hash/tamanho/pacote/reino;
// muda só o núcleo: index.html e os scripts/CSS soltos viram assets/<nome>-<hash>.
const fs = require('fs'), path = require('path');
const load = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const A = load(process.argv[2]), B = load(path.join(__dirname, '..', '..', 'dist', 'asset-manifest.json'));
const mapA = new Map(A.files.map(f => [f.path, f])), mapB = new Map(B.files.map(f => [f.path, f]));
const OLD_CORE = new Set(['index.html', 'audio-manager.js', 'tutorial.js', 'asset-manager.js', 'firebase-cloud.js', 'css/fonts.css', 'css/theme.css', 'manifest.webmanifest']);
let bad = 0;
const onlyA = [...mapA.keys()].filter(p => !mapB.has(p)), onlyB = [...mapB.keys()].filter(p => !mapA.has(p));
const diff = [...mapA.keys()].filter(p => mapB.has(p) && !OLD_CORE.has(p)).filter(p => {
  const a = mapA.get(p), b = mapB.get(p);
  return a.hash !== b.hash || a.size !== b.size || a.pack !== b.pack || (a.realm || '') !== (b.realm || '');
});
console.log(`antigo: ${A.files.length} arquivos · novo: ${B.files.length} arquivos`);
console.log('só no antigo:', onlyA.join(', ') || '—');
console.log('só no novo:  ', onlyB.join(', ') || '—');
const unexpectedA = onlyA.filter(p => !OLD_CORE.has(p)), unexpectedB = onlyB.filter(p => !/^assets\//.test(p));
if (unexpectedA.length || unexpectedB.length) { bad++; console.log('INESPERADO:', unexpectedA, unexpectedB); }
if (diff.length) { bad++; console.log('recursos com hash/tamanho/pacote diferentes:', diff); }
const same = [...mapA.keys()].filter(p => mapB.has(p) && !OLD_CORE.has(p)).length;
console.log(`recursos em comum conferidos (hash, tamanho, pacote, reino): ${same}, diferentes: ${diff.length}`);
for (const k of ['essential', 'complete']) {
  const ca = A.files.filter(f => f.pack === k && !OLD_CORE.has(f.path)).length, cb = B.files.filter(f => f.pack === k && !/^assets\//.test(f.path) && f.path !== 'index.html' && f.path !== 'manifest.webmanifest').length;
  console.log(`  pacote ${k}: antigo ${ca} · novo ${cb} (sem contar o núcleo)`);
}
console.log(bad ? 'RESULTADO: DIFERENTE' : 'RESULTADO: OK (só o núcleo mudou de nome, como esperado)');
process.exitCode = bad ? 1 : 0;
