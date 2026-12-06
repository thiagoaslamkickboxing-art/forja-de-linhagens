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
}
const cardsNeed=id=>{const h=P.heroes[id];return h.lv>=LV_HARD?0:Math.max(1,Math.ceil(upCardsBase(h.lv)*RAR[C[id].rar].k))};
const heroLvfOf=(lv,rar)=>Math.pow(1.12,Math.min(lv,LV_SOFT)-1+((RAR_LV_OFF[rar])||0))*Math.pow(LV_TAIL.gain,Math.max(0,lv-LV_SOFT)); // até 10: +12%/nível; depois: +6%/nível
const heroLvf=id=>heroLvfOf((P.heroes[id]||{}).lv||1,C[id]&&C[id].rar); // nível efetivo (RAR_LV_OFF)
const heroPw=id=>RAR[C[id].rar].m*heroLvf(id);
// Nível MOSTRADO = nível salvo + bônus da raridade (Lendária chega no 4 e vai ao 13). Só exibição: o save guarda o nível 1..10.
const heroShowLv=id=>((P.heroes[id]||{}).lv||1)+((C[id]&&RAR_LV_OFF[C[id].rar])||0);
function foundVerCount(){let n=0;for(const id of FUSED){const f=P.foundR[id];if(f)for(const r of RAR_ORD)if(f[r])n++}return n}
function schLegDone(s){const list=FUSED_BY_SCH[s];return list&&list.length>0&&list.every(id=>P.foundR[id]&&(P.foundR[id].L||P.foundR[id].S))}
