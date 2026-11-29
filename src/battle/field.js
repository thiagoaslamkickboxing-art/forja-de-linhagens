/* ================= campo em colunas ================= */
const LANES=5,FROWS=3,EROWS=6,WALLY=EROWS+FROWS;
const PH_HP=[1,1.6,2.15,2.75,3.35,4.05,1];
const BAL={hp:128,g:1.165,d:20.5,dg:1.09,eg:1.35};
// Multiplicador editável de HP e dano dos inimigos por reino (R1..R6)
const REALM_MULT=[
  {hp:0.45,d:0.45}, // R1 - Clareira dos Vaga-lumes
  {hp:0.64,d:0.64}, // R2 - Pântano Sussurrante
  {hp:0.83,d:0.83}, // R3 - Ruínas de Areia
  {hp:1.30,d:1.30}, // R4 - Passo Gelado
  {hp:1.22,d:1.22}, // R5 - Forja Vulcânica
  {hp:2.35,d:2.35}  // R6 - Portões do Abismo
];
function roleOf(c){if(c.id==="cleriga"||(c.fxm.buff||0)>=3)return"SUPP";const a=c.look.a;return a==="arco"?"A":(a==="cajado"||a==="orbe"||a==="livro")?"M":"V"}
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
for(const id in C)C[id].role=roleOf(C[id]);
const ET={
 g:{n:"soldado",hp:1,dps:1,spd:0.55,sz:1,wall:5,gold:1},
 r:{n:"batedor",hp:0.55,dps:0.7,spd:1.0,sz:0.88,wall:3,gold:1},
 b:{n:"bruto",hp:3,dps:2.4,spd:0.33,sz:1.28,wall:12,gold:2},
 a:{n:"escudeiro",hp:1.5,dps:0.9,spd:0.45,sz:1.05,wall:6,gold:2,shield:1},
 f:{n:"voador",hp:0.7,dps:0.8,spd:0.7,sz:0.95,wall:4,gold:2,fly:1},
 h:{n:"curandeiro",hp:1.1,dps:0.5,spd:0.5,sz:1,wall:4,gold:2,heal:1},
 l:{n:"investidor",hp:1.2,dps:1.2,spd:0.8,sz:1,wall:6,gold:2,charge:1},
 s:{n:"divisor",hp:1.5,dps:1,spd:0.5,sz:1.1,wall:6,gold:2,split:1},
 m:{n:"enxame",hp:0.3,dps:0.4,spd:0.85,sz:0.72,wall:2,gold:0.5},
 boss:{n:"CHEFE",hp:14,dps:5,spd:0.25,sz:1.75,wall:35,gold:12}
};
const XL={a:["orc,elmo,espada",210],f:["goblin,chifres,adaga",270],h:["goblin,folhas,cajado",130],l:["orc,bandana,lanca",15],s:["morto,nenhum,punhos",285]};
const AFF=[
  {n:"Couraça",hp:1.2,desc:"Inimigos com +20% de vida"},
  {n:"Fúria",d:1.2,desc:"Inimigos causam +20% de dano"},
  {n:"Pressa",s:1.1,desc:"Inimigos 10% mais rápidos"},
  {n:"Céu negro",fly:0.15,desc:"+15% de inimigos voadores"},
  {n:"Escudos",shield:0.15,desc:"+15% de escudeiros"}
];

