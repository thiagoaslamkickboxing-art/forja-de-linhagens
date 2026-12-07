// Benchmark de nível 4 (Fase B): cada herói de nível 4 sozinho, 5 cópias Lendárias na fileira da frente,
// sem invocar nem fundir, no Infinito. Métrica: ondas alcançadas (avgWave). Critério do GDD: nenhum >15% acima da média.
// Limite conhecido: habilidades AO_INVOCAR não disparam (as unidades entram antes da 1ª onda) e auras afetam cópias do próprio herói.
// Uso: node tools/baseline/make-jobs-t4.js <saida.json>   (N=6 por padrão; IDS=a,b para filtrar; TIER=2|3 mede os outros níveis)
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'heroes.js'), 'utf8') + ';ROSTER';
const TIER = +(process.env.TIER || 4);
const IDS_T = vm.runInNewContext(src, { dpow: Math.pow }).filter(r => r[1] === TIER).map(r => r[0]);
const N = +(process.env.N || 6), ids = process.env.IDS ? process.env.IDS.split(',') : IDS_T;
const jobs = ids.map(id => ({ id, endless: true, n: N, owned: ['piro'], deck: ['piro'], lv: 1, plvl: 30, gods: false, keep: 99, policy: 'good', seed0: 4000,
  post: `G.units=[];for(let c=0;c<5;c++)addUnit(${JSON.stringify(id)},c,0,"L",1.5);G.gold=-1e12;` }));
const out = process.argv[2];
if (out) fs.writeFileSync(out, JSON.stringify({ jobs })); else console.log(JSON.stringify({ jobs }));
