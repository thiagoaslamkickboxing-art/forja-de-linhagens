function weekId(){const d=new Date(),day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function fmtNextMonday(){const now=new Date(),day=(now.getDay()+6)%7,dl=7-day,nxt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+dl,0,0,0),sec=Math.max(0,Math.floor((nxt-now)/1000)),dd=Math.floor(sec/86400),hh=Math.floor((sec%86400)/3600),mm=Math.floor((sec%3600)/60);return(dd>0?dd+"d ":"")+String(hh).padStart(2,"0")+"h "+String(mm).padStart(2,"0")+"m"}
function fmtTime(sec){const s=Math.max(0,Number(sec)||0),m=Math.floor(s/60),r=s-m*60;return String(m).padStart(2,"0")+":"+r.toFixed(1).padStart(4,"0")}
function pickN(arr,n,R){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,Math.min(n,a.length))}
function dailyConfig(){
  const d=today(),R=rng(d*73+19);
  const r=Math.floor(R()*REALMS.length);
  const chal=DAILY_CHALS[Math.floor(R()*DAILY_CHALS.length)];
  const owned=BASES.filter(id=>P.heroes[id]);
  const deck=pickN(owned.length?owned:["druida","domadora","cleriga","novica"],6,R);
  return{day:d,r,th:REALMS[r].th,rn:REALMS[r].n,chal,deck,waves:8,factor:PH_HP[r]*1.15};
}
function weeklyConfig(){
  const wk=weekId(),R=rng(wk*41+7);
  const r0=Math.floor(R()*REALMS.length);
  return{wk,steps:[
    {step:0,r:r0,th:REALMS[r0].th,rn:REALMS[r0].n,waves:6,factor:1.25,boss:false},
    {step:1,r:(r0+2)%6,th:REALMS[(r0+2)%6].th,rn:REALMS[(r0+2)%6].n,waves:7,factor:1.85,boss:false},
    {step:2,r:(r0+4)%6,th:REALMS[(r0+4)%6].th,rn:REALMS[(r0+4)%6].n,waves:8,factor:2.45,boss:true}
  ]};
}
let loanSeed=Math.floor(Math.random()*1e6);
function loanDeck(sd){return pickN(BASES,6,rng(sd||loanSeed))}
function oneHpConfig(){const d=today(),R=rng(d*97+11),r=Math.floor(R()*REALMS.length);return{day:d,r,th:REALMS[r].th,rn:REALMS[r].n,waves:7,factor:1.45}}
function unlockedBosses(){return BOSS_ORDER.filter((th,i)=>P.bosses[th]||realmDone(i))}
function ensureChalState(){
  if(!P.chal||typeof P.chal!=="object")P.chal={medals:{},dailyDay:0,weeklyWk:0,weeklyStep:0,weeklyHp:100,weeklyDone:0,puzzles:{},bossWk:0,bossWkGot:{},bossBest:{},oneHpDay:0,speedTop:[]};
  const c=P.chal;
  if(!c.medals)c.medals={};if(!c.puzzles)c.puzzles={};if(!c.bossWkGot)c.bossWkGot={};if(!c.bossBest)c.bossBest={};if(!Array.isArray(c.speedTop))c.speedTop=[];
  const wk=weekId();
  if(c.weeklyWk!==wk){c.weeklyWk=wk;c.weeklyStep=0;c.weeklyHp=100}
  if(c.bossWk!==wk){c.bossWk=wk;c.bossWkGot={}}
  return c;
}
function awardMedal(mode,lvl){
  const c=ensureChalState();
  if(lvl>(c.medals[mode]||0))c.medals[mode]=lvl;
}
