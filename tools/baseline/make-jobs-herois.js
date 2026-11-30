// Força individual de heróis-base: modo Infinito, deck fixo de 5 Lendários (um por escola, exceto S) + o herói testado.
// Métrica: ondas alcançadas (cobre suporte, catalisador e invocador, não só dano). Compara cada herói com a média da sua raridade.
// Deuses desligados por padrão (GODS=1 liga): formar um Deus domina o resultado e esconde o herói testado.
// Uso: node tools/baseline/make-jobs-herois.js > herois.json   (N=10, LV=4 por padrão; IDS=a,b para filtrar)
const FILL = ["arqueiraF", "golemante", "serafina", "ent", "runas"];
const ALL = ["piro","crio","xama","druida","ladino","cleriga","alquimista","yeti","novica","domadora","gnoma","mercador",
  "elfa","anao","necro","lanceira","monge","brasa","bardo","cacadora","cogumelos","grifo",
  "dragonesa","paladino","rainha","sentinela","arcanjo","urso","tempestade","corvos","lanterna",
  "fornalha","salamandras","besteira","exorcista","querubins","relicario","esporeira","mosqueteira","tamboreiro","contrabandista","feiticeira"];
const N = +(process.env.N || 10), LV = +(process.env.LV || 4);
const ids = process.env.IDS ? process.env.IDS.split(',') : ALL;
const jobs = ids.map(id => ({ id, endless: true, n: N, owned: [...FILL, id], deck: [...FILL, id], lv: LV, plvl: 30, gods: process.env.GODS === "1", keep: 8, policy: 'good', seed0: 7000 }));
console.log(JSON.stringify({ jobs }));
