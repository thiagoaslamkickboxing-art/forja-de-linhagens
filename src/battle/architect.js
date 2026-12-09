/* ================= Arquiteto na batalha (substitui Meteoro e as ordens Grito/Rajada/Reagrupar) =================
   G.arch={k,lv}: definido em fresh() por archFor(spec). A ativa passa por act({t:"arch",x,y}) (replay.js).
   Tudo aqui é lógica repetível (rnd/dpow/dhyp); puff/mote/fx são só visuais. */
// Quem é o Arquiteto da partida: spec.arch (desafios, testes) > deck ativo > P.arch.sel > Fogo. Nível vem do save.
function archFor(spec){
  let k=spec&&(spec.mode==="tutorial"?"F":spec.arch); // tutorial: sempre o Meteoro
  if(!ARCH[k]){const d=P&&P.decks&&P.decks[P.activeDeck|0],own=P&&P.arch&&P.arch.own;k=d&&own&&own[d.arch]?d.arch:null}
  if(!ARCH[k])k=P&&P.arch&&P.arch.sel;
  if(!ARCH[k])k="F";
  let lv=spec&&spec.archLv;
  if(!(lv>=1))lv=(P&&P.arch&&P.arch.own&&P.arch.own[k]&&P.arch.own[k].lv)||1;
  return{k,lv:Math.max(1,Math.min(ARCH_LV.max,lv|0))};
}
const archK=()=>(G&&G.arch&&G.arch.k)||"";
const archLv=()=>(G&&G.arch&&G.arch.lv)||1;
const archPw=()=>1+ARCH_LV.pw*(archLv()-1);
const archAt=n=>archLv()>=n; // marco liberado
function archColOf(x){return Math.max(0,Math.min(LANES-1,Math.round(x)))}

