// Resume e compara saídas do bot (RAW=1). Uso: node tools/baseline/compare-bot.js a.json [b.json]
const fs = require('fs');
const load = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const a = load(process.argv[2]);
for (const j of a.out) console.log(j.id.padEnd(6), 'n', j.n, 'err', j.err, 'win', (j.win * 100).toFixed(0) + '%', 'onda', j.avgWave.toFixed(2), 'nível', j.maxTier.toFixed(2), j.firstErr || '');
console.log('pageErrors', JSON.stringify(a.pageErrors));
if (process.argv[3]) {
  const b = load(process.argv[3]);
  let diff = 0;
  a.out.forEach((j, i) => {
    const k = b.out[i];
    const ra = JSON.stringify(j.runs), rb = JSON.stringify(k && k.runs);
    if (!k || j.id !== k.id || ra !== rb) { diff++; console.log('DIFERENTE:', j.id); }
  });
  if (JSON.stringify(a.pageErrors) !== JSON.stringify(b.pageErrors)) { diff++; console.log('DIFERENTE: pageErrors'); }
  console.log(diff ? `RESULTADO: ${diff} job(s) diferentes` : 'RESULTADO: IDÊNTICO (todas as partidas, partida a partida)');
  process.exitCode = diff ? 1 : 0;
}
