// Jobs do bot com o deck e os níveis de carta de um save real.
// Uso: node tools/baseline/make-jobs-save.js <save.json> > jobs.json   (GODS=1 libera Deuses; N=16; LV=n força todas as cartas no nível n)
const fs = require('fs');
const save = JSON.parse(fs.readFileSync(process.argv[2], 'utf8').replace(/^﻿/, ''));
const heroes = {}; for (const id in save.heroes) heroes[id] = process.env.LV ? +process.env.LV : save.heroes[id].lv;
const N = +(process.env.N || 16), gods = process.env.GODS === '1';
const jobs = [];
for (const [r, s] of [[3, 10], [4, 2], [4, 5], [4, 9], [4, 10], [5, 2], [5, 5], [5, 10]])
  jobs.push({ id: `R${r}s${s}`, r, s, n: N, owned: Object.keys(heroes), heroes, deck: save.deck, lv: 1, plvl: 25, gods, keep: 8, policy: 'good', seed0: 7000 + 100 * r + s });
console.log(JSON.stringify({ jobs }));
