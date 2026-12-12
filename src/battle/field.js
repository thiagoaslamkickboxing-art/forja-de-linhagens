/* ================= campo em colunas ================= */
const LANES=5,FROWS=3,EROWS=6,WALLY=EROWS+FROWS;
function roleOf(c){if(typeof ROLE_OVERRIDE!=="undefined"&&ROLE_OVERRIDE[c.id])return ROLE_OVERRIDE[c.id];if(c.id==="cleriga"||(c.fxm.buff||0)>=3)return"SUPP";const a=c.look.a;return a==="arco"?"A":(a==="cajado"||a==="orbe"||a==="livro")?"M":"V"}
const ROLE={
  V:{n:"Vanguarda",hp:2.6,dmg:1.35,rng:1.35},
  A:{n:"Atirador",hp:0.9,dmg:0.9,rng:7.5},
  M:{n:"Mago",hp:1,dmg:1,rng:4.8},
  SUPP:{n:"Suporte",hp:1.3,dmg:0.6,rng:4},
  SUP:{n:"Suporte",hp:1.3,dmg:0.6,rng:4},
  ARM:{n:"Armadilheiro",hp:1.0,dmg:1.0,rng:4.8},
  INV:{n:"Invocador",hp:1.1,dmg:0.9,rng:4.8},
  CAT:{n:"Catalisador",hp:1.0,dmg:1.0,rng:4.8}
};
const FAMILY={};
for(const id in C){
  C[id].role=roleOf(C[id]);
  FAMILY[id]=C[id].role==="V"?"fr":"di";
  if(C[id].tier>1&&C[id].tier<5){
    for(const k of C[id].rec.split(" ")){
      if(!RES[C[id].tier][k])RES[C[id].tier][k]={};
      RES[C[id].tier][k][FAMILY[id]]=id;
    }
  }
}
function fusionFamily(a,b){
  const isCat=id=>(typeof heroTRole==="function"?heroTRole(id):((FROLE[id]&&FROLE[id].tr)||(ABIL[id]&&ABIL[id].role)))==="CAT";
  const ca=isCat(a.cls),cb=isCat(b.cls);
  if(ca&&cb)return FAMILY[b.cls]||"di";
  if(cb)return FAMILY[a.cls]||"di";
  return FAMILY[b.cls]||"di";
}