// Ativa. x,y só importam para os de alvo (aim). Retorna true se usou.
function archCast(x,y){
  if(!G||G.over||G.noArch||G.mana<100||!G.arch)return false;
  const A=ARCH[G.arch.k];if(!A)return false;
  G.mana=0;G.aim=false;G.archUses=(G.archUses||0)+1;
  const base=hpBase(G.wave),p=archPw();
  G.banner={txt:A.sk+"!",t:1.1,col:A.col};
  if(A.fala)G.archSpeech={txt:A.fala,who:A.n,col:A.col,t0:(typeof performance!=="undefined"?performance.now():0)}; // só visual (balão curto em draw.js)
  switch(G.arch.k){
    case"F":archMeteor(x,y,base,p,A);break;
    case"G":archWinter(x,y,base,p,A);break;
    case"L":archSanctuary(base,p,A);break;
    case"N":archRoots(x,y,base,p,A);break;
    case"R":archSurge(base,p,A);break;
    case"S":archNight(base,p,A);break;
    case"T":archBastion(base,p,A);break;
    case"W":archGale(base,p,A);break;
  }
  if(!(G.ph&&G.ph.mode==="tutorial"))track("spells");
  if(window.TUT&&window.TUT.isActive())window.TUT.onAction("meteor");
  return true;
}
// Fogo: o Meteoro de sempre (raio, dano e atordoamento), escalado pelo nível
function archMeteor(cx,cy,base,p,A){
  const R=archAt(7)?A.rad7:A.rad;
  const blast=(x,y,r,mul)=>{for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-x,e.y-y)<=r){hurt(e,base*(e.boss?A.bossDmg:A.dmg)*p*mul);if(!e.dead){e.burnT=3;e.burnD=Math.max(e.burnD,base*A.burn*p);e.burnG=1;e.stunT=Math.max(e.stunT,e.boss?0.4:A.stun)}}};
  blast(cx,cy,R,1);
  if(archAt(4))addMagmaPool(archColOf(cx),cy,base*A.poolDps*p,A.poolDur,null);
  let c2=null;
  if(archAt(10)){let best=null;for(const e of G.enemies)if(!e.dead&&(!best||e.hp>best.hp))best=e;if(best){c2=[best.x,best.y];blast(best.x,best.y,1.0,A.second)}}
  if(window.GPUFX&&window.GPUFX.on)window.GPUFX.boom(cx,cy); // só visual
  if(FXIMG.meteoro){
    fxSpawn("meteoro",cx+2.2,Math.max(-2.2,cy-3.6),{kind:"meteor",ex:cx,ey:cy,t:0.26,size:1.75*(R/1.4),trail:true,onEnd:()=>{fxImpact("F",cx,cy,2.35);fxSpawn("onda",cx,cy,{kind:"wave",t:0.45,s0:0.4,s1:1.9*(R/1.4),size:1.5})}});
    if(c2)fxSpawn("meteoro",c2[0]+1.6,Math.max(-2.2,c2[1]-3),{kind:"meteor",ex:c2[0],ey:c2[1],t:0.3,size:1.1,trail:true,onEnd:()=>fxImpact("F",c2[0],c2[1],1.4)});
  }else{G.arcs.push({ring:1,x:cx,y:cy,r:R,t:0.25,h:20});if(c2)G.arcs.push({ring:1,x:c2[0],y:c2[1],r:1,t:0.25,h:20})}
  puff(cx,cy,40,"#ff8a3c",3,0.7,0.09);puff(cx,cy,20,"#ffd24a",2,0.6,0.07);
  if(G.decals.length<40)G.decals.push({x:cx,y:cy,t:4,el:"fire",r:0.9});G.shake=0.35;sfx("meteor");
}
// Gelo: congela 2 colunas (3 no nível 7) e deixa lento
function archWinter(cx,cy,base,p,A){
  const c0=archColOf(cx),cols=new Set([c0]);
  if(archAt(7)){cols.add(c0-1);cols.add(c0+1)}else cols.add(cx>=c0?(c0+1<LANES?c0+1:c0-1):(c0-1>=0?c0-1:c0+1));
  for(const e of[...G.enemies]){
    if(e.dead||!cols.has(e.col))continue;
    hurt(e,base*A.dmg*p);if(e.dead)continue;
    if(archAt(4)&&!e.boss&&e.hp/e.max<A.shatter){hurt(e,e.hp+1);G.floats.push({x:e.x,y:e.y-0.4,t:0.8,txt:"ESTILHAÇOU!",col:A.col});continue}
    e.stunT=Math.max(e.stunT,e.boss?(archAt(10)?A.bossStun10:A.bossStun):A.stun);
    e.slowT=Math.max(e.slowT,A.slowDur);e.slowF=Math.max(e.slowF,A.slowF);
  }
  for(const c of cols)if(c>=0&&c<LANES){G.arcs.push({beam:1,x:c,y:EROWS,t:0.4,max:0.4});puff(c,EROWS*0.5,18,"#e6f7ff",2.2,0.6,0.06)}
  G.flash=0.1;sfx("ice");
}
// Luz: cura todos, levanta abatidos (limite por onda) e reduz o dano sofrido
function archSanctuary(base,p,A){
  const h=(archAt(4)?A.heal4:A.heal)*archPw();
  const RV=G.archRev&&G.archRev.w===G.wave?G.archRev:(G.archRev={w:G.wave,n:0}),maxRev=archAt(10)?2:1;
  for(const u of G.units){
    if(u.down){if(u.minion||RV.n>=maxRev)continue;RV.n++;u.down=false;u.hp=u.mhp*Math.min(1,h);u.revivedWave=1;G.floats.push({x:u.x,y:u.y-0.4,t:1,txt:"DE PÉ!",col:A.col})}
    else u.hp=Math.min(u.mhp,u.hp+u.mhp*h);
    if(archAt(7))u.stun=0;
    u.hpT=1.5;puff(u.x,u.y,6,"#ffe9a3",1,0.5,0.05);
  }
  for(const e of[...G.enemies])if(!e.dead&&e.y>=EROWS-A.dmgRows){applySchoolMark(e,"L",base*A.dmg*p,null);hurt(e,base*A.dmg*p)} // luz que fere perto da linha
  G.sancT=A.drDur;recalc();sfx("discover");
}
// Natureza: raízes na área tocada (prende + veneno)
function archRoots(cx,cy,base,p,A){
  const R=archAt(7)?A.rad7:A.rad,dm=durMult();
  for(const e of[...G.enemies]){
    if(e.dead||e.fly||dhyp(e.x-cx,e.y-cy)>R)continue;
    hurt(e,base*A.dmg*p);if(e.dead)continue;
    e.stunT=Math.max(e.stunT,e.boss?A.bossStun:A.stun);
    e.poisS=Math.min(5,(e.poisS||0)+A.poison);e.poisD=Math.max(e.poisD||0,base*0.05*p);e.poisT=Math.max(e.poisT||0,4*dm);
  }
  if(archAt(4))for(const m of G.units)if(m.minion&&!m.archBoost){m.archBoost=1;m.mhp*=1+A.minHp4;m.mhpBase=m.mhp;m.hp*=1+A.minHp4}
  if(archAt(10))for(const u of G.units)if(!u.down&&!u.minion&&Math.abs(u.col-cx)<=1.2)healHero(u,u.mhp*A.heal10);
  G.arcs.push({ring:1,x:cx,y:cy,r:R,t:0.35,h:100});puff(cx,cy,26,"#86d957",2.2,0.7,0.07);sfx("venom");
}
// Raio: Sobrecarga (velocidade de ataque) + raio em cadeia
function archSurge(base,p,A){
  G.surgeT=archAt(4)?A.dur4:A.dur;
  const tg=G.enemies.filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,A.chain);
  let px=2,py=WALLY;
  for(const e of tg){G.arcs.push({x1:px,y1:py,x2:e.x,y2:e.y,t:0.22});px=e.x;py=e.y;hurt(e,base*A.dmg*p);if(!e.dead&&archAt(10))e.stunT=Math.max(e.stunT,e.boss?0.2:A.stun10)}
  G.flash=0.08;sfx("bolt");
}
// Sombra: marca todos e executa os fracos
function archNight(base,p,A){
  G.nightT=A.dur;
  const th=archAt(4)?A.exec4:A.exec;
  for(const e of[...G.enemies]){
    if(e.dead)continue;
    e.markT=Math.max(e.markT||0,A.dur);e.umbraT=Math.max(e.umbraT||0,A.dur);
    hurt(e,base*A.dmg*p);if(e.dead)continue;
    const lim=e.boss?(archAt(10)?A.bossExec10:0):th;
    if(lim>0&&e.hp/e.max<lim){hurt(e,e.hp+1);G.floats.push({x:e.x,y:e.y-0.45,t:0.8,txt:"EXECUTADO!",col:A.col})}
  }
  G.flash=0.15;sfx("dark");
}
// Terra: Bastião (barreira com vida em todas as colunas)
function archBastion(base,p,A){
  const hp=base*A.hpBase*p*(archAt(7)?A.hp7:1),d=base*A.dmg*p;
  for(const e of[...G.enemies])if(!e.dead&&!e.fly){applyFract(e,d,"T",null);hurt(e,d)} // tremor
  for(let c=0;c<LANES;c++){const b=addBarrier(c,hp);if(b&&b.max===hp)b.arch=archLv()}
  G.shake=Math.max(G.shake,0.2);
}
// Ar: Vendaval (empurra e faz levitar)
function archGale(base,p,A){
  const push=archAt(7)?A.push7:A.push,d=base*A.dmg*p;
  for(const e of[...G.enemies]){
    if(e.dead)continue;
    if(!e.boss)e.y=Math.max(-0.5,e.y-push);
    applyLift(e,1,d,"W",null,true);hurt(e,d);
    if(archAt(10)&&!e.dead){if(e.healK)e.healK=Math.max(e.healK,A.silence10);if(e.roar)e.roar=Math.max(e.roar,A.silence10)}
  }
  if(archAt(4))G.gustT=A.flyDur;
  G.flash=0.12;sfx("fx_knock");
}

