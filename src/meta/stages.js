const stageKey=(r,s,hard)=>hard?r+"-"+s+"-h":r+"-"+s;
const stageType=s=>s===10?"boss":s===9?"challenge":s===6?"treasure":(s===4||s===8)?"elite":"normal";
const stageWaves=s=>s===10?10:Math.min(10,5+Math.ceil(s/2));
const stageStars=(r,s,hard)=>P.stars[stageKey(r,s,hard)]||0;
const realmDone=r=>stageStars(r,10,false)>0;
function realmStars(r){let tot=0;for(let s=1;s<=10;s++)tot+=Math.max(stageStars(r,s,false),stageStars(r,s,true));return tot}
function isStageOpen(r,s,hard){
  if(r<0||r>=REALMS.length||s<1||s>10)return false;
  if(hard)return realmDone(r)&&(s===1||stageStars(r,s-1,true)>0||stageStars(r,10,true)>0);
  if(r===0&&s===1)return true;
  if(stageStars(r,10,false)>0)return true;
  return s===1?stageStars(r-1,10,false)>0:stageStars(r,s-1,false)>0;
}
function star3For(r,s,waves,chal){
  const mins=waves<=7?3:waves<=9?4:5;
  const opts=[{k:"max8",t:"Vencer com até 8 heróis no campo"},{k:"time",lim:mins*60,t:"Vencer antes de "+mins+" minutos"}];
  if(!(r===0&&s<=4))opts.push({k:"makeT3",t:"Criar um guerreiro de nível 3"});
  if(!(chal&&(chal.k==="noMeteor"||chal.k==="fastNoMet")))opts.push({k:"noMeteor",t:"Não usar o Arquiteto"});
  return opts[(r*7+s*3)%opts.length];
}
function checkStar3(o,g){
  if(!o)return true;
  if(o.k==="max8")return g.maxUnits<=8;
  if(o.k==="makeT3")return !!g.madeT3;
  if(o.k==="noMeteor")return !(g.archUses>0);
  if(o.k==="time")return g.battleT<=o.lim;
  return true;
}
function deckSchools(){return new Set(P.deck.map(id=>C[id]&&C[id].s).filter(Boolean)).size}
function makeStage(r,s,hard){
  const rm=REALMS[r],type=stageType(s),waves=stageWaves(s);
  const stageRamp=Math.pow(1.09,s-5.5)*1.193*(type==="elite"?0.93:type==="treasure"?1.12:type==="boss"?BOSS_STAGE.ramp:1);
  const factor=PH_HP[r]*stageRamp;
  const affix=type==="elite"?AFF[(r*3+(s===4?0:2))%AFF.length]:null;
  const chal=type==="challenge"?CHALLENGES[r%CHALLENGES.length]:null;
  return{r,s,hard:!!hard,endless:false,key:stageKey(r,s,hard),n:rm.n+" "+s+"/10"+(hard?" (Difícil)":""),rn:rm.n,th:rm.th,type,waves,factor,hpFactor:factor*(hard?1.8:1),bossHpMult:type==="boss"?BOSS_STAGE.hp:1,bossDpsMult:type==="boss"?BOSS_STAGE.dps:1,affix,chal,star3:star3For(r,s,waves,chal)};
}
function makeEndless(){return{r:6,s:0,hard:false,endless:true,key:"endless",n:"Fenda Sem Fim",rn:"Fenda Sem Fim",th:"abyss",type:"endless",waves:0,factor:1,hpFactor:1,affix:null,chal:null,star3:null}}
