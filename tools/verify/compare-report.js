// Compara dois report.json do smoke.js: etapas, logs, snapshot de dados (232 globais) e save final.
// Uso: node tools/verify/compare-report.js <A/report.json> <B/report.json>
const fs = require('fs');
const [a, b] = process.argv.slice(2).map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
let bad = 0;
const sa = a.steps.map(s => s.name + ':' + s.ok).join('\n'), sb = b.steps.map(s => s.name + ':' + s.ok).join('\n');
if (sa !== sb) { bad++; console.log('ETAPAS diferentes\nA:\n' + sa + '\nB:\n' + sb); }
if (b.steps.some(s => !s.ok)) { bad++; console.log('B tem etapas com falha'); }
if (b.logs.length) { bad++; console.log('B tem logs de erro/aviso:', b.logs); }
const keys = new Set([...Object.keys(a.snapshot), ...Object.keys(b.snapshot)]);
// Caches de imagem são preenchidos na ordem em que os arquivos terminam de carregar: compara o conjunto, não a ordem.
const CACHES = new Set(['IMG', 'FXIMG', 'MIMG', 'RIMG_TRY', 'ART_CACHE', 'BG_CACHE']);
const sorted = s => { try { const o = JSON.parse(s); return JSON.stringify(o && typeof o === 'object' && !Array.isArray(o) ? Object.keys(o).sort().map(k => [k, o[k]]) : o); } catch (e) { return s; } };
const dif = [...keys].filter(k => a.snapshot[k] !== b.snapshot[k] && !(CACHES.has(k) && sorted(a.snapshot[k]) === sorted(b.snapshot[k])));
console.log(`snapshot: ${keys.size} globais, ${dif.length} diferentes${dif.length ? ': ' + dif.join(', ') : ''}`);
if (dif.length) bad++;
const fn = Object.values(a.snapshot).filter(v => /^"?fn:/.test(v)).length;
console.log(`  (inclui ${fn} globais que guardam funções, comparadas pelo código-fonte)`);
if (a.save && b.save) {
  const ks = new Set([...Object.keys(a.save), ...Object.keys(b.save)]);
  // carimbos de tempo (epoch em ms) dependem de quantos quadros o teste rodou esperando o menu: viram "T"
  const noTs = s => (s || '').replace(/\b1[67]\d{11}\b/g, 'T');
  const d = [...ks].filter(k => noTs(a.save[k]) !== noTs(b.save[k]));
  console.log(`save final (localStorage): ${ks.size} chaves, ${d.length} diferentes${d.length ? ': ' + d.join(', ') : ''}`);
  if (d.length) bad++;
}
console.log(bad ? 'RESULTADO: DIFERENTE' : 'RESULTADO: IDÊNTICO');
process.exitCode = bad ? 1 : 0;
