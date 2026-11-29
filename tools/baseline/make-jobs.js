// Gera os jobs do bot usados na comparação antes/depois da modularização.
// Uso: node tools/baseline/make-jobs.js > tools/baseline/out/jobs.json
const S = { N: ["druida", "domadora", "elfa", "cogumelos", "ent"], L: ["cleriga", "novica", "cacadora", "paladino", "arcanjo"],
  S: ["ladino", "mercador", "necro", "corvos", "lanterna", "sombra"], R: ["xama", "gnoma", "monge", "grifo", "tempestade", "runas"],
  G: ["crio", "yeti", "lanceira", "bardo", "rainha", "sentinela"], F: ["piro", "alquimista", "anao", "brasa", "dragonesa"] };
const order = ["N", "L", "S", "R", "G", "F"];
const owned = r => order.slice(0, Math.min(6, r + 1)).flatMap(k => S[k]); // R1 = N+L; cada reino libera mais uma escola
const N = +(process.env.N || 20);
const jobs = [];
for (let r = 1; r <= 6; r++) for (const s of [5, 10])
  jobs.push({ id: `R${r}s${s}`, r, s, n: N, owned: owned(r), deck: "auto", lv: 3 + r, plvl: 4 + 3 * r, gods: r >= 6, keep: 12, seed0: 1000 * r + s });
// Partida longa (30 ondas, estilo Infinito) montada por cima de uma fase de campanha via esc (REALM_MULT só aceita r<=5 aqui)
jobs.push({ id: "INF", r: 5, s: 5, n: Math.max(4, N / 4), owned: owned(6), deck: "auto", lv: 7, plvl: 18, gods: true, keep: 12, seed0: 9000,
  esc: { mult: 1.0, waves: 30, aff: [] } });
// Escalada real (modo esc) com pontos da liga 6
jobs.push({ id: "ESC", n: Math.max(4, N / 4), owned: owned(6), deck: "auto", lv: 7, plvl: 18, gods: true, keep: 12, seed0: 8000, escPts: 600, r: 4 });
// Infinito real (Fenda Sem Fim)
jobs.push({ id: "FENDA", n: Math.max(4, N / 4), owned: owned(6), deck: "auto", lv: 7, plvl: 18, gods: true, keep: 12, seed0: 9500, endless: true, r: 6 });
console.log(JSON.stringify({ jobs }));