let G=null,sel=null,drag=null;
function fresh(spec){
  if(typeof fxClear==="function")fxClear();
  const sp=normSpec(spec),ph=sp.mode?makeChallengeStage(sp):sp.endless?makeEndless():makeStage(sp.r,sp.s,sp.hard);
  let gold=ph.startGold!=null?ph.startGold:(120+30*Math.min(ph.r,5));
  if(ph.chal&&ph.chal.k==="halfGold")gold=Math.floor(gold/2);
  const maxLives=ph.maxLives||100,lives=ph.startLives!=null?ph.startLives:maxLives;
  const deck=ph.deck&&ph.deck.length?[...ph.deck]:[...P.deck];
  const g={spec:sp,idx:ph.r,ph,gold,lives,maxLives,deck,fixedLv:ph.fixedLv||0,noSummon:!!ph.noSummon,wave:1,summons:0,xp:0,gems:0,units:[],enemies:[],shots:[],floats:[],arcs:[],queue:[],parts:[],decals:[],traps:[],mFade:[],flash:0,supDim:0,godFx:null,shake:0,waveT:0,battleT:0,speedT:0,maxUnits:0,madeT3:false,meteors:0,inWave:false,over:false,speed:1,paused:false,mana:0,aim:false,started:false,next:null,nextT:0,banner:null,syn:{},cnt:{},lin:{},linTier:{},linPrev:{},linFlash:{},celRev:0,celT:1,tip:0,kills:0,cdG:0,cdR:0,cdH:0,gritoT:0,rajadaT:0,aff:[],affHp:1,affD:1,affS:1,affFly:0,affSh:0,noMeteor:false,blocked:new Set(),seed:ph.seed!=null?ph.seed:Math.floor(Math.random()*1e6),wallT:0};
  if(Array.isArray(ph.affixes))for(const a of ph.affixes){if(!a)continue;g.aff.push(a.n);if(a.hp)g.affHp*=a.hp;if(a.d)g.affD*=a.d;if(a.s)g.affS*=a.s;if(a.fly)g.affFly+=a.fly;if(a.shield)g.affSh+=a.shield}
  if(ph.affix){const a=ph.affix;g.aff.push(a.n);if(a.hp)g.affHp*=a.hp;if(a.d)g.affD*=a.d;if(a.s)g.affS*=a.s;if(a.fly)g.affFly+=a.fly;if(a.shield)g.affSh+=a.shield}
  if(ph.chal){
    const ck=ph.chal.k;g.aff.push(ph.chal.n);
    if(ck==="noMeteor"||ck==="fastNoMet")g.noMeteor=true;
    if(ck==="fast30"||ck==="fastNoMet")g.affS*=1.3;
    if(ck==="block15")g.blocked=new Set([0,4]);
  }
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
  return 70*Math.pow(2,(c?c.tier:1)-1)*R.hp*u.pw*(1+dmgBonus())*gMul;
}
const HEAL_CAP_PER_SEC=0.08; // Teto editável de cura por herói: máx. 8% PV/s (auras + CELESTIAL + habilidades)
function healHero(u,amt){
  if(!u||u.down||amt<=0)return 0;
  const maxB=u.mhp*HEAL_CAP_PER_SEC;
  if(u.healBudget==null)u.healBudget=maxB;
  const allow=Math.min(amt,Math.max(0,u.healBudget),Math.max(0,u.mhp-u.hp));
  if(allow<=0)return 0;
  u.healBudget-=allow;
  u.hp=Math.min(u.mhp,u.hp+allow);
  return allow;
}
function addUnit(cls,col,r,rar,lvf){
  const c=C[cls],ur=(rar&&RAR[rar])?rar:(c.rar||"C"),ul=lvf!=null?lvf:(c.tier===1?(G&&G.fixedLv?Math.pow(1.12,G.fixedLv-1):heroLvf(cls)):1);
  const ab=ABIL[cls];
  const u={cls,col,r,x:col,y:uy(r),rar:ur,lvf:ul,pw:RAR[ur].m*ul,cd:Math.random()*0.4,atk:0,face:1,buff:0,auraSpd:0,auraDmg:0,auraDr:0,auraSlow:0,stun:0,pop:1,down:false,hpT:0,hk:Math.random(),trapT:ab&&ab.trapCd?ab.trapCd:0,echoT:ab&&ab.echoCd?ab.echoCd:0,atkN:0,revivedWave:0,dmgDone:0};
  u.mhp=heroMaxHp(u);u.hp=u.mhp;u.healBudget=u.mhp*HEAL_CAP_PER_SEC;
  G.units.push(u);
  const realN=G.units.filter(x=>!x.minion).length;
  if(realN>G.maxUnits)G.maxUnits=realN;
  recalc();return u;
}
function unitAt(col,r){return G.units.find(u=>u.col===col&&u.r===r)}
function place(u,col,r){u.col=col;u.r=r;u.x=col;u.y=uy(r)}
function freeCells(){const o=[];for(let r=0;r<FROWS;r++)for(let c=0;c<LANES;c++)if(!(G&&G.blocked&&G.blocked.has(c))&&!unitAt(c,r))o.push([c,r]);return o}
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
  for(const u of G.units){u.buff=0;u.auraSpd=0;u.auraDmg=0;u.auraDr=0;u.auraSlow=0}
  for(const s of G.units){
    if(s.down||s.minion)continue;
    const ab=ABIL[s.cls];
    if(ab&&(ab.globalDmg||ab.globalSpd||ab.globalDr)){
      for(const u of G.units){
        if(u.down)continue;
        if(ab.globalSpd)u.auraSpd=Math.min(0.65,u.auraSpd+ab.globalSpd);
        if(ab.globalDmg)u.auraDmg=Math.min(0.55,u.auraDmg+ab.globalDmg);
        if(ab.globalDr)u.auraDr=Math.min(0.40,u.auraDr+ab.globalDr);
      }
    }else if(ab&&(ab.auraSpd||ab.auraDmg||ab.auraDr||ab.auraSlow)){
      for(const u of G.units){
        if(u===s||u.down)continue;
        if(Math.abs(u.col-s.col)+Math.abs(u.r-s.r)===1){
          if(ab.auraSpd)u.auraSpd=Math.min(0.65,u.auraSpd+ab.auraSpd);
          if(ab.auraDmg)u.auraDmg=Math.min(0.55,u.auraDmg+ab.auraDmg);
          if(ab.auraDr)u.auraDr=Math.min(0.40,u.auraDr+ab.auraDr);
          if(ab.auraSlow)u.auraSlow=Math.max(u.auraSlow,ab.auraSlow);
        }
      }
    }else{
      const p=unitFxm(s).buff;
      if(p)for(const u of G.units)if(u!==s&&!u.down&&Math.abs(u.col-s.col)<=1&&Math.abs(u.r-s.r)<=1)u.buff=Math.min(1,u.buff+0.10+0.06*p);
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
    dmg:c.dmg*R.dmg*u.pw*(1+dmgBonus())*(1+(G.syn[c.s]||0))*(schLegDone(c.s)?1.05:1)*arcMul*(1+(u.auraDmg||0)),
    rate:c.rate*(1+u.buff+(u.auraSpd||0))*feraMul*(G.rajadaT>0&&c.role!=="V"?2:1),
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
  puff(u.col,y,6,ab.trap==="mina_gelo"?"#9eeeff":ab.trap==="poca"?"#86d957":ab.trap==="runa"?"#ffe55c":"#ff9a5c",1.1,0.35,0.045);
}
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
  const s=st(u),kind=ab.minion,isRng=kind==="torreta",schCol=SCH[C[u.cls].s].c;
  const m={
    cls:u.cls,col,r,x:col,y:uy(r),rar:u.rar,lvf:u.lvf,pw:u.pw,
    minion:true,mKind:kind,owner:u,
    mhpBase:Math.max(25,u.mhp*(ab.mHp||0.6)),mhp:Math.max(25,u.mhp*(ab.mHp||0.6)),hp:Math.max(25,u.mhp*(ab.mHp||0.6)),
    mDmg:s.dmg*(ab.mDmg||0.55),mRate:s.rate*(ab.mRate||1.0),mRange:isRng?5.2:1.4,
    cd:0.25,atk:0,face:1,buff:0,auraSpd:0,auraDmg:0,auraDr:0,auraSlow:0,stun:0,pop:1,down:false,hpT:0,hk:1
  };
  G.units.push(m);
  puff(m.x,m.y,12,schCol,1.5,0.45,0.055);
  puff(m.x,m.y,6,"#ffffff",0.95,0.38,0.042);
  G.floats.push({x:m.x,y:m.y-0.35,t:0.9,txt:kind==="lobo"?"Lobo!":kind==="esqueleto"?"Esqueleto!":kind==="broto"?"Broto!":"Torreta!",col:schCol});
  recalc();
}