// ---- ganchos chamados pelo resto da batalha ----
// Dano sofrido por herói (hitHero): Santuário e passivas de Terra/Ar. Retorna o dano final ou -1 se esquivou.
function archHeroDmg(u,amt){
  if(G.sancT>0)amt*=1-ARCH.L.dr;
  const k=archK();
  if(k==="T"&&!u.minion&&u.r===0)amt*=1-ARCH.T.drPass;
  return amt;
}
const archDodge=u=>(!u.minion&&archK()==="W")?ARCH.W.dodgePass:0;
// Dano em inimigo (hurt): voadores no Vendaval nível 4
const archEnemyAmp=e=>(G.gustT>0&&e.fly)?1+ARCH.W.flyAmp4:1;
// Velocidade de ataque (st): Sobrecarga e passiva do Raio
function archRateMul(role){
  let m=archK()==="R"?1+ARCH.R.ratePass:1;
  if(G.surgeT>0&&(role!=="V"||(archK()==="R"&&archAt(7))))m*=ARCH.R.rateMul;
  return m;
}
// Abate (hurt): carga do Fogo, ouro da Sombra nível 7, explosão da passiva da Sombra
function archOnKill(e,noExp){
  const k=archK();
  if(k==="F"&&e.burnT>0)G.mana=Math.min(100,G.mana+1);
  if(k==="S"){
    if(G.nightT>0&&archAt(7))G.gold+=ARCH.S.gold7;
    if(!noExp){const xd=e.max*ARCH.S.boom;for(const o of[...G.enemies])if(o!==e&&!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=1.05)hurt(o,xd,null,true)}
  }
}
// Barreira do Bastião: Fratura em quem bate (nível 4); tremor ao quebrar (nível 10)
function archBarrierHit(b,e){
  if(!(b.arch>=4))return;
  if(!(e.fractT>0))applyFract(e,0,"T",null);
  if(b.hp<=0&&b.arch>=10)for(const o of G.enemies)if(!o.dead&&o.col===b.col&&Math.abs(o.y-b.y)<=1.5)o.stunT=Math.max(o.stunT,o.boss?0.3:ARCH.T.quake10);
}
// Por passo (step): timers dos efeitos
function archStep(dt){
  for(const k of["sancT","surgeT","nightT","gustT"])if(G[k]>0)G[k]=Math.max(0,G[k]-dt);
}