let G=null,sel=null,drag=null;
function fresh(spec){
  if(typeof fxClear==="function")fxClear();
  const sp=normSpec(spec),ph=sp.mode?makeChallengeStage(sp):sp.endless?makeEndless():makeStage(sp.r,sp.s,sp.hard);
  if(spec&&typeof spec==="object"&&ARCH[spec.arch]){sp.arch=spec.arch;if(spec.archLv)sp.archLv=spec.archLv} // Arquiteto explícito fica no G.spec (gravação/replay)
  let gold=ph.startGold!=null?ph.startGold:(120+30*Math.min(ph.r,5));
  if(ph.chal&&ph.chal.k==="halfGold")gold=Math.floor(gold/2);
  const maxLives=ph.maxLives||100,lives=ph.startLives!=null?ph.startLives:maxLives;
  const deck=ph.deck&&ph.deck.length?[...ph.deck]:[...P.deck];
  const g={spec:sp,idx:ph.r,ph,gold,lives,maxLives,flyWallLost:0,deck,fixedLv:ph.fixedLv||0,noSummon:!!ph.noSummon,wave:1,summons:0,xp:0,gems:0,units:[],enemies:[],shots:[],floats:[],arcs:[],queue:[],parts:[],decals:[],traps:[],pools:[],barriers:[],mFade:[],flash:0,supDim:0,godFx:null,shake:0,waveT:0,battleT:0,speedT:0,maxUnits:0,madeT3:false,archUses:0,inWave:false,over:false,speed:1,paused:false,mana:0,aim:false,started:false,next:null,nextT:0,banner:null,syn:{},cnt:{},lin:{},linTier:{},linPrev:{},linFlash:{},celRev:0,celT:1,tip:0,kills:0,sancT:0,surgeT:0,nightT:0,gustT:0,aff:[],affHp:1,affD:1,affS:1,affFly:0,affSh:0,noArch:false,blocked:new Set(),seed:(spec&&spec.seed!=null)?((Number(spec.seed)||0)|0):ph.seed!=null?ph.seed:Math.floor(Math.random()*1e6),wallT:0,reactN:{},maxStunRun:0};
  if(Array.isArray(ph.affixes))for(const a of ph.affixes){if(!a)continue;g.aff.push(a.n);if(a.hp)g.affHp*=a.hp;if(a.d)g.affD*=a.d;if(a.s)g.affS*=a.s;if(a.fly)g.affFly+=a.fly;if(a.shield)g.affSh+=a.shield}
  if(ph.affix){const a=ph.affix;g.aff.push(a.n);if(a.hp)g.affHp*=a.hp;if(a.d)g.affD*=a.d;if(a.s)g.affS*=a.s;if(a.fly)g.affFly+=a.fly;if(a.shield)g.affSh+=a.shield}
  if(ph.chal){
    const ck=ph.chal.k;g.aff.push(ph.chal.n);
    if(ck==="noMeteor"||ck==="fastNoMet")g.noArch=true; // chaves antigas mantidas: bloqueiam o Arquiteto
    if(ck==="fast30"||ck==="fastNoMet")g.affS*=1.3;
    if(ck==="block15")g.blocked=new Set([0,4]);
  }
  if(spec&&spec.pvp){g.pvp=spec.pvp;g.fixedLv=PVP.lv;g.ph.n=g.ph.rn=spec.pvp.mode==="race"?"Corrida da semana":"Duelo"} // PvP (teste): nível nivelado, ver battle/pvp.js
  g.colMul=colMulTable(!!g.pvp); // bônus de coleção congelado (src/data/mastery.js)
  g.reso=typeof calcResonance==="function"?calcResonance(deck):null; // Ressonância: 6 heróis da mesma escola
  g.arch=archFor(spec); // Arquiteto da partida (battle/architect.js)
  rndSeed(g.seed);g.stepN=0;recStart(g); // sorteio da partida (rnd), passos fixos e gravação das ações (battle/replay.js)
  return g;
}
const uy=r=>EROWS+r+0.5;
const hasTag=(u,tag)=>!!(u&&!u.minion&&heroTags(u.cls).includes(tag));
const linTier=tag=>(G&&G.linTier&&G.linTier[tag])||0;
function linVal(tag){
  const t=linTier(tag),m=LINEAGE_META[tag];
  if(!m||t<2)return 0;
  return t>=4?m.v[2]:t>=3?m.v[1]:m.v[0];
}
const durMult=()=>1+linVal("ELEMENTAL");
function heroMaxHp(u){
  if(u.minion)return u.mhpBase||60;
  const c=C[u.cls],R=safeEntry(ROLE,c&&c.role,"ROLE",ROLE.V),gMul=hasTag(u,"GUERREIRO")?(1+linVal("GUERREIRO")):1;
  const hpM=((ABIL[u.cls]&&ABIL[u.cls].hpMul)?1+ABIL[u.cls].hpMul:1)*((FROLE[u.cls]&&FROLE[u.cls].hpMul)?1+FROLE[u.cls].hpMul:1); // Fase B: +X% de vida (guardiaoP, rochedo, behemoth...)
  return 70*dpow(2,(c?c.tier:1)-1)*R.hp*u.pw*colMul(u.cls)*gMul*hpM; // colMul: maestria/afinidade/Deus (era 1+dmgBonus do nível do jogador)
}
function healHero(u,amt){
  if(!u||u.down||amt<=0)return 0;
  const hM=typeof resoHealMul==="function"?resoHealMul():1;
  const capM=typeof resoHealCapMul==="function"?resoHealCapMul():1;
  const maxB=u.mhp*HEAL_CAP_PER_SEC*capM;
  if(u.healBudget==null)u.healBudget=maxB;
  const allow=Math.min(amt*hM,Math.max(0,u.healBudget),Math.max(0,u.mhp-u.hp));
  if(allow<=0)return 0;
  u.healBudget-=allow;
  u.hp=Math.min(u.mhp,u.hp+allow);
  return allow;
}
function addUnit(cls,col,r,rar,lvf){
  const c=C[cls],ur=(rar&&RAR[rar])?rar:(c.rar||"C"),ul=lvf!=null?lvf:(c.tier===1?(G&&G.fixedLv?dpow(1.12,G.fixedLv-1+(G.pvp?(RAR_LV_OFF[c.rar]||0):0)):heroLvf(cls)):1);
  const ab=ABIL[cls];
  const u={cls,col,r,x:col,y:uy(r),rar:ur,lvf:ul,pw:RAR[ur].m*ul,cd:rnd()*0.4,atk:0,face:1,buff:0,auraSpd:0,auraDmg:0,auraDr:0,auraSlow:0,stun:0,pop:1,down:false,hpT:0,hk:rnd(),trapT:ab&&ab.trapCd?ab.trapCd:0,echoT:ab&&ab.echoCd?ab.echoCd:0,atkN:0,revivedWave:0,dmgDone:0};
  u.mhp=heroMaxHp(u);u.hp=u.mhp;u.healBudget=u.mhp*HEAL_CAP_PER_SEC*(typeof resoHealCapMul==="function"?resoHealCapMul():1);
  G.units.push(u);
  const realN=G.units.filter(x=>!x.minion).length;
  if(realN>G.maxUnits)G.maxUnits=realN;
  recalc();return u;
}
function unitAt(col,r){return G.units.find(u=>u.col===col&&u.r===r)}
function place(u,col,r){u.col=col;u.r=r;u.x=col;u.y=uy(r)}
function freeCells(){const o=[];for(let r=0;r<FROWS;r++)for(let c=0;c<LANES;c++)if(!(G&&G.blocked&&G.blocked.has(c))&&!unitAt(c,r))o.push([c,r]);return o}
// Só visuais: usam Math.random (não o sorteio da partida), porque dependem da qualidade gráfica do aparelho (FXQ).
function puff(x,y,n,col,spd,life,r){if(G.parts.length>450)return;if(FXQ.part<1)n=Math.max(1,Math.round(n*FXQ.part));for(let i=0;i<n;i++){const a=Math.random()*6.283,v=spd*(0.4+Math.random()*0.6);G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:life*(0.6+Math.random()*0.4),l:life,col,r:r*(0.6+Math.random()*0.6)})}}
function mote(x,y,vx,vy,life,col,r){if(FXQ.part<1&&Math.random()>FXQ.part)return;if(G.parts.length<450)G.parts.push({x,y,vx,vy,t:life,l:life,col,r})}
const ELC={fire:"#ff8a3c",ice:"#a8e4ff",bolt:"#ffe55c",venom:"#86d957",dark:"#b98cff",holy:"#ffe9a3"};
function shotStyle(c){const L=c.look,m=c.fxm;return{form:L.a==="arco"?"arrow":(L.a==="cajado"||L.a==="orbe"||L.a==="livro")?"magic":"slash",el:m.burn?"fire":m.slow?"ice":(m.stun||m.chain)?"bolt":m.poison?"venom":m.weaken?"dark":m.buff?"holy":"plain"}}
function recalc(){
  const cnt={},linSets={};
  for(const k of LINEAGE_ORD)linSets[k]=new Set();
  for(const u of G.units){
    if(u.minion)continue;
    const k=C[u.cls].s;cnt[k]=(cnt[k]||0)+1;
    for(const tg of heroTags(u.cls))if(linSets[tg])linSets[tg].add(u.cls);
  }
  G.cnt=cnt;G.syn={};for(const k in cnt)G.syn[k]=cnt[k]>=4?0.25:cnt[k]>=2?0.1:0;
  for(const tg of LINEAGE_ORD){
    const n=linSets[tg].size,th=LINEAGE_META[tg].th;
    const tier=n>=th[2]?4:n>=th[1]?3:n>=th[0]?2:0;
    G.lin[tg]=n;G.linTier[tg]=tier;
    if(tier>(G.linPrev[tg]||0))G.linFlash[tg]=1.1;
    G.linPrev[tg]=tier;
  }
  const bMul=typeof resoBuffMul==="function"?resoBuffMul():1;
  for(const u of G.units){u.buff=0;u.auraSpd=0;u.auraDmg=0;u.auraDr=0;u.auraSlow=0;u.auraBurn=0;u.auraDodge=0}
  for(const s of G.units){
    if(s.down||s.minion)continue;
    const ab=ABIL[s.cls];
    if(ab&&(ab.globalDmg||ab.globalSpd||ab.globalDr||ab.globalDodge)){
      for(const u of G.units){
        if(u.down)continue;
        if(ab.globalSpd)u.auraSpd=Math.min(0.65*bMul,u.auraSpd+ab.globalSpd*bMul);
        if(ab.globalDmg)u.auraDmg=Math.min(0.55*bMul,u.auraDmg+ab.globalDmg*bMul);
        if(ab.globalDr)u.auraDr=Math.min(0.40,u.auraDr+ab.globalDr);
        if(ab.globalDodge)u.auraDodge=Math.min(0.30,u.auraDodge+ab.globalDodge);
      }
    }else if(ab&&(ab.auraSpd||ab.auraDmg||ab.auraDr||ab.auraSlow||ab.auraBurn||ab.auraDodge||ab.auraShield)){
      for(const u of G.units){
        if(u===s||u.down)continue;
        if(Math.abs(u.col-s.col)+Math.abs(u.r-s.r)===1){
          if(ab.auraSpd)u.auraSpd=Math.min(0.65*bMul,u.auraSpd+ab.auraSpd*bMul);
          if(ab.auraDmg)u.auraDmg=Math.min(0.55*bMul,u.auraDmg+ab.auraDmg*bMul);
          if(ab.auraDr)u.auraDr=Math.min(0.40,u.auraDr+ab.auraDr);
          if(ab.auraSlow)u.auraSlow=Math.max(u.auraSlow,ab.auraSlow);
          if(ab.auraBurn)u.auraBurn=Math.max(u.auraBurn||0,ab.auraBurn);
          if(ab.auraDodge)u.auraDodge=Math.min(0.30,u.auraDodge+ab.auraDodge);
        }
      }
    }else{
      const p=unitFxm(s).buff;
      if(p)for(const u of G.units)if(u!==s&&!u.down&&Math.abs(u.col-s.col)<=1&&Math.abs(u.r-s.r)<=1)u.buff=Math.min(1*bMul,u.buff+(0.10+0.06*p)*bMul);
    }
  }
  for(const u of G.units){
    if(u.minion)continue;
    const nm=heroMaxHp(u);
    if(Math.abs(nm-u.mhp)>0.5){
      const frac=u.mhp>0?u.hp/u.mhp:1;
      u.mhp=nm;
      if(!u.down)u.hp=Math.min(nm,Math.max(1,nm*frac));
    }
  }
  renderLinBar();
}
const cost=()=>30+4*G.summons;
function st(u){
  if(u.minion)return{dmg:u.mDmg*(1+(u.auraDmg||0)),rate:u.mRate*(1+(u.auraSpd||0)),range:u.mRange};
  const c=C[u.cls],R=safeEntry(ROLE,c&&c.role,"ROLE",ROLE.V);
  const arcMul=(hasTag(u,"ARCANO")&&(c.role==="M"||shotStyle(c).form==="magic"))?(1+linVal("ARCANO")):1;
  const feraMul=hasTag(u,"FERA")?(1+linVal("FERA")):1;
  return{
    dmg:c.dmg*R.dmg*u.pw*colMul(u.cls)*(1+(G.syn[c.s]||0))*weekSchoolDmgMul(c.s)*arcMul*(1+(u.auraDmg||0)),
    rate:c.rate*(1+u.buff+(u.auraSpd||0))*feraMul*archRateMul(c.role)*(1+(u.spdBonus||0))*((FROLE[u.cls]&&FROLE[u.cls].fury&&u.hp<u.mhp*0.5)?1+FROLE[u.cls].fury:1),
    range:R.rng
  };
}
function plantTrap(u){
  if(!G||!u||u.down||u.minion)return;
  const ab=ABIL[u.cls];if(!ab||!ab.trap)return;
  const mine=G.traps.filter(t=>t.owner===u);
  if(mine.length>=(ab.trapMax||2))return;
  let y=EROWS-0.95-mine.length*1.55;
  if(mine.some(t=>Math.abs(t.y-y)<0.8))y=Math.max(1.1,EROWS-2.4);
  G.traps.push({owner:u,cls:u.cls,sch:C[u.cls].s,kind:ab.trap,col:u.col,y,rad:ab.rad||1.0,dmg:st(u).dmg*(ab.dmgPct||1),ab,pop:1});
  puff(u.col,y,6,trapColor(ab.trap,C[u.cls].s),1.1,0.35,0.045);sfx("trap_set");
}
// Cor de cada armadilha (puff ao plantar/disparar e desenho de fallback)
function trapColor(kind,sch){return kind==="mina_gelo"?"#9eeeff":kind==="poca"?"#86d957":kind==="runa"?"#ffe55c":kind==="selo"?"#ffe27a":kind==="mina_vento"?"#bff6ea":kind==="areia_movedica"?"#c48a4a":"#ff9a5c"}
function vanishMinion(mn){
  if(!G||!mn)return;
  const col=SCH[C[mn.cls].s]?SCH[C[mn.cls].s].c:"#9fd3ff";
  puff(mn.x,mn.y,14,col,1.7,0.4,0.055);
  puff(mn.x,mn.y,8,"#ffffff",1.0,0.4,0.04);
  if(G.mFade)G.mFade.push({x:mn.x,y:mn.y,col:col,kind:mn.mKind,t:0.4,max:0.4});
}
function spawnMinion(u){
  if(!G||!u||u.down||u.minion)return;
  const ab=ABIL[u.cls];if(!ab||!ab.minion)return;
  if(G.units.some(x=>x.minion&&x.owner===u))return;
  const cells=freeCells();if(!cells.length)return;
  cells.sort((a,b)=>(Math.abs(a[0]-u.col)+Math.abs(a[1]-u.r))-(Math.abs(b[0]-u.col)+Math.abs(b[1]-u.r)));
  const[col,r]=cells[0];
  const s=st(u),kind=ab.minion,isRng=kind==="torreta"||kind==="querubim"||kind==="falcao",schCol=SCH[C[u.cls].s].c;
  const m={
    cls:u.cls,col,r,x:col,y:uy(r),rar:u.rar,lvf:u.lvf,pw:u.pw,
    minion:true,mKind:kind,owner:u,
    mhpBase:Math.max(25,u.mhp*(ab.mHp||0.6)),mhp:Math.max(25,u.mhp*(ab.mHp||0.6)),hp:Math.max(25,u.mhp*(ab.mHp||0.6)),
    mDmg:s.dmg*(ab.mDmg||0.55),mRate:s.rate*(ab.mRate||1.0),mRange:isRng?5.2:1.4,
    cd:0.25,atk:0,face:1,buff:0,auraSpd:0,auraDmg:0,auraDr:0,auraSlow:0,stun:0,pop:1,down:false,hpT:0,hk:1
  };
  G.units.push(m);sfx("minion_in");
  puff(m.x,m.y,12,schCol,1.5,0.45,0.055);
  puff(m.x,m.y,6,"#ffffff",0.95,0.38,0.042);
  G.floats.push({x:m.x,y:m.y-0.35,t:0.9,txt:kind==="lobo"?"Lobo!":kind==="esqueleto"?"Esqueleto!":kind==="broto"?"Broto!":kind==="golem"?"Golem!":kind==="salamandra"?"Salamandra!":kind==="querubim"?"Querubim!":kind==="falcao"?"Falcão!":kind==="totem"?"Totem!":"Torreta!",col:schCol});
  recalc();
}
