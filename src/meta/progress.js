function today(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function quests(){
  const d=today();
  if(!P.q||P.q.day!==d||P.q.ids.length<3){const r=rng(d),idx=QUESTS.map((_,i)=>i).filter(i=>QUESTS[i].k!=="t3"||plvl()>=3);for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}P.q={day:d,ids:idx.slice(0,3),prog:{},done:{}}}
  return P.q;
}
function weeklyQuests(){
  const wk=weekId();
  if(!P.wq||P.wq.wk!==wk)P.wq={wk,prog:{},done:{}};
  return P.wq;
}
function calState(){
  if(!P.cal||typeof P.cal!=="object")P.cal={step:0,last:0,cycles:0};
  return P.cal;
}
function calReady(){return calState().last!==today()}
function track(k,n){
  const inc=n||1;
  const q=quests();q.prog[k]=(q.prog[k]||0)+inc;
  const wq=weeklyQuests();wq.prog[k]=(wq.prog[k]||0)+inc;
  P.st[k]=(P.st[k]||0)+inc;
}
function updateBestRar(id,rar){
  if(!id||!RAR[rar])return;
  if(!P.bestRar||typeof P.bestRar!=="object")P.bestRar={};
  if(RAR_V[rar]>(RAR_V[P.bestRar[id]]||0))P.bestRar[id]=rar;
}
function syncBestRar(){
  if(!P.bestRar||typeof P.bestRar!=="object")P.bestRar={};
  for(const id of BASES)if(P.heroes[id])updateBestRar(id,C[id].rar);
  for(const id of FUSED){
    const fr=P.foundR[id];
    let any=false;
    if(fr){for(const r of RAR_ORD)if(fr[r]){updateBestRar(id,r);any=true}}
    if(!any&&P.found[id])updateBestRar(id,"C");
  }
}
function syncActiveDeck(){
  if(!Array.isArray(P.decks)||P.decks.length!==3){
    const old=Array.isArray(P.deck)?[...P.deck]:[];
    P.decks=[{name:"Deck 1",cards:old},{name:"Deck 2",cards:[]},{name:"Deck 3",cards:[]}];
  }
  P.activeDeck=(P.activeDeck>=0&&P.activeDeck<=2)?P.activeDeck:0;
  for(let i=0;i<3;i++){
    if(!P.decks[i]||typeof P.decks[i]!=="object")P.decks[i]={name:"Deck "+(i+1),cards:[]};
    P.decks[i].name=String(P.decks[i].name||("Deck "+(i+1))).trim().slice(0,20)||("Deck "+(i+1));
    P.decks[i].cards=[...new Set(Array.isArray(P.decks[i].cards)?P.decks[i].cards:[])].filter(id=>P.heroes[id]&&C[id]&&C[id].tier===1).slice(0,6);
  }
  P.deck=P.decks[P.activeDeck].cards;
}
function setActiveDeck(idx){
  P.activeDeck=Math.max(0,Math.min(2,idx));
  syncActiveDeck();
}
function ensureStart(){
  if(!Object.keys(P.heroes).length){
    const startIds=[];
    for(const s of ((REALM_UNLOCK[0]&&REALM_UNLOCK[0].schools)||["N","L"])){
      for(const id of BASES)if(C[id].s===s&&C[id].rar==="C"&&startIds.length<4)startIds.push(id);
    }
    if(!startIds.length)startIds.push("druida","domadora","cleriga","novica");
    for(const id of startIds)P.heroes[id]={lv:1,cards:0};
    P.deck=[...startIds];
    P.chests.p=Math.max(P.chests.p,1);
  }
  if(!Array.isArray(P.decks)||P.decks.length!==3){
    P.decks=[{name:"Deck 1",cards:[...(P.deck||[])]},{name:"Deck 2",cards:[]},{name:"Deck 3",cards:[]}];
    P.activeDeck=0;
  }else if(!P.decks[0].cards.length&&P.deck&&P.deck.length&&!P.decks[1].cards.length&&!P.decks[2].cards.length){
    P.decks[0].cards=[...P.deck];
  }
  syncActiveDeck();
  if(!P.deck.length){P.decks[P.activeDeck].cards=Object.keys(P.heroes).slice(0,6);syncActiveDeck()}
  syncBestRar();
  ensureArch();
}
// Arquitetos (save v10): Fogo sempre; escolas liberadas entram no nível 1; sel e deck.arch só com Arquiteto possuído
function ensureArch(){
  try{
    if(!P.arch||typeof P.arch!=="object")P.arch={own:{},sel:"F"};
    if(!P.arch.own||typeof P.arch.own!=="object")P.arch.own={};
    for(const k of ARCH_ORD)if(!P.arch.own[k]&&archOwned(k))P.arch.own[k]={lv:1,xp:0};
    if(!P.arch.own[P.arch.sel])P.arch.sel="F";
    for(const d of P.decks||[])if(d&&d.arch&&!P.arch.own[d.arch])delete d.arch;
  }catch(e){warnOnce("ensureArch","Arquitetos: save sem P.arch válido ("+e+")")}
}
// XP do Arquiteto que jogou a partida (fim de fase/desafio). Não vale com Arquiteto forçado (spec.arch), nem sem Arquiteto.
// Devolve o texto para a tela de resultado ("" se não ganhou nada).
function archAddXp(won){
  try{
    if(!G||!G.arch||G.noArch||(G.spec&&G.spec.arch))return"";
    const k=G.arch.k,o=P.arch&&P.arch.own&&P.arch.own[k];if(!o||o.lv>=ARCH_LV.max)return"";
    const n=won?ARCH_XP.win:ARCH_XP.loss;o.xp=(o.xp||0)+n;
    const rdy=o.xp>=archNeed(o.lv);
    return" +"+n+" XP do "+ARCH[k].n+(rdy?" (pronto para evoluir!)":".");
  }catch(e){warnOnce("archAddXp","XP do Arquiteto: "+e);return""}
}
// Evolui o Arquiteto k (gasta o XP do nível + moedas). true se evoluiu.
function archLevelUp(k){
  const o=P.arch.own[k];if(!o||o.lv>=ARCH_LV.max)return false;
  const need=archNeed(o.lv),price=archCost(o.lv);
  if((o.xp||0)<need||P.coins<price)return false;
  o.xp-=need;P.coins-=price;o.lv++;track("upgrades");persist();return true;
}
// Arquiteto do deck ativo (o que vai para a batalha; ver archFor em src/battle/architect.js)
function deckArch(i){const d=P.decks&&P.decks[i==null?P.activeDeck:i];return(d&&ARCH[d.arch]&&P.arch.own[d.arch])?d.arch:(P.arch&&P.arch.sel)||"F"}
const cardsNeed=id=>{const h=P.heroes[id];return h.lv>=LV_HARD?0:Math.max(1,Math.ceil(upCardsBase(h.lv)*RAR[C[id].rar].k))};
const heroLvfOf=(lv,rar)=>dpow(1.12,Math.min(lv,LV_SOFT)-1+((RAR_LV_OFF[rar])||0))*dpow(LV_TAIL.gain,Math.max(0,lv-LV_SOFT)); // até 10: +12%/nível; depois: +6%/nível
const heroLvf=id=>heroLvfOf((P.heroes[id]||{}).lv||1,C[id]&&C[id].rar); // nível efetivo (RAR_LV_OFF)
const heroPw=id=>RAR[C[id].rar].m*heroLvf(id);
// Nível MOSTRADO = nível salvo + bônus da raridade (Lendária chega no 4 e vai ao 13). Só exibição: o save guarda o nível 1..10.
const heroShowLv=id=>((P.heroes[id]||{}).lv||1)+((C[id]&&RAR_LV_OFF[C[id].rar])||0);
function foundVerCount(){let n=0;for(const id of FUSED){const f=P.foundR[id];if(f)for(const r of RAR_ORD)if(f[r])n++}return n}
function schLegDone(s){const list=FUSED_BY_SCH[s];return list&&list.length>0&&list.every(id=>P.foundR[id]&&(P.foundR[id].L||P.foundR[id].S))}
// ---- Maestria (src/data/mastery.js): poder vem da coleção ----
function mastVers(id){const f=P.foundR&&P.foundR[id];if(!f)return 0;let n=0;for(const r of RAR_ORD)if(f[r])n++;return n}
function heroMastBonus(id){const c=C[id];if(!c||c.tier<2||c.tier>4)return 0;const n=mastVers(id);return MAST.ver*n+(n>=5?MAST.full:0)}
function schAffinPct(s){const L=FUSED_BY_SCH[s]||[];if(!L.length)return 0;let t=0;for(const id of L)t+=mastVers(id);return t/(L.length*5)}
function schAffinBonus(s){const p=schAffinPct(s);let b=0;for(const[k,v]of AFFIN)if(p>=k-1e-9)b=v;return b}
function schAffinNext(s){const p=schAffinPct(s);for(const[k,v]of AFFIN)if(p<k-1e-9)return{at:k,b:v};return null}
const godOfSch=s=>GODS.find(g=>C[g].s===s);
function godFound(g){return !!(g&&P.found&&P.found[g])}
function godSchBonus(s){return(godFound(godOfSch(s))?GODB.sch:0)+(GODS.length&&GODS.every(godFound)?GODB.all:0)}
// Multiplicador de vida e dano de um herói pela coleção (maestria × afinidade × Deus)
function colMulOf(id){const c=C[id];if(!c)return 1;return(1+heroMastBonus(id))*(1+schAffinBonus(c.s))*(1+godSchBonus(c.s))}
// Tabela congelada no início da partida (repetível; descobrir uma versão no meio da partida só vale na próxima). PvP: sem bônus.
function colMulTable(pvp){const t={};if(pvp)return t;for(const id in C){const m=colMulOf(id);if(m!==1)t[id]=m}return t}
const colMul=id=>(G&&G.colMul&&G.colMul[id])||1;
