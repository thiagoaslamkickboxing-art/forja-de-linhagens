/* ================= gravação e repetição da partida (PvP etapa 2a, 06/12/2026) =================
   Toda ação do jogador que muda a batalha passa por act(): ela é gravada em G.rec.a com o número do passo
   (G.stepN = passos de step() já dados) e executada pelo mesmo caminho que a repetição usa (actRun).
   Repetir = mesma fase + mesma semente + mesmo contexto do jogador (níveis etc.) + as mesmas ações nos mesmos passos.
   Heróis são identificados pela casa (coluna, linha) no momento da ação; coordenadas do toque do Arquiteto, arredondadas. */
const REC_V=1;
// ctx: cópia do save no início (níveis, deck, pity de fusão, descobertas, reinos) e a Escola da Semana (depende da data).
function recStart(g){
  let p=null;try{p=JSON.parse(JSON.stringify(P))}catch(e){}
  let ws=null;try{ws=typeof weekSchool==="function"?weekSchool():null}catch(e){}
  g.rec={v:REC_V,seed:g.seed,spec:g.spec,ctx:{p,ws},a:[]};
}
const rq=v=>Math.round((Number(v)||0)*1000)/1000;
function act(a){
  if(!G||G.over)return;
  if(a.t==="arch"||a.t==="cast"){a.x=rq(a.x);a.y=rq(a.y)}
  if(G.rec)G.rec.a.push(Object.assign({s:G.stepN||0},a));
  return actRun(a);
}
function actRun(a){
  if(!G||G.over)return;
  switch(a.t){
    case "sum":return summon();
    case "wave":return startWave(true);
    case "arch":case "cast":return archCast(a.x,a.y); // "cast" = replays antigos (Meteoro)
    case "ord":return; // ordens removidas (Arquitetos)
    case "sell":{const u=unitAt(a.c,a.r);if(!u||u.minion||G.noSummon)return;return sellUnit(u)}
    case "mv":{const u=unitAt(a.c,a.r);if(!u||u.minion||G.inWave||unitAt(a.c2,a.r2)||(G.blocked&&G.blocked.has(a.c2)))return;place(u,a.c2,a.r2);recalc();return}
    case "fz":{const u=unitAt(a.c,a.r),t=unitAt(a.c2,a.r2);if(!u||!t||u===t||u.minion||t.minion||fusionOf(u,t).err)return;return fuse(u,t)}
    case "sw":{const u=unitAt(a.c,a.r),t=unitAt(a.c2,a.r2);if(!u||!t||u===t||u.minion||t.minion||G.inWave)return;return swap(u,t)}
  }
}
function sellUnit(u){
  const r=refund(u);G.gold+=r;puff(u.x,u.y,8,"#e4b548",1.4,0.4,0.05);G.floats.push({x:u.x,y:u.y,t:0.8,txt:"+"+r,col:"#ffd24a"});
  G.units=G.units.filter(x=>x!==u&&!(x.minion&&x.owner===u));G.traps=G.traps.filter(t=>t.owner!==u);
  if(sel===u)sel=null;sfx("summon");recalc();ui();
}
// Resumo do fim da partida: o que o servidor compara depois de repetir.
function recResult(){
  if(!G)return null;
  return{steps:G.stepN||0,wave:G.wave,lives:Math.round(G.lives*100)/100,kills:G.kills||0,summons:G.summons||0,
    units:G.units.filter(u=>!u.minion).map(u=>u.cls+":"+u.rar+":"+u.col+":"+u.r).sort().join(",")};
}
// Marco de depuração: compara navegador × repetição passo a passo (só ferramentas usam).
function recCheck(){return[G.stepN,MRNG_S,Math.round(G.gold*1000),G.enemies.length,Math.round(G.enemies.reduce((a,e)=>a+e.hp,0)),G.units.length,Math.round(G.lives*1000),G.shots.length].join(",")}
