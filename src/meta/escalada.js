function escSeason(){return Math.floor((Math.floor(Date.now()/864e5)-ESC_SEASON_DAY0)/(7*ESC_SEASON_WEEKS))+1} // Temporada 1 começa em 29/11/2026 (UTC)
const escSeasonNum=()=>Math.max(1,escSeason());
function escSeasonLeftMs(){const days=ESC_SEASON_DAY0+Math.max(1,escSeason())*7*ESC_SEASON_WEEKS;return Math.max(0,days*864e5-Date.now())}
function escLgOf(pts){let l=1;for(let i=0;i<ESC_LEAGUES.length;i++)if(pts>=ESC_LEAGUES[i].e)l=i+1;return l}
function escState(){
  if(!P.esc||typeof P.esc!=="object")P.esc={pts:0,maxLg:1,season:0,seasonMax:1,first:{},w:0,l:0,hist:[],lastReward:null};
  const e=P.esc;
  e.pts=Math.max(0,Math.floor(Number(e.pts)||0));
  e.maxLg=Math.max(1,Math.min(ESC_LEAGUES.length,Math.floor(Number(e.maxLg)||1)));
  e.seasonMax=Math.max(1,Math.min(ESC_LEAGUES.length,Math.floor(Number(e.seasonMax)||1)));
  if(!e.first||typeof e.first!=="object")e.first={};
  if(!Array.isArray(e.hist))e.hist=[];
  e.w=Math.max(0,Math.floor(Number(e.w)||0));e.l=Math.max(0,Math.floor(Number(e.l)||0));
  return e;
}
// Vira a temporada se preciso: prêmio pela liga máxima e reset suave. Devolve o prêmio (ou null).
function escSeasonTick(){
  const e=escState(),s=escSeason();
  if(!e.season){e.season=s;e.seasonMax=Math.max(e.seasonMax,escLgOf(e.pts));return null}
  if(s<=e.season)return null; // relógio voltou: nunca paga a mesma temporada de novo
  const prevMax=Math.max(e.seasonMax||1,escLgOf(e.pts)),band=ESC_LEAGUES[prevMax-1].f,gems=ESC_SEASON_GEMS[band]||0;
  const played=e.w+e.l>0;
  if(played)P.gems+=gems;
  if(played)e.hist=e.hist.concat([{s:e.season,lg:prevMax}]).slice(-12);
  if(escLgOf(e.pts)>ESC_SOFT_RESET_LG)e.pts=ESC_LEAGUES[ESC_SOFT_RESET_LG-1].e;
  e.season=s;e.seasonMax=escLgOf(e.pts);
  e.lastReward=played?{s:e.hist.length?e.hist[e.hist.length-1].s:s-1,lg:prevMax,gems}:null;
  return e.lastReward;
}
function escBestTitle(){const e=escState();let b=-1;for(const h of e.hist)b=Math.max(b,ESC_LEAGUES[h.lg-1].f);return b>=0?ESC_BANDS[b].n:""}
function makeChallengeStage(sp){
  const m=sp.mode;
  if(m==="tutorial"&&window.TUT)return window.TUT.makeStage();
  if(m==="esc"){
    const lg=escLgOf(escState().pts),L=ESC_LEAGUES[lg-1],B=ESC_BANDS[L.f],r=B.r,rm=REALM_MULT[r]||{hp:1,d:1},M=ESC_MULT[lg-1];
    return{mode:m,lg,r,s:5,hard:false,endless:false,key:"c_esc",n:"Escalada · "+L.n,rn:REALMS[r].n,th:REALMS[r].th,type:"boss",waves:L.w,factor:M*Math.pow(rm.d,-1/0.85),hpFactor:M/rm.hp,bossHpMult:1.65,bossDpsMult:1.45,affix:null,affixes:B.aff.map(i=>AFF[i]).filter(Boolean),chal:null};
  }
  if(m==="daily"){
    const dc=dailyConfig();
    return{mode:m,r:dc.r,s:1,hard:false,endless:false,key:"c_daily",n:"Desafio Diário · "+dc.rn,rn:dc.rn,th:dc.th,type:"challenge",waves:dc.waves,factor:dc.factor,hpFactor:dc.factor,affix:null,chal:dc.chal,deck:dc.deck,seed:dc.day*17+3};
  }
  if(m==="weekly"){
    const wc=weeklyConfig(),c=ensureChalState(),stIdx=Math.max(0,Math.min(2,sp.step!=null?sp.step:c.weeklyStep)),stObj=wc.steps[stIdx];
    return{mode:m,step:stIdx,r:stObj.r,s:stIdx+1,hard:false,endless:false,key:"c_weekly_"+stIdx,n:"Semanal "+(stIdx+1)+"/3 · "+stObj.rn,rn:stObj.rn,th:stObj.th,type:stObj.boss?"boss":"normal",waves:stObj.waves,factor:stObj.factor,hpFactor:stObj.factor,affix:null,chal:null,startLives:stIdx===0?100:Math.max(1,c.weeklyHp||100),seed:wc.wk*13+stIdx*31};
  }
  if(m==="puzzle"){
    const pz=PUZZLES.find(x=>x.id===sp.pid)||PUZZLES[0];
    return{mode:m,pid:pz.id,puzzle:pz,r:pz.r,s:pz.id,hard:false,endless:false,key:"c_puz_"+pz.id,n:"Quebra-cabeça #"+pz.id+" · "+pz.n,rn:pz.n,th:pz.th,type:"normal",waves:pz.waves,factor:pz.fac,hpFactor:pz.fac,affix:null,chal:null,noSummon:true,startGold:pz.gold,presetUnits:pz.units,allowFuse:3,seed:4200+pz.id*131};
  }
  if(m==="boss"){
    const th=BOSS[sp.th]?sp.th:"forest",r=Math.max(0,BOSS_ORDER.indexOf(th));
    return{mode:m,bossTh:th,r,s:10,hard:false,endless:false,key:"c_boss_"+th,n:"Caça · "+BOSS[th][1],rn:BOSS[th][1],th,type:"boss",waves:1,factor:PH_HP[r]*1.3,hpFactor:PH_HP[r]*1.3,bossHpMult:3,bossDpsMult:1.35,startGold:260+40*r,affix:null,chal:null,timed:true};
  }
  if(m==="loan"){
    const sd=sp.seed||loanSeed,dk=loanDeck(sd),r=Math.floor(rng(sd+5)()*REALMS.length);
    return{mode:m,r,s:5,hard:false,endless:false,key:"c_loan",n:"Deck Emprestado (Nv 5)",rn:REALMS[r].n,th:REALMS[r].th,type:"normal",waves:7,factor:1.9,hpFactor:1.9,affix:null,chal:null,deck:dk,fixedLv:5,seed:sd};
  }
  if(m==="onehp"){
    const oc=oneHpConfig();
    return{mode:m,r:oc.r,s:5,hard:false,endless:false,key:"c_onehp",n:"Sem Margem (1 PV)",rn:oc.rn,th:oc.th,type:"normal",waves:oc.waves,factor:oc.factor,hpFactor:oc.factor,affix:null,chal:null,maxLives:1,startLives:1,seed:oc.day*29+5};
  }
  // speed (Contra o Tempo)
  return{mode:"speed",r:2,s:5,hard:false,endless:false,key:"c_speed",n:"Contra o Tempo",rn:"Ruínas de Areia",th:"sand",type:"normal",waves:10,factor:1.75,hpFactor:1.75,affix:null,chal:null,timed:true};
}
function normSpec(spec){
  if(spec&&spec.mode)return{...spec,endless:false};
  if(typeof spec==="number")return spec>=6?{endless:true}:{r:Math.max(0,Math.min(5,spec)),s:10,hard:false,endless:false};
  if(spec&&spec.endless)return{endless:true};
  return{r:Math.max(0,Math.min(5,Number(spec&&spec.r)||0)),s:Math.max(1,Math.min(10,Number(spec&&spec.s)||1)),hard:!!(spec&&spec.hard),endless:false};
}

