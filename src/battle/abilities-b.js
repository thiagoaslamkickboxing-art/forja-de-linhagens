/* ================= Fase B: habilidades de Ar (W) e Terra (T) ================= */
// Ganchos chamados por impact (combat.js), triggerSummonAbil/triggerDeathAbil (abilities.js), hurt e step.
// Só agem quando o herói tem o campo correspondente em ABIL: heróis antigos não passam por aqui nem consomem Math.random.

// Varredura de coluna (tornado do Djinn / tufão): dano em todos da coluna + Levitar forçado
function sweepColumnB(u,col,d){
  for(let k=0;k<4;k++)G.arcs.push({ring:1,x:col,y:0.6+k*1.4,r:0.5,t:0.26+k*0.05,h:170});
  puff(col,EROWS-1.5,12,"#bff6ea",2.0,0.5,0.06);
  for(const o of[...G.enemies])if(!o.dead&&o.col===col){applyLift(o,1,d,"W",u,true);hurt(o,d,u)}
  sfx("fx_knock");
}
// Terremoto/pisada em área: dano + stun (chefe ×0,4) e, opcionalmente, Fratura
function quakeB(u,x,y,rad,d,stunDur,fract){
  const dm=durMult();
  G.arcs.push({ring:1,x,y,r:rad,t:0.32,h:32});puff(x,y,10,"#c48a4a",1.6,0.45,0.06);G.shake=Math.max(G.shake,0.12);
  for(const o of[...G.enemies])if(!o.dead&&Math.hypot(o.x-x,o.y-y)<=rad){
    if(stunDur>0){o.stunT=Math.max(o.stunT,stunDur*(o.boss?0.4:1)*dm);tryReact(o,"stun",d,"T",u)}
    if(fract)applyFract(o,d,"T",u);
    hurt(o,d,u);
  }
}
// Escudo de pedra (aura): consome o mesmo orçamento do teto de cura (HEAL_CAP_PER_SEC); teto de 30% da vida
function shieldHero(u,amt){
  if(!u||u.down||amt<=0)return 0;
  const maxB=u.mhp*HEAL_CAP_PER_SEC;if(u.healBudget==null)u.healBudget=maxB;
  const cap=u.mhp*0.30,allow=Math.min(amt,Math.max(0,u.healBudget),Math.max(0,cap-(u.shield||0)));
  if(allow<=0)return 0;
  u.healBudget-=allow;u.shield=(u.shield||0)+allow;return allow;
}
// Coluna com mais inimigos vivos (desempate: a de inimigo mais avançado)
function fullestColB(){
  let best=-1,bn=0,by=-9;
  for(let c=0;c<LANES;c++){let n=0,my=-9;for(const e of G.enemies)if(!e.dead&&e.col===c){n++;if(e.y>my)my=e.y}if(n>bn||(n===bn&&n>0&&my>by)){bn=n;best=c;by=my}}
  return best;
}
// Alvo do falcão: o inimigo mais avançado de qualquer coluna
function leadEnemyAny(){let b=null;for(const e of G.enemies)if(!e.dead&&e.y>-0.3&&(!b||e.y>b.y))b=e;return b}
function leadInColB(col){let b=null;for(const e of G.enemies)if(!e.dead&&e.col===col&&(!b||e.y>b.y))b=e;return b}

