// Resumo curto de uma saída do bot. Uso: node tools/baseline/sum-bot.js out.json
const o = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8').replace(/^﻿/, ''));
for (const j of o.out) console.log(j.id.padEnd(6), String(Math.round(j.win * 100)).padStart(3) + '% · muro ' + String(Math.round(j.wallLeft * 100)).padStart(3) + '% · nível ' + j.maxTier.toFixed(1) + ' · onda ' + j.avgWave.toFixed(1) + (j.err ? ' ERR ' + j.firstErr : ''));
