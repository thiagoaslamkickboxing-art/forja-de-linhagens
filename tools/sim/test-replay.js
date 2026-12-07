// Teste da partida repetível (GDD §14): grava 6 cenários no navegador (Chrome/Edge via Playwright, passos manuais,
// ações por act()) e repete cada gravação no Node (tools/sim/headless.js). Todos precisam dar "OK".
// Uso (com o preview no ar): PW_CHANNEL=msedge GAME_URL=http://127.0.0.1:8765/index.html node tools/sim/test-replay.js
const { chromium } = require('playwright');
const {loadGame}=require('./headless.js');
const SC=[
 {nm:"campanha R3s5",spec:{r:2,s:5,hard:false,seed:111,arch:"F",archLv:10},deck:["xama","gnoma","monge","grifo","tempestade","runas"],lv:6},
 {nm:"campanha R5s10 chefe",spec:{r:4,s:10,hard:false,seed:222,arch:"G",archLv:10},deck:["piro","alquimista","anao","brasa","dragonesa","crio"],lv:9},
 {nm:"Fenda Ar/Terra",spec:{endless:true,seed:333,arch:"W",archLv:10},deck:null,lv:10,schools:["W","T"]},
 {nm:"Fenda com Deuses",spec:{endless:true,seed:444,arch:"L",archLv:10},deck:["sombra","runas","arcanjo","paladino","monge","lanceira"],lv:12,gods:true},
 {nm:"Escalada",spec:{mode:"esc",seed:555,arch:"N",archLv:10},deck:["druida","domadora","elfa","cleriga","novica","cacadora"],lv:8},
 {nm:"campanha difícil R2s8",spec:{r:1,s:8,hard:true,seed:666,arch:"S",archLv:10},deck:["ladino","mercador","necro","corvos","lanterna","sombra"],lv:7},
  {nm:"Arquiteto Terra R4s6",spec:{r:3,s:6,hard:false,seed:777,arch:"T",archLv:10},deck:["yeti","anao","sentinela","geomante","xamaP","monge"],lv:8},
  {nm:"Arquiteto Raio R3s9",spec:{r:2,s:9,hard:false,seed:888,arch:"R",archLv:10},deck:["xama","tempestade","elfa","besteira","mosqueteira","runas"],lv:8},
];
(async()=>{const b=await chromium.launch(process.env.PW_CHANNEL?{channel:process.env.PW_CHANNEL}:{});const g=loadGame();let ok=0;
for(const sc of SC){const p=await b.newPage();await p.route(/gstatic|googleapis|firebase|google/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto((process.env.GAME_URL||'http://127.0.0.1:8765/index.html')+'?smoke=1');await p.waitForTimeout(1800);
 const out=await p.evaluate(async(sc)=>{window.requestAnimationFrame=()=>0;
  for(const id of BASES)P.heroes[id]={lv:sc.lv,cards:0};
  for(let r=0;r<6;r++)for(let s=1;s<=10;s++)P.stars[stageKey(r,s,false)]=3;
  if(sc.gods)for(const g of GODS)P.found[g]=1;
  let deck=sc.deck;if(!deck)deck=BASES.filter(id=>sc.schools.includes(C[id].s)).slice(0,6);
  P.decks=[{name:"A",cards:deck.slice()},{name:"B",cards:[]},{name:"C",cards:[]}];P.activeDeck=0;P.deck=deck.slice();
  if(sc.spec.mode==="esc"){escState();P.esc.pts=300;P.esc.season=escSeason()}
  startPhase(sc.spec);if(!G)return{err:"sem G"};
  const real=()=>G.units.filter(u=>!u.minion);let guard=0;
  while(!G.over&&G.stepN<60*60*30&&guard++<1e7){
   if(G.stepN%13===0){
    while(G.gold>=cost()&&freeCells().length)act({t:"sum"});
    const us=real().filter(u=>C[u.cls].tier<5);outer:for(let i=0;i<us.length;i++)for(let j=i+1;j<us.length;j++){if(C[us[i].cls].tier===C[us[j].cls].tier&&!fusionOf(us[i],us[j]).err&&(!freeCells().length||C[us[i].cls].tier>=3)){act({t:"fz",c:us[i].col,r:us[i].r,c2:us[j].col,r2:us[j].r});break outer}}
    if(G.inWave&&G.enemies.length){if(G.mana>=100){const e=G.enemies[G.enemies.length-1];act({t:"arch",x:e.x,y:e.y})}}
    if(!G.inWave&&G.stepN%390===0&&real().length>2){const a=real()[0],c=real()[1];act({t:"sw",c:a.col,r:a.r,c2:c.col,r2:c.r})}
    if(!G.inWave&&G.stepN%1300===0&&real().length>7){const a=real().sort((x,y)=>C[x.cls].tier-C[y.cls].tier)[0];act({t:"sell",c:a.col,r:a.r})}
    if(!G.inWave&&G.nextT>2&&G.stepN%7===0)act({t:"wave"});
   }
   step(STEP_DT);
  }
  return{rec:G.rec,result:recResult()};
 },sc);
 await p.close();
 if(out.err){console.log(sc.nm,"ERRO",out.err,errs);continue}
 const r=g.replay(out.rec);const {over,actsUsed,actsTotal,...rr}=r;const same=JSON.stringify(rr)===JSON.stringify(out.result);if(same)ok++;
 console.log((same?"OK   ":"DIFERE")+" "+sc.nm.padEnd(22),"onda",out.result.wave,"passos",out.result.steps,"ações",out.rec.a.length,"| erros página",errs.length,same?"":"\n  nav "+JSON.stringify(out.result)+"\n  node "+JSON.stringify(rr));
}
console.log("cenários iguais:",ok+"/"+SC.length);await b.close();process.exit(ok===SC.length?0:1)})();