// Antes do golpe (impact): Levitar forçado do Ifrit; crítico do Assassino Sussurrante faz levitar
function preHitB(u,e,dmg,didCrit,ab){
  const sch=C[u.cls].s;
  if(ab.forceLift)applyLift(e,1,dmg,sch,u,true);
  if(ab.critLift&&didCrit)applyLift(e,1,dmg,sch,u,true);
}
// Depois do golpe (impact)
function postHitB(s,u,e,dmg,m,sch,ab){
  if(s.isEcho)return;
  // Flecha que atravessa (Arqueira dos Céus): até `pierce` inimigos atrás do alvo na mesma coluna
  if(ab.pierce){
    const pd=dmg*(ab.piercePct||0.7);
    const tgs=G.enemies.filter(o=>!o.dead&&o!==e&&o.col===e.col&&o.y<e.y&&e.y-o.y<=3.2).sort((a,b)=>b.y-a.y).slice(0,ab.pierce);
    for(const o of tgs){G.arcs.push({slash:1,x:o.x,y:o.y,t:0.14,h:170});status(o,m,pd,sch,u);hurt(o,pd,u)}
  }
  // Raízes que prendem (Guardião das Raízes): lentidão forte ao acertar
  if(ab.hitSlow&&!e.dead){const react=tryReact(e,"slow",dmg,sch,u);if(!react){e.slowT=Math.max(e.slowT,(ab.hitSlowDur||1.8)*durMult());e.slowF=Math.max(e.slowF,ab.hitSlow)}}
  // Senhor de Obsidiana: cada golpe deixa uma poça de Magma (máx. `poolMax` dele no campo)
  if(ab.poolMax){
    const mine=(G.pools||[]).filter(p=>p.owner===u);
    if(mine.length>=ab.poolMax){const old=mine[0];G.pools=G.pools.filter(p=>p!==old)}
    addMagmaPool(e.col,e.y,dmg*REACT_CFG2.magmaDps,REACT_CFG2.magmaDur,u,u);
  }
  // Gigante do Permafrost: congelado que recebe Fratura fica atordoado
  if(ab.frostFractStun&&!e.dead&&e.slowT>0&&e.fractT>0&&e.stunCd<=0){e.stunT=Math.max(e.stunT,ab.frostFractStun*(e.boss?0.4:1)*durMult());e.stunCd=e.stunT+1.2}
  // Ceifador do Vento Negro: abate com crítico deixa o herói invisível (os inimigos não o atacam)
  if(ab.critInvis&&e.dead&&s.didCrit){u.invisT=ab.critInvis;G.floats.push({x:u.x,y:u.y-0.4,t:0.8,txt:"INVISÍVEL!",col:"#bff6ea"})}
  // A cada N ataques
  if(ab.everyN&&((u.atkN||0)%ab.everyN===0))everyNB(u,e,ab);
}
function everyNB(u,e,ab){
  const d=st(u).dmg*(ab.dmgPct||1),k=ab.nKind||"sweep";
  if(k==="sweep")sweepColumnB(u,e.col,d);
  else if(k==="quake")quakeB(u,e.x,e.y,ab.rad||1.3,d,ab.stunDur||0.6,false);
  else if(k==="stomp")quakeB(u,e.x,e.y,ab.rad||1.3,d,ab.stunDur||0.6,true);
  else if(k==="spin"){ // golpe giratório: Levitar em volta do alvo
    G.arcs.push({ring:1,x:e.x,y:e.y,r:ab.rad||1.3,t:0.26,h:170});
    for(const o of[...G.enemies])if(!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=(ab.rad||1.3)){applyLift(o,1,d,"W",u,true);hurt(o,d,u)}
  }else if(k==="nevasca"){ // sopro: Nevasca garantida no alvo
    if(!e.dead)reactNevasca(e,d,u,reactMul());
  }else if(k==="charge"){ // investida que atravessa a coluna
    G.arcs.push({beam:1,x:e.col,y:EROWS,t:0.3,max:0.3});
    for(const o of[...G.enemies])if(!o.dead&&o.col===e.col)hurt(o,d,u);
  }
}

