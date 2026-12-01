// Força individual de heróis-base: modo Infinito, deck fixo de 5 Lendários (um por escola, exceto S) + o herói testado.
// Métrica: ondas alcançadas (cobre suporte, catalisador e invocador, não só dano). Compara cada herói com a média da sua raridade.
// Lendários: deck de 5 Épicos + o Lendário testado (ids com prefixo "L_").
// Cada job zera P.found/foundR/bestRar/pityL: sem isso o bônus de escola completa (schLegDone) e a garantia de
// Lendário passam de um job para o outro e o resultado depende da ordem dos jobs.
// Deuses desligados por padrão (GODS=1 liga): formar um Deus domina o resultado e esconde o herói testado.
// Uso: node tools/baseline/make-jobs-herois.js > herois.json   (N=10, LV=4 por padrão; IDS=a,b para filtrar)
const FILL = ["arqueiraF", "golemante", "serafina", "ent", "runas"], FILLE = ["dragonesa", "rainha", "paladino", "urso", "tempestade"];
const ALL = ["piro","crio","xama","druida","ladino","cleriga","alquimista","yeti","novica","domadora","gnoma","mercador",
  "elfa","anao","necro","lanceira","monge","brasa","bardo","cacadora","cogumelos","grifo",
  "dragonesa","paladino","rainha","sentinela","arcanjo","urso","tempestade","corvos","lanterna",
  "fornalha","salamandras","besteira","exorcista","querubins","relicario","esporeira","mosqueteira","tamboreiro","contrabandista","feiticeira",
  // Fase B (Ar e Terra)
  "mongeV","aprendizV","arqueiraC","aeronauta","sacerdV","falcoeira","guardiaoP","aprendizT","fundeiro","sapadora","geomante","xamaP"];
const LEG = ["arqueiraF","golemante","serafina","ent","runas","sombra","djinn","montanha"];
const N = +(process.env.N || 10), LV = +(process.env.LV || 4), GODS = process.env.GODS === "1";
const RST = "P.found={};P.foundR={};P.bestRar={};P.pityL=0;";
const ids = process.env.IDS ? process.env.IDS.split(',') : [...ALL, ...LEG.map(id => "L_" + id)];
const jobs = ids.map(jid => {
  const L = jid.startsWith("L_"), id = L ? jid.slice(2) : jid, fill = L ? FILLE : FILL;
  return { id: jid, endless: true, n: N, owned: [...fill, id], deck: [...fill, id], lv: LV, plvl: 30, gods: GODS, keep: 8, policy: 'good', seed0: L ? 7500 : 7000, pre: RST };
});
console.log(JSON.stringify({ jobs }));
