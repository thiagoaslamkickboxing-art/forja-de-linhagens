// Gera jobs do bot para todas as 28 duplas de escolas (3 heróis mais fortes de cada)
// mais os 8 decks de escola única (6 heróis mais fortes), em R2 fase 5 e R4 fase 5.
// Uso: node tools/baseline/make-jobs-pares.js > tools/baseline/out/jobs-pares.json
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const heroesSrc = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'heroes.js'), 'utf8');
const ctx = { Math, Object, Array, Set, Map, dpow: Math.pow };
vm.runInNewContext(heroesSrc + '\nthis.__ROSTER = ROSTER;', ctx);

const SCHOOLS = ['F', 'G', 'L', 'N', 'R', 'S', 'T', 'W'];
const RAR_ORD = { L: 4, E: 3, R: 2, C: 1 };

const bySchool = {};
for (const s of SCHOOLS) bySchool[s] = [];
ctx.__ROSTER.forEach((row, idx) => {
  const [id, tier, sch, , , , , dmg, rate, , , , rar] = row;
  if (tier === 1 && bySchool[sch]) {
    bySchool[sch].push({ id, rar, score: (RAR_ORD[rar] || 0) * 1000 + dmg * rate, idx });
  }
});
for (const s of SCHOOLS) {
  bySchool[s].sort((a, b) => (b.score - a.score) || (a.idx - b.idx));
}

const top = (s, n) => bySchool[s].slice(0, n).map(x => x.id);

const decks = [];
// 28 duplas de duas escolas (3 mais fortes de cada)
for (let i = 0; i < SCHOOLS.length; i++) {
  for (let j = i + 1; j < SCHOOLS.length; j++) {
    const a = SCHOOLS[i], b = SCHOOLS[j];
    decks.push({ key: a + b, kind: 'pair', schools: [a, b], deck: [...top(a, 3), ...top(b, 3)] });
  }
}
// 8 decks de uma escola só (6 mais fortes)
for (const s of SCHOOLS) {
  decks.push({ key: s + s, kind: 'mono', schools: [s], deck: top(s, 6) });
}

const N = +(process.env.N || 20);
const STAGES = [
  { tag: 'R2s5', r: 1, s: 5, lv: 5, plvl: 10 },
  { tag: 'R4s5', r: 3, s: 5, lv: 7, plvl: 16 },
];

const jobs = [];
let idx = 0;
for (const st of STAGES) {
  for (const d of decks) {
    idx++;
    jobs.push({
      id: `${st.tag}_${d.key}`,
      r: st.r,
      s: st.s,
      n: N,
      owned: d.deck.slice(),
      deck: d.deck.slice(),
      lv: st.lv,
      plvl: st.plvl,
      gods: false,
      keep: 12,
      seed0: 20000 + idx * 100,
    });
  }
}

console.log(JSON.stringify({ jobs }));