// Ao invocar (triggerSummonAbil, depois das habilidades antigas). d = dano da habilidade, dm = durMult()
function summonB(u,ab,d,dm){
  const c=u.cls;
  if(c==="djinn")sweepColumnB(u,u.col,d);
  else if(ab.tauntDur){u.tauntT=ab.tauntDur;G.floats.push({x:u.x,y:u.y-0.45,t:0.9,txt:"PROVOCAR!",col:"#c48a4a"})}
  if(ab.barrierAll)addBarrierAll(ab.barrierAll);
  if(ab.gust){ // rajada global: empurra e faz levitar
    for(const e of[...G.enemies])if(!e.dead){if(!e.boss)e.y=Math.max(-0.5,e.y-ab.gust);applyLift(e,1,d,"W",u,true);hurt(e,d,u)}
    G.flash=0.12;sfx("fx_knock");
  }
  if(ab.quakeAll){ // terremoto global
    G.shake=Math.max(G.shake,0.3);
    for(const e of[...G.enemies])if(!e.dead){e.stunT=Math.max(e.stunT,ab.quakeAll*(e.boss?0.4:1)*dm);tryReact(e,"stun",d,"T",u);applyFract(e,d,"T",u);hurt(e,d,u)}
  }
  if(ab.purify){ // purifica os aliados (tira atordoamento)
    for(const o of G.units)if(!o.down&&o.stun>0){o.stun=0;puff(o.x,o.y,6,"#ffe27a",1,0.4,0.05)}
    G.floats.push({x:u.x,y:u.y-0.45,t:0.9,txt:"PURIFICAR!",col:"#ffe27a"});
  }
}
// Último suspiro (triggerDeathAbil)
function deathB(u,ab,d,dm){
  if(ab.deathFract){ // explode em Fratura em área
    const rad=ab.rad||1.5;G.arcs.push({ring:1,x:u.x,y:u.y,r:rad,t:0.34,h:32});
    for(const e of[...G.enemies])if(!e.dead&&Math.hypot(e.x-u.x,e.y-u.y)<=rad){applyFract(e,d,"T",u);hurt(e,d,u)}
  }
  if(ab.deathQuake){ // terremoto global
    G.shake=Math.max(G.shake,0.35);
    for(const e of[...G.enemies])if(!e.dead){e.stunT=Math.max(e.stunT,ab.deathQuake*(e.boss?0.4:1)*dm);tryReact(e,"stun",d,"T",u);hurt(e,d,u)}
  }
}
// Morte de inimigo (hurt): Rainha Sílfide espalha veneno; Senhor da Cripta ergue Barreira de ossos
function onEnemyDeathB(e){
  let silf=null,crip=null;
  for(const u of G.units){if(u.minion||u.down)continue;if(u.cls==="silfide")silf=u;else if(u.cls==="cripta4")crip=u}
  if(!silf&&!crip)return;
  if(silf&&e.poisT>0){
    const ab=ABIL.silfide,tg=G.enemies.filter(o=>o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=2.5).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y)).slice(0,ab.jump||2);
    for(const o of tg){G.arcs.push({x1:e.x,y1:e.y,x2:o.x,y2:o.y,t:0.18});o.poisS=Math.min(5,Math.max(o.poisS,e.poisS||1));o.poisD=Math.max(o.poisD,e.poisD);o.poisT=Math.max(o.poisT,4*durMult())}
  }
  if(crip&&!e.fly)addBarrier(e.col,(ABIL.cripta4.boneDur||2),Math.max(0.3,e.y),"ossos");
}
// Por quadro, para cada herói/lacaio vivo (step). Retorna true se o lacaio não ataca (totem).
function stepUnitB(u,dt){
  if(u.tauntT>0)u.tauntT-=dt;
  if(u.invisT>0)u.invisT-=dt;
  if(u.minion){
    if(u.mKind!=="totem")return false;
    const ab=ABIL[u.cls];
    if(G.inWave&&ab&&ab.barrierCd){u.bt=(u.bt==null?0:u.bt)-dt;if(u.bt<=0){u.bt=ab.barrierCd;addBarrier(u.col,BARRIER_CFG.dur)}}
    return true;
  }
  const ab=ABIL[u.cls];if(!ab)return false;
  if(ab.auraShield){u.sk=(u.sk==null?1:u.sk)-dt;if(u.sk<=0){u.sk=1;for(const o of G.units)if(!o.down&&!o.minion&&o!==u&&Math.abs(o.col-u.col)+Math.abs(o.r-u.r)===1){if(shieldHero(o,o.mhp*ab.auraShield)>0)mote(o.x,o.y-0.1,0,-0.5,0.45,"#e0b27a",0.04)}}}
  if(!G.inWave||!G.enemies.length)return false;
  if(ab.barrierCd){u.bt=(u.bt==null?ab.barrierCd:u.bt)-dt;if(u.bt<=0){u.bt=ab.barrierCd;addBarrier(u.col,BARRIER_CFG.dur)}}
  if(ab.diveCd){u.dv=(u.dv==null?ab.diveCd:u.dv)-dt;if(u.dv<=0){u.dv=ab.diveCd;const col=fullestColB();if(col>=0){const d=st(u).dmg*(ab.diveDmg||1.2);G.arcs.push({beam:1,x:col,y:EROWS,t:0.35,max:0.35});for(const o of[...G.enemies])if(!o.dead&&o.col===col){applyLift(o,1,d,"W",u,true);hurt(o,d,u)}sfx("fx_knock")}}}
  if(ab.stormCd){u.sd=(u.sd==null?ab.stormCd:u.sd)-dt;if(u.sd<=0){u.sd=ab.stormCd;const col=fullestColB(),lead=col>=0?leadInColB(col):null;if(lead){lead.reactCd=REACT_CFG.cd;reactSandstorm(lead,st(u).dmg*(ab.stormDmg||1),u,reactMul())}}}
  return false;
}
