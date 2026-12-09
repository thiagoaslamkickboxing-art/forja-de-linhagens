function realmMult(){return(!G||!G.ph||G.ph.endless)?{hp:1,d:1}:(REALM_MULT[G.ph.r]||{hp:1,d:1})}
function hpBase(n){if(G.ph.endless){const E=ENDLESS;let h=BAL.hp*E.hp0;for(let i=2;i<=n;i++)h*=i<=E.e1?E.g1:i<=E.e2?E.g2:E.g3;return h*G.affHp}return BAL.hp*G.ph.hpFactor*realmMult().hp*dpow(BAL.g,n-1)*G.affHp}
function dpsBase(n){return G.ph.endless?BAL.d*ENDLESS.d0*dpow(ENDLESS.dg,n-1)*G.affD:BAL.d*dpow(G.ph.factor,0.85)*realmMult().d*dpow(BAL.dg,n-1)*G.affD}
function pool(i,n){const p=["g","g","g"];if(n>=2)p.push("r");if(n>=4)p.push("b");if(i>=1&&n>=2)p.push("a");if(i>=1&&n>=3)p.push("f");if(i>=2&&n>=3)p.push("h","l");if(i>=3&&n>=3)p.push("s");if(i>=4)p.push("b","a","f");return p}
const PATN={linha:"Linha",lança:"Ponta de lança",pinça:"Pinça",enxame:"Enxame"};
function genWave(n){
  const ph=G.ph,R=rng(G.seed*7919+n*104729+(ph.r*13+ph.s*7)),q=[],endless=!!ph.endless,ei=endless?Math.min(5,Math.floor(n/7)):ph.r;
  if(ph.mode==="boss"){
    const esc=["g","r","a","b"];
    for(let j=0;j<4;j++)q.push({k:esc[j],col:[0,1,3,4][j],t:0.5+j*0.5});
    q.push({k:"boss",col:2,t:2.8});
    return{pat:"lança",hot:2,list:q};
  }
  if(ph.mode==="puzzle"){
    const pz=ph.puzzle,pat=pz.pat||"linha",hot=2,cnt=Math.min(12,4+2*n);
    const colFor=j=>{if(pat==="pinça")return j%2===0?0:4;if(pat==="lança")return[2,2,1,3,2][j%5];return j%5};
    for(let j=0;j<cnt;j++)q.push({k:pz.pool[j%pz.pool.length],col:colFor(j),t:0.5+j*(pat==="enxame"?0.28:0.55)});
    return{pat,hot,list:q};
  }
  const swarm=n>=3&&n%4===3;
  let pat=swarm?"enxame":n<3?"linha":["linha","lança","pinça","lança"][Math.floor(R()*4)];
  if(pat==="pinça"&&n<4)pat="linha";
  const hot=Math.floor(R()*LANES);
  let cnt=swarm?Math.min(44,10+4*n):Math.min(32,5+2*n);
  if(ph.type==="treasure")cnt=Math.max(4,Math.round(cnt*0.55));
  const pl=pool(ei,n);
  const colFor=()=>{const r=R();if(pat==="lança")return r<0.7?Math.max(0,Math.min(4,hot+(R()<0.7?0:R()<0.5?-1:1))):Math.floor(R()*5);if(pat==="pinça")return r<0.75?(R()<0.5?0:4):Math.floor(R()*5);return Math.floor(R()*5)};
  for(let j=0;j<cnt;j++){let k=swarm?"m":pl[Math.floor(R()*pl.length)];if(!swarm&&(G.affFly>0||G.affSh>0)){if(R()<G.affFly)k="f";else if(R()<G.affSh)k="a"}q.push({k,col:colFor()})}
  if((!endless&&ph.type==="boss"&&n===ph.waves)||(endless&&n%5===0))q.push({k:"boss",col:1+Math.floor(R()*3)});
  let t=0.5;const gap=ph.type==="treasure"?(swarm?0.16:0.34):(swarm?0.2:0.5);
  for(let j=0;j<q.length;j++){q[j].t=t;t+=q[j+1]&&q[j+1].k==="boss"?2:(j%4===3)?(ph.type==="treasure"?1:1.5):gap}
  return{pat,hot,list:q};
}
function preview(w){const out=[];for(let c=0;c<LANES;c++)out.push({n:0,k:{}});for(const e of w.list){const o=out[e.col];o.n++;o.k[e.k]=(o.k[e.k]||0)+1}for(const o of out){let b=null;for(const k in o.k)if(!b||k==="boss"||(b!=="boss"&&o.k[k]>o.k[b]))b=k;o.top=b}return out}
function startWave(early){
  if(G.inWave||G.over)return;
  if(early&&G.nextT>0&&!(G.ph&&G.ph.mode==="tutorial")){
    const saved=Math.ceil(Math.max(0,G.nextT)),b=Math.round(saved*PREP_GOLD_PER_SEC);
    if(b>0){
      G.gold+=b;
      G.floats.push({x:2,y:EROWS+0.8,t:1.4,txt:"+"+b+" essência (prep.)",col:"#a89cff"});
      toast("Onda antecipada","+"+b+" de essência ("+saved+"s poupados)");
    }
  }
  if(G.ph.endless&&G.wave>1&&G.wave%10===1){const a=AFF[Math.floor(rnd()*AFF.length)];G.aff.push(a.n);if(a.hp)G.affHp*=a.hp;if(a.d)G.affD*=a.d;if(a.s)G.affS*=a.s;if(a.fly)G.affFly+=a.fly;if(a.shield)G.affSh+=a.shield;toast("Afixo da fenda: "+a.n,"Ele se acumula até o fim da corrida.");G.next=genWave(G.wave)}
  if(G.ph.endless){
    loadRealmEnemies(battleTheme());
    if(G.wave%5===0)loadRealmEnemies(BOSS_ORDER[Math.floor(G.wave/5)%6]);
  }
  if(G.ph.endless&&G.bgTh!==battleTheme())buildBg();
  G.started=true;G.angel=0;G.celRev=0;const w=G.next||genWave(G.wave);G.queue=w.list.map(e=>({...e}));G.next=null;G.waveT=0;G.waveN=G.queue.length;G.inWave=true;sfx("wave");
  const hCapM=typeof resoHealCapMul==="function"?resoHealCapMul():1;
  for(const u of [...G.units])if(!u.minion&&!u.down){u.rebirth=0;u.revivedWave=0;u.healBudget=u.mhp*HEAL_CAP_PER_SEC*hCapM;const ab=ABIL[u.cls];if(ab&&ab.minion)spawnMinion(u);else if(ab&&ab.trap&&!G.traps.some(t=>t.owner===u))plantTrap(u)}
  waveStartC(); // brotos do Arquidruida (battle/abilities-c.js)
  const boss=G.queue.some(e=>e.k==="boss");
  if(window.AUDIO){
    if(boss)window.AUDIO.playMusic("m_chefe",1.5);
    else if(G.ph.endless)window.AUDIO.playMusic(battleMusicId(),1.5);
  }
  G.banner={txt:boss?bossFor(G.wave)[1]+"!":w.pat==="enxame"?"Enxame!":"Onda "+G.wave,t:1.3,col:boss?"#ff7a5c":"#ffe9a3"};
  if(window.TUT&&window.TUT.isActive())window.TUT.onAction("wave");
  sel=null;selAutoHide=0;ui();
}
function weakest(){let best=0,bv=1e9;for(let c=0;c<LANES;c++){let v=0;for(const u of G.units)if(!u.down&&u.col===c)v+=C[u.cls].tier;if(v<bv){bv=v;best=c}}return best}
function spawn(k,col,y){
  const T=ET[k],F=FOES[G.ph.th],n=G.wave;let lk;
  if(k==="g")lk=F.g;else if(k==="r"||k==="m")lk=F.r;else if(k==="b")lk=F.b;else if(k==="boss")lk=F.boss;else lk=XL[k];
  if(T.charge)col=weakest();
  const hp=hpBase(n)*T.hp*(k==="boss"&&!(!G.ph.endless&&n===G.ph.waves)?(G.ph.endless?ENDLESS.bossHp:0.55):1)*(k==="boss"&&G.ph.bossHpMult?G.ph.bossHpMult:1);
  const gm=G.ph.type==="treasure"?1.5:1;
  const dm=k==="boss"&&G.ph.bossDpsMult?G.ph.bossDpsMult:1;
  const en={k,col,x:col,y:y==null?-0.7:y,lk:lk[0],eh:lk[1],hp,max:hp,dps:dpsBase(n)*T.dps*dm,spd:T.spd*G.affS,sz:T.sz,boss:k==="boss",fly:!!T.fly,shield:!!T.shield,healK:T.heal?1:0,split:!!T.split,wall:T.wall,gold:Math.max(1,Math.round((3+Math.floor(n/4))*T.gold*gm)),hitT:0,slowT:0,slowF:0,stunT:0,stunCd:0,burnT:0,burnD:0,burnG:0,burnK:0,poisT:0,poisD:0,poisS:0,weakT:0,weakA:0,markT:0,lumenT:0,umbraT:0,eclipseT:0,shatter:0,reactCd:0,bleedT:0,bleedD:0,liftT:0,liftCd:0,fractT:0,blindT:0,bonus:0,acd:0.5,fight:0,roar:k==="boss"?5:0,dead:false,walk:rnd()*6,lim:WALLY};
  G.enemies.push(en);
  if(y==null)puff(col,-0.3,6,"#b98cff",1,0.4,0.05);
  return en;
}
