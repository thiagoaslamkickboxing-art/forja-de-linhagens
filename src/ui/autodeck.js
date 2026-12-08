/* ================= montador de deck inteligente — apoio e análise ================= */
// Só interface (não altera lógica de batalha). 100% determinístico.

const AUTODECK_REACT9={
  vapor:      {key:"vapor",      kind:"effect",n:"Vapor",             effects:["burn","slow"],   schools:["F","G"]},
  praga:      {key:"praga",      kind:"effect",n:"Praga",             effects:["poison","burn"], schools:["F","N"]},
  estilhacar: {key:"estilhacar", kind:"effect",n:"Estilhaçar",        effects:["slow","stun"],   stunSch:"R",schools:["G","R"]},
  eclipse:    {key:"eclipse",    kind:"effect",n:"Eclipse",           effects:["lumen","umbra"], schools:["L","S"]},
  prisao:     {key:"prisao",     kind:"effect",n:"Prisão",            effects:["slow","stun"],   stunNotSch:"R",schools:["G","T"]},
  tornado:    {key:"tornado",    kind:"effect",n:"Tornado de Fogo",   effects:["lift","burn"],   schools:["F","W"]},
  nevasca:    {key:"nevasca",    kind:"effect",n:"Nevasca",           effects:["lift","slow"],   schools:["G","W"]},
  magma:      {key:"magma",      kind:"effect",n:"Magma",             effects:["fract","burn"],  schools:["F","T"]},
  areia:      {key:"areia",      kind:"effect",n:"Tempestade de Areia",effects:["lift","fract"], schools:["T","W"]}
};

// Devolve a lista de efeitos que um herói aplica (a partir de C e ABIL).
function heroEffects(id){
  const c=C[id];
  if(!c)return [];
  const fxm=c.fxm||{};
  const ab=(typeof ABIL!=="undefined"&&ABIL[id])||{};
  const out=[];
  const add=k=>{if(!out.includes(k))out.push(k)};

  if(fxm.burn>0||ab.auraBurn>0||ab.minion==="salamandra"||ab.trap==="lava")add("burn");
  if(fxm.slow>0||ab.auraSlow>0||ab.slowF>0||ab.minion==="golem"||ab.trap==="mina_gelo"||ab.trap==="areia_movedica")add("slow");
  if(fxm.poison>0||ab.poisStacks>0||ab.trap==="poca"||ab.catPoison)add("poison");
  if(fxm.stun>0||ab.stunDur>0||ab.stunChance>0||ab.trap==="runa"||ab.catStun||(ab.nKind==="quake"&&ab.nStun>0))add("stun");
  if(fxm.lift>0||ab.trap==="mina_vento"||ab.minion==="falcao"||ab.nKind==="tornado"||ab.nKind==="gust"||ab.chainLift||ab.chainLiftAll)add("lift");
  if(fxm.fract>0||ab.trap==="areia_movedica")add("fract");
  if(c.s==="L"||ab.dualMark)add("lumen");
  if(c.s==="S"||ab.dualMark)add("umbra");
  if(ab.auraHeal>0||ab.globalHeal>0||ab.healPct>0||ab.catHeal>0||id==="cleriga"||id==="novica"||id==="bardo"||id==="ent")add("heal");
  if(ab.auraShield>0||ab.catShield>0||ab.shieldPct>0)add("shield");
  if(ab.barrierAll||ab.minion==="totem"||(typeof BARRIER_CFG!=="undefined"&&BARRIER_CFG.hpMul&&BARRIER_CFG.hpMul[id]>0))add("barrier");
  if((typeof heroHasAoE==="function"&&heroHasAoE(id))||fxm.splash>0||fxm.chain>0)add("aoe");
  if(c.role!=="V"||ab.minion==="falcao"||ab.minion==="querubim"||ab.minion==="torreta")add("antiair");
  if(ab.minion)add("summon");

  return out;
}

// Devolve os requisitos (efeitos e/ou escolas) para disparar uma reação (9 antigas ou 19 novas).
function reactionNeeds(key){
  if(!key)return null;
  if(AUTODECK_REACT9[key]){
    const r=AUTODECK_REACT9[key];
    return {
      key:r.key,kind:r.kind,n:r.n,
      effects:r.effects.slice(),
      schools:r.schools.slice(),
      stunSch:r.stunSch||null,
      stunNotSch:r.stunNotSch||null
    };
  }
  if(typeof REACT_PAIR!=="undefined"&&REACT_PAIR[key]&&REACT_PAIR[key].on){
    const cfg=REACT_PAIR[key];
    return {
      key,kind:"pair",n:cfg.n,
      effects:[],
      schools:[key[0],key[1]],
      stunSch:null,
      stunNotSch:null
    };
  }
  return null;
}
