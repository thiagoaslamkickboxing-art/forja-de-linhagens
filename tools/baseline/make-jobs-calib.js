// Jobs de calibraÃ§Ã£o da campanha: cartas SEM evoluir (lv 1) vs evoluÃ­das, fases 2, 5, 9 e chefe (10) de cada reino.
// Uso: node tools/baseline/make-jobs-calib.js > tools/baseline/out/calib.json   (N=20 por padrÃ£o)
const S = { N: ["druida", "domadora", "elfa", "cogumelos", "ent"], L: ["cleriga", "novica", "cacadora", "paladino", "arcanjo"],
  S: ["ladino", "mercador", "necro", "corvos", "lanterna", "sombra"], R: ["xama", "gnoma", "monge", "grifo", "tempestade", "runas"],
  G: ["crio", "yeti", "lanceira", "bardo", "rainha", "sentinela"], F: ["piro", "alquimista", "anao", "brasa", "dragonesa"] };
// NOVOS=1: inclui os 11 heróis-base de 30/11/2026 no pool de cada escola (antes/depois com as mesmas sementes)
if (process.env.NOVOS === "1") { S.F.push("fornalha", "salamandras"); S.G.push("besteira"); S.L.push("exorcista", "querubins", "relicario");
  S.N.push("esporeira"); S.R.push("mosqueteira", "tamboreiro", "contrabandista"); S.S.push("feiticeira"); }
const order = ["N", "L", "S", "R", "G", "F"];
const owned = r => order.slice(0, Math.min(6, r + 1)).flatMap(k => S[k]);
const N = +(process.env.N || 20);
const jobs = [];
const POL = process.env.POLICY || 'good', LVS = (process.env.LVS || '1,4,8').split(',').map(Number);
for (const lv of LVS) for (let r = 1; r <= 6; r++) for (const s of [2, 5, 9, 10])
  // reino a partir de 0 (normSpec); OLD_R=1 = medição antiga
  jobs.push({ id: `lv${lv}_R${r}s${s}`, r: process.env.OLD_R === "1" ? r : r - 1, s, n: N, owned: owned(r), deck: "auto", lv, plvl: 3 + 3 * r, gods: r >= 6, keep: +(process.env.KEEP || 8), policy: POL, seed0: 5000 + 100 * r + s });
console.log(JSON.stringify({ jobs }));
