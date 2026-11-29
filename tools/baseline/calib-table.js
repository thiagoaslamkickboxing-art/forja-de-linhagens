// Tabela de calibração: vitória (muro restante, nível máx. de fusão) por reino/fase e nível de carta.
// Uso: node tools/baseline/calib-table.js <saida-do-bot.json> [outra.json para comparar]
const fs = require('fs');
const load = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const fmt = j => j ? `${String(Math.round(j.win * 100)).padStart(3)}% m${String(Math.round(j.wallLeft * 100)).padStart(3)} n${j.maxTier.toFixed(1)}` : '-';
const A = load(process.argv[2]), B = process.argv[3] ? load(process.argv[3]) : null;
const by = o => { const t = {}; for (const j of o.out) { const [lv, rs] = j.id.split('_'); (t[rs] = t[rs] || {})[lv] = j; } return t; };
const ta = by(A), tb = B ? by(B) : null;
const lvs = [...new Set(A.out.map(j => j.id.split('_')[0]))];
console.log('fase    ' + lvs.map(l => ('cartas ' + l).padEnd(B ? 34 : 20)).join(''));
for (const rs of Object.keys(ta)) console.log(rs.padEnd(8) + lvs.map(l => (fmt(ta[rs][l]) + (tb ? ' → ' + fmt(tb[rs] && tb[rs][l]).trim() : '')).padEnd(B ? 34 : 20)).join(''));
const err = A.out.reduce((a, j) => a + j.err, 0); if (err) console.log('ERROS:', err, A.out.find(j => j.firstErr).firstErr);
