// Lista os nomes de let/const/var do topo do script principal (usado pelo snapshot de dados do smoke.js).
// Uso: node tools/verify/list-globals.js <arquivo.js|index.html> > tools/verify/globals.json
const fs = require('fs');
let src = fs.readFileSync(process.argv[2], 'utf8');
if (/\.html$/.test(process.argv[2])) { const a = src.lastIndexOf('<script>'), b = src.lastIndexOf('</script>'); src = src.slice(a + 8, b); }
const names = new Set();
for (const line of src.split('\n')) {
  const m = /^(?:const|let|var)\s+(.*)$/.exec(line);
  if (!m) continue;
  // nomes simples no início e depois de vírgulas no nível zero de aninhamento
  let depth = 0, cur = '', parts = [];
  for (const ch of m[1]) { if ('([{'.includes(ch)) depth++; else if (')]}'.includes(ch)) depth--; if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch; if (ch === ';' && depth === 0) break; }
  parts.push(cur);
  for (const p of parts) { const n = /^\s*([A-Za-z_$][\w$]*)\s*(=|;|$)/.exec(p); if (n) names.add(n[1]); }
}
console.log(JSON.stringify([...names]));
