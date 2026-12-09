function applySchoolMark(e,sch,dmg,u,isMain){
  if(!e||e.dead)return;
  if((isMain||REACT_PAIR_CFG.splashMarks)&&typeof pairMark==="function")pairMark(e,sch);
  if(sch==="L"){e.lumenT=REACT_CFG.markDur*durMult();tryReact(e,"lumen",dmg,sch,u)}
  else if(sch==="S"){e.umbraT=REACT_CFG.markDur*durMult();tryReact(e,"umbra",dmg,sch,u)}
}
function countReact(nm){if(G&&G.reactN)G.reactN[nm]=(G.reactN[nm]||0)+1}
function markReact9(nm){countReact(nm);if(G)G._hitReact9=true}
function tryReact(e,kind,dmg,srcSch,u){
  if(!e||e.dead||e.reactCd>0)return false;
  const hasGod=id=>!!(G&&G.units.some(x=>!x.minion&&!x.down&&x.cls===id));
  const rMult=(1+(linTier("ELEMENTAL")>=4?LINEAGE_META.ELEMENTAL.b4:0))*(1+(G&&G.frReactAmp||0))*(hasGod("infernoD")&&(kind==="burn"||kind==="slow"||kind==="poison")?(1+(ABIL.infernoD.reactBonus||0.25)):1);
  const dMul=durMult();
  // 1. VAPOR: burn + frost/slow
  if((kind==="burn"&&e.slowT>0)||(kind==="slow"&&e.burnT>0)){
    markReact9("vapor");
    e.reactCd=REACT_CFG.cd;
    e.burnT=0;e.burnD=0;e.slowT=0;e.slowF=0;
    const vd=Math.max(dmg||10,10)*REACT_CFG.vaporMult*rMult;
    G.arcs.push({ring:1,x:e.x,y:e.y,r:REACT_CFG.vaporRad,t:0.32,h:32});
    puff(e.x,e.y,14,"#ffcf86",2.0,0.5,0.06);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"VAPOR!",col:"#ffcf86"});fxReact("vapor",e);sfx("re_vapor");
    for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=REACT_CFG.vaporRad)hurt(o,vd,u);
    if(u&&!u.minion&&u.cls==="dragonesa"){const ed=vd*0.5;G.arcs.push({ring:1,x:e.x,y:e.y,r:1.0,t:0.22,h:12});for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=1.0)hurt(o,ed,u)}
    return true;
  }
  // 2. PRAGA: poison + burn
  if((kind==="poison"&&e.burnT>0)||(kind==="burn"&&e.poisT>0)){
    markReact9("praga");
    e.reactCd=REACT_CFG.cd;
    const stks=Math.max(2,e.poisS||2),pd=Math.max(e.poisD||0,(dmg||10)*0.18*rMult);
    G.arcs.push({ring:1,x:e.x,y:e.y,r:REACT_CFG.pragaRad,t:0.32,h:105});
    puff(e.x,e.y,12,"#a6ff5c",1.7,0.5,0.055);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"PRAGA!",col:"#a6ff5c"});fxReact("praga",e);sfx("re_praga");
    for(const o of[...G.enemies])if(o!==e&&!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=REACT_CFG.pragaRad){
      o.poisS=Math.min(5,Math.max(o.poisS,stks));o.poisD=Math.max(o.poisD,pd);o.poisT=Math.max(o.poisT,4*dMul);
      if(rMult>1)hurt(o,(dmg||10)*0.35*(rMult-1),u);
    }
    if(u&&!u.minion&&u.cls==="dragonesa"){const ed=Math.max(dmg||10,10)*0.5;G.arcs.push({ring:1,x:e.x,y:e.y,r:1.0,t:0.22,h:12});for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=1.0)hurt(o,ed,u)}
    return true;
  }
  // 3. ESTILHAÇAR: frost/slow + stun de Raio
  if(kind==="stun"&&srcSch==="R"&&e.slowT>0){
    markReact9("estilhacar");
    e.reactCd=REACT_CFG.cd;
    e.shatter=1;
    G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.28,h:195});
    puff(e.x,e.y,10,"#9eeeff",1.8,0.45,0.05);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"ESTILHAÇAR!",col:"#9eeeff"});fxReact("estilhacar",e);sfx("re_estilhacar");
    return true;
  }
  // 4. ECLIPSE: lumen (L) + umbra (S)
  if(e.lumenT>0&&e.umbraT>0){
    markReact9("eclipse");
    e.reactCd=REACT_CFG.cd;
    e.lumenT=0;e.umbraT=0;
    e.eclipseT=REACT_CFG.eclipseDur*dMul;
    G.arcs.push({ring:1,x:e.x,y:e.y,r:1.0,t:0.32,h:280});
    puff(e.x,e.y,12,"#e8a8ff",1.7,0.5,0.055);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"ECLIPSE!",col:"#e8a8ff"});fxReact("eclipse",e);sfx("re_eclipse");
    if(rMult>1)hurt(e,(dmg||10)*0.4*(rMult-1),u);
    return true;
  }
  // 5. PRISÃO: slow + stun (não-Raio ou slow em alvo atordoado)
  if(!(e.prisImT>0)&&((kind==="stun"&&srcSch!=="R"&&e.slowT>0)||(kind==="slow"&&e.stunT>0))){
    markReact9("prisao");
    e.reactCd=REACT_CFG.cd;
    const pDur=(e.boss?REACT_CFG.prisaoBoss:REACT_CFG.prisaoDur)*dMul*(e.prisWinT>0?REACT_CFG.prisaoRepeatMul:1);
    e.stunT=Math.max(e.stunT,pDur);
    e.prisImT=e.stunT+REACT_CFG.prisaoImmune;
    e.prisWinT=REACT_CFG.prisaoRepeatWin;
    G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.3,h:210});
    puff(e.x,e.y,10,"#b6e3ff",1.4,0.5,0.05);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"PRISÃO!",col:"#b6e3ff"});fxReact("prisao",e);sfx("re_prisao");
    return true;
  }
  // Fase B (REACT_CFG2), depois das 5 atuais
  // 6. TORNADO DE FOGO: lift + burn
  if((kind==="lift"&&e.burnT>0)||(kind==="burn"&&e.liftT>0)){markReact9("tornado");e.reactCd=REACT_CFG.cd;reactTornado(e,dmg,u,rMult);return true}
  // 7. NEVASCA: lift + slow
  if((kind==="lift"&&e.slowT>0)||(kind==="slow"&&e.liftT>0)){markReact9("nevasca");e.reactCd=REACT_CFG.cd;reactNevasca(e,dmg,u,rMult);return true}
  // 8. MAGMA: fract + burn
  if((kind==="fract"&&e.burnT>0)||(kind==="burn"&&e.fractT>0)){markReact9("magma");e.reactCd=REACT_CFG.cd;reactMagma(e,dmg,u,rMult);return true}
  // 9. TEMPESTADE DE AREIA: lift + fract
  if((kind==="lift"&&e.fractT>0)||(kind==="fract"&&e.liftT>0)){markReact9("areia");e.reactCd=REACT_CFG.cd;reactSandstorm(e,dmg,u,rMult);return true}
  return false;
}
function reactMul(){return 1+(linTier("ELEMENTAL")>=4?LINEAGE_META.ELEMENTAL.b4:0)}
function reactTornado(e,dmg,u,rMult){
  const R2=REACT_CFG2,dm=durMult(),base=Math.max(dmg||10,10),td=base*R2.tornadoMult*(rMult||1);
  e.liftT=0;
  for(let k=0;k<3;k++)G.arcs.push({ring:1,x:e.x,y:Math.max(-0.3,e.y-k*R2.tornadoRows/3),r:0.55,t:0.3+k*0.06,h:18});
  puff(e.x,e.y,14,"#ff9a5c",2.0,0.5,0.06);
  G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"TORNADO DE FOGO!",col:"#ff9a5c"});fxReact("tornado",e);sfx("re_tornado");
  for(const o of[...G.enemies])if(!o.dead&&o.col===e.col&&Math.abs(o.y-e.y)<=R2.tornadoRows){
    o.burnT=Math.max(o.burnT,3*dm);o.burnD=Math.max(o.burnD,base*0.2*R2.tornadoBurn);o.burnG=Math.max(o.burnG||0,2);
    hurt(o,td,u);
  }
}
function reactNevasca(e,dmg,u,rMult){
  const R2=REACT_CFG2,dm=durMult(),nd=Math.max(dmg||10,10)*R2.nevascaMult*(rMult||1);
  G.arcs.push({ring:1,x:e.x,y:e.y,r:R2.nevascaRad,t:0.34,h:195});
  puff(e.x,e.y,14,"#e6f7ff",1.8,0.5,0.055);
  G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"NEVASCA!",col:"#cfefff"});fxReact("nevasca",e);sfx("re_nevasca");
  for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=R2.nevascaRad){
    o.slowT=Math.max(o.slowT,R2.nevascaSlowDur*dm);o.slowF=Math.max(o.slowF,R2.nevascaSlowF);
    hurt(o,nd,u);
  }
}
function reactMagma(e,dmg,u,rMult){
  const R2=REACT_CFG2;
  e.fractT=0;
  addMagmaPool(e.col,e.y,Math.max(dmg||10,10)*R2.magmaDps*(rMult||1),R2.magmaDur,u,null);
  puff(e.x,e.y,12,"#ff7a2a",1.6,0.5,0.06);
  G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"MAGMA!",col:"#ff7a2a"});fxReact("tornado",e);sfx("re_magma");
}
function reactSandstorm(e,dmg,u,rMult){
  const R2=REACT_CFG2,dm=durMult(),ad=Math.max(dmg||10,10)*R2.areiaMult*(rMult||1);
  G.arcs.push({ring:1,x:e.x,y:e.y,r:R2.areiaRad,t:0.36,h:38});
  puff(e.x,e.y,16,"#e6c98f",2.0,0.55,0.06);
  G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"TEMPESTADE DE AREIA!",col:"#e6c98f"});fxReact("areia",e);sfx("re_areia");
  for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=R2.areiaRad){
    o.blindT=Math.max(o.blindT||0,R2.areiaBlindDur*dm);
    hurt(o,ad,u);
  }
}
// Poça de lava (MAGMA e Senhor de Obsidiana) ou espinhos (ESPINHEIRO) / incêndio: dano/s a quem pisar na coluna
function addMagmaPool(col,y,dps,dur,u,owner,kind,slowF){
  if(!G)return null;
  const PL=G.pools||(G.pools=[]);
  if(PL.length>=REACT_CFG2.magmaMax)PL.shift();
  const p={col,y,r:REACT_CFG2.magmaRad,dps,t:dur,max:dur,u,owner:owner||null,kind:kind||"lava",slowF:slowF||0,pop:1};
  PL.push(p);
  if(G.decals.length<40)G.decals.push({x:col,y:y+0.1,t:dur,el:kind==="espinho"?"venom":"fire",r:0.34});
  return p;
}
// Barreira de pedra com vida: no máx. 1 por coluna. Some ao quebrar ou no fim da onda.
// Se já houver uma de pé na coluna, a nova só a substitui quando tem mais vida (nunca "cura" a existente).
function addBarrier(col,hp,y,kind){
  if(!G||col<0||col>=LANES||(G.blocked&&G.blocked.has(col))||!(hp>0))return null;
  if(typeof resoBarrierMul==="function")hp*=resoBarrierMul(kind);
  const B=G.barriers||(G.barriers=[]);
  const ex=B.find(b=>b.col===col&&b.hp>0);
  if(ex){if(hp>ex.hp){ex.hp=hp;ex.max=hp;ex.kind=kind||"pedra";ex.pop=1}return ex}
  const b={col,y:y!=null?y:EROWS-BARRIER_CFG.ahead,hp,max:hp,kind:kind||"pedra",pop:1,hitT:0};
  B.push(b);
  puff(col,b.y,10,kind==="ossos"?"#e8e0cc":"#c48a4a",1.4,0.45,0.06);sfx("barrier_up");
  return b;
}
function addBarrierAll(hp){for(let c=0;c<LANES;c++)addBarrier(c,hp)}
function barrierAt(col){const B=G&&G.barriers;if(!B||!B.length)return null;for(const b of B)if(b.col===col&&b.hp>0)return b;return null}
// Vida da barreira criada por um herói (BARRIER_CFG.hpMul por classe; totem usa o PV do dono)
function barrierHpOf(u){
  if(!u)return 0;const src=u.minion&&u.owner?u.owner:u;
  const k=BARRIER_CFG.hpMul[src.cls];return (k==null?0.6:k)*(src.mhp||0);
}
// Inimigo travado bate na barreira (dano = o que daria num herói; chefe × bossMul)
function hitBarrier(b,e){
  if(!b||!(b.hp>0))return; // já quebrou (golpe atrasado por ENEMY_HIT_DELAY)
  const chillM=e&&e.chillT>0?(1-(e.chillR||0)):1;
  const d=(e.dps||0)*(e.boss?BARRIER_CFG.bossMul:1)*chillM;
  b.hp-=d;b.hitT=0.18;
  if(b.hp<=0)b.hp=0;
  archBarrierHit(b,e); // Bastião: Fratura / tremor
  if(b.kind==="obsidiana"&&!e.dead)status(e,{burn:2},b.burnD||10,"F",null); // Forjador de Obsidiana
  if(b.hp<=0){puff(b.col,b.y,14,b.kind==="ossos"?"#e8e0cc":"#c9a06a",1.5,0.55,0.07);sfx("barrier_down");G.shake=Math.max(G.shake,0.1)}
  else sfx("barrier_hit");
}
// Cegueira (TEMPESTADE DE AREIA): chance de errar o ataque em herói e muralha
function blindMiss(e){
  const p=Math.max(e.blindT>0?REACT_CFG2.areiaMiss:0,sandMissC(e)); // + tempestade/cegueira das fusões
  if(!(p>0)||!(rnd()<p))return false;
  if(Math.random()<0.35)G.floats.push({x:e.x,y:e.y-0.4,t:0.6,txt:"errou",col:"#e6c98f"});
  return true;
}
function hurt(e,amt,srcU,noExp){
  if(e.dead)return;
  if(e.weakT>0)amt*=1+e.weakA;
  if(e.markT>0)amt*=1+REACT_CFG.markAmp;
  if(e.eclipseT>0)amt*=1+REACT_CFG.eclipseArm;
  if(e.fractT>0)amt*=1+(typeof resoFractArm==="function"?resoFractArm():STATUS_CFG.fractArm);
  if(e.lumenT>0&&typeof resoLumenAmp==="function")amt*=resoLumenAmp();
  if(e.inqT>0&&srcU)amt*=1+FROLE.inquisidor.inqAmp; // Inquisidor: marcados recebem mais dano dos heróis
  amt*=archEnemyAmp(e); // Vendaval nível 4: voadores
  if(e.slowT>0&&G&&G.units.some(x=>!x.minion&&!x.down&&x.cls==="invernoD"))amt*=1+(ABIL.invernoD.frostVuln||0.25);
  const wasMarked=e.markT>0;
  const dealt=Math.min(e.hp,Math.max(0,amt));
  if(srcU&&!srcU.minion)srcU.dmgDone=(srcU.dmgDone||0)+dealt;
  e.hp-=amt;e.hitT=0.1;
  // SOMBRIO 4 / Deus do Abismo: executa inimigos com pouca vida
  if(e.hp>0&&!e.boss&&G&&G.units.some(x=>!x.minion&&!x.down&&x.cls==="abismoD")&&e.hp/e.max<(ABIL.abismoD.execTh||0.18)){
    e.hp=0;G.floats.push({x:e.x,y:e.y-0.45,t:0.85,txt:"ABISMO!",col:"#d79bff"});sfx("fx_exec");
  }else if(e.hp>0&&linTier("SOMBRIO")>=4&&e.hp/e.max<(e.boss?LINEAGE_META.SOMBRIO.b4*0.5:LINEAGE_META.SOMBRIO.b4)){
    e.hp=0;G.floats.push({x:e.x,y:e.y-0.45,t:0.8,txt:"EXECUTADO!",col:"#d79bff"});sfx("fx_exec");
  }
  if(e.hp<=0){
    e.dead=true;sfx("death");puff(e.x,e.y,e.boss?26:10,"#cfc7b0",e.boss?2.6:1.8,0.5,0.07);if(e.boss){G.shake=0.35;track("bossKills");if(window.AUDIO&&!G.over&&G.ph.mode!=="boss"&&!G.enemies.some(o=>o!==e&&!o.dead&&o.boss))window.AUDIO.playMusic(battleMusicId(),1.5)}
    if(e.boss&&!G.ph.mode){const bth=G.ph.endless?BOSS_ORDER[Math.floor((G.wave-1)/5)%6]:G.ph.th;if(!P.bosses[bth]){P.bosses[bth]=1;P.gems+=15;G.gems=(G.gems||0)+15;persist();G.floats.push({x:e.x,y:e.y-0.55,t:1.2,txt:"+15 gemas",col:"#d79bff"});toast("Chefe derrotado pela 1ª vez!",BOSS[bth][1]+" · +15 gemas")}}
    const g=e.gold+e.bonus;G.gold+=g;G.floats.push({x:e.x,y:e.y,t:0.8,txt:"+"+g,col:"#a89cff"});
    G.mana=Math.min(100,G.mana+(e.boss?30:e.k==="m"?1.5:4));G.kills++;if(e.sent)G.pvpSentK=(G.pvpSentK||0)+1;
    if(e.split)for(const o of[0.15,0.45]){const sp=spawn("m",e.col,Math.max(-0.5,e.y-o));if(sp)sp.fromSplit=true}
    onEnemyDeathB(e); // Fase B: Rainha Sílfide e Senhor da Cripta
    archOnKill(e,noExp); // passivas do Arquiteto (Fogo, Sombra)
    killC(e,srcU); // papéis das fusões: carga/ouro por abate, queimada que alastra
    if(typeof onPairDeath==="function")onPairDeath(e,srcU); // Pira Maldita, Ossário, Saque do Vento Negro
    if(typeof resoOnDeath==="function")resoOnDeath(e); // Floresta Viva (Ressonância N)
    if(e.poisT>0&&G.units.some(u=>!u.minion&&u.cls==="cogumelos"&&!u.down)){const maxP=typeof resoMaxPois==="function"?resoMaxPois():5;for(const o of G.enemies)if(o!==e&&!o.dead&&dhyp(o.x-e.x,o.y-e.y)<1.3){o.poisS=Math.min(maxP,o.poisS+2);o.poisD=Math.max(o.poisD,e.poisD);o.poisT=4*durMult()}puff(e.x,e.y,10,"#a6e36a",1.4,0.6,0.06)}
    // SOMBRIO 2/3/4: inimigo morto explode 5/10/15% HP máx. (teto de chefe para não quebrar Infinito)
    const somV=linVal("SOMBRIO");
    if(somV>0&&!noExp){
      const xd=Math.min(e.max,hpBase(G.wave)*2.5)*somV;
      G.arcs.push({ring:1,x:e.x,y:e.y,r:1.05,t:0.24,h:285});
      for(const o of[...G.enemies])if(o!==e&&!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=1.05)hurt(o,xd,srcU,true);
    }
    // Conde Vampiro (sombra) & Imperador das Sombras Elétricas (ninjaR): abater marcado -> ECO 50% + cura
    if(wasMarked&&srcU&&!srcU.down&&!srcU.minion&&(srcU.cls==="sombra"||srcU.cls==="ninjaR")){
      const ab=ABIL[srcU.cls];
      healHero(srcU,srcU.mhp*(ab.healPct||0.12));
      const nxt=G.enemies.find(o=>!o.dead&&o!==e&&dhyp(o.x-e.x,o.y-e.y)<=2.4);
      if(nxt){G.arcs.push(srcU.cls==="ninjaR"?{x1:e.x,y1:e.y,x2:nxt.x,y2:nxt.y,t:0.18}:{slash:1,x:nxt.x,y:nxt.y,t:0.18,h:340});hurt(nxt,st(srcU).dmg*(ab.echoPct||0.5),srcU,true)}
    }
  }
}
function hitHero(u,amt,src){
  if(u.down)return;
  amt=archHeroDmg(u,amt); // Santuário (Arquiteto da Luz) e passiva do Arquiteto da Terra
  if(u.auraDr>0)amt*=1-u.auraDr;
  // Fase B: invisível (Ceifador do Vento Negro), esquiva (própria + aura/global, teto 50%) e escudo de pedra
  if(u.invisT>0)return;
  if(!u.minion){
    const dg=Math.min(0.5,((ABIL[u.cls]&&ABIL[u.cls].dodge)||0)+(u.auraDodge||0)+archDodge(u));
    if(dg>0&&rnd()<dg){G.floats.push({x:u.x,y:u.y-0.35,t:0.6,txt:"ESQUIVA!",col:"#bff6ea"});return}
  }
  if(u.shield>0){const ab2=Math.min(u.shield,amt);u.shield-=ab2;amt-=ab2;if(amt<=0)return}
  // GUERREIRO 4: 15% de chance de bloquear golpe
  if(hasTag(u,"GUERREIRO")&&linTier("GUERREIRO")>=4&&rnd()<LINEAGE_META.GUERREIRO.b4){
    G.floats.push({x:u.x,y:u.y-0.35,t:0.7,txt:"BLOQUEIO!",col:"#ffe27a"});
    return;
  }
  hitHeroC(u,amt,src); // espinhos do Colosso, corpo de lava do Titã
  u.hp-=amt;u.hpT=2;
  if(u.hp<=0){
    if(!u.minion&&rebirthC(u))return; // Invocador da Fênix (fora do limite global)
    // Máx. 1 reviver por herói por onda (Fênix Imperial e CELESTIAL 4 NÃO acumulam: vale o primeiro)
    if(!u.minion&&!u.revivedWave){
      if(u.cls==="fenixI"&&!u.rebirth){
        const ab=ABIL.fenixI,d=st(u).dmg*(ab.blastPct||1.4);
        u.rebirth=1;u.revivedWave=1;u.hp=u.mhp*(ab.rebirthHp||0.45);u.hpT=2;
        G.arcs.push({glow:1,x:u.x,y:u.y,r:1.5,t:0.7,max:0.7,h:34});
        G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.7,t:0.35,h:28});
        for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=(ab.rad||1.7)){status(e,{burn:3},d,"F",u);applySchoolMark(e,"L",d,u);hurt(e,d,u)}
        G.floats.push({x:u.x,y:u.y-0.45,t:1.1,txt:"RENASCEU!",col:"#ffcf66"});
        sfx("fire");return;
      }
      if(!G.celRev&&linTier("CELESTIAL")>=4){
        G.celRev=1;u.revivedWave=1;u.hp=u.mhp*0.5;u.hpT=2;
        G.arcs.push({glow:1,x:u.x,y:u.y,r:1.2,t:0.65,max:0.65,h:48});
        puff(u.x,u.y,18,"#ffe27a",2.0,0.6,0.06);
        G.floats.push({x:u.x,y:u.y-0.4,t:1.1,txt:"REVIVEU!",col:"#ffe27a"});
        sfx("heal");return;
      }
    }
    if(u.minion){
      vanishMinion(u);
      G.units=G.units.filter(x=>x!==u);
      if(sel===u)sel=null;
      recalc();return;
    }
    u.hp=0;u.down=true;u.atk=0;puff(u.x,u.y,12,"#e0604a",1.6,0.5,0.06);G.floats.push({x:u.x,y:u.y-0.3,t:1,txt:"abatido",col:"#ff9b8a"});G.shake=Math.max(G.shake,0.12);sfx("hero_ko");
    triggerDeathAbil(u);
    recalc();
  }
}
// Meteoro e ordens (Grito/Rajada/Reagrupar) saíram: a ação do jogador é a do Arquiteto (battle/architect.js).
// cast() fica como apelido para replays e ferramentas antigas.
function cast(cx,cy){return archCast(cx,cy)}
function status(e,m,dmg,srcSch,srcU){
  const dm=durMult();
  if(m.burn)sfx("fx_burn");if(m.slow)sfx(srcSch==="G"?"fx_frost":"fx_slow");if(m.poison)sfx("fx_poison");if(m.weaken)sfx("fx_weaken");
  if(m.burn){const react=tryReact(e,"burn",dmg,srcSch,srcU);if(!react){const bm=typeof resoBurnMul==="function"?resoBurnMul():1;e.burnT=3*dm;e.burnD=Math.max(e.burnD,dmg*0.2*m.burn*bm);e.burnG=2;if(typeof resoOnBurn==="function")resoOnBurn(e,dmg,srcU)}}
  if(m.slow){const react=tryReact(e,"slow",dmg,srcSch,srcU);if(!react){e.slowT=1.8*dm*(archK()==="G"?1+ARCH.G.slowPass:1);const sf=Math.min(0.7,0.25+0.09*m.slow);e.slowF=Math.max(e.slowF,typeof resoSlowF==="function"?resoSlowF(sf):sf);if(typeof resoOnSlow==="function")resoOnSlow(e)}}
  if(m.stun&&e.stunCd<=0&&rnd()<Math.min(0.3,0.12+0.05*m.stun)*(typeof resoStunChanceMul==="function"?resoStunChanceMul():1)){e.stunT=Math.min(0.9,0.45+0.12*m.stun)*(e.boss?0.4:1)*dm;e.stunCd=e.stunT+1.2;sfx("fx_stun");tryReact(e,"stun",dmg,srcSch,srcU)}
  if(m.poison){const maxP=typeof resoMaxPois==="function"?resoMaxPois():5;e.poisS=Math.min(maxP,e.poisS+1);e.poisD=Math.max(e.poisD,dmg*0.09*m.poison);e.poisT=4*dm;tryReact(e,"poison",dmg,srcSch,srcU)}
  if(m.weaken){const wm=typeof resoWeakMul==="function"?resoWeakMul():1;e.weakT=3*dm;e.weakA=Math.max(e.weakA,(0.15+0.07*m.weaken)*wm)}
  if(m.gold)e.bonus=Math.max(e.bonus,m.gold);
  if(m.knock&&!e.boss&&rnd()<0.1+0.05*m.knock){e.y=Math.max(-0.5,e.y-0.8);sfx("fx_knock");puff(e.x,e.y+0.2,6,"#a39263",1.2,0.4,0.07)}
  if(m.lift)applyLift(e,m.lift,dmg,srcSch,srcU,false);
  if(m.fract)applyFract(e,dmg,srcSch,srcU);
}
// Fase B — Levitar: chance igual à do stun (ou forçado), parado por liftDur, recarga por inimigo; não reaplica em quem levita
function applyLift(e,lv,dmg,srcSch,srcU,force){
  if(!e||e.dead||e.liftT>0||e.liftCd>0)return false;
  const S=STATUS_CFG;
  const baseC=Math.min(S.liftChanceMax,S.liftChance0+S.liftChanceLv*(lv||1));
  const chance=typeof resoLiftChance==="function"?resoLiftChance(baseC):baseC;
  if(!force&&!(rnd()<chance))return false;
  e.liftCd=S.liftCd;sfx("fx_lift");
  if(!tryReact(e,"lift",dmg,srcSch,srcU)){
    e.liftT=S.liftDur*(e.boss?S.liftBoss:1)*durMult();
    const lp=typeof resoLiftPush==="function"?resoLiftPush():0;
    if(!e.boss&&lp>0)e.y=Math.max(-0.5,e.y-lp);
  }
  return true;
}
// Fase B — Fratura: sempre aplicada, não acumula (renova)
function applyFract(e,dmg,srcSch,srcU){
  if(!e||e.dead)return false;
  sfx("fx_fract");
  if(!tryReact(e,"fract",dmg,srcSch,srcU))e.fractT=STATUS_CFG.fractDur*durMult();
  return true;
}
function impact(s){
  const e=s.t,m=s.m,u=s.u,sch=s.sch||(u?C[u.cls].s:"");if(e.dead)return;
  if(G)G._hitReact9=false;
  puff(e.x,e.y,s.el==="plain"?3:7,s.col,1.6,0.35,0.05);
  if((s.el==="fire"||s.el==="ice"||s.el==="venom")&&G.decals.length<40)G.decals.push({x:e.x,y:e.y+0.2,t:3,el:s.el,r:0.26+Math.random()*0.12});
  if(sch)fxImpact(sch,e.x,e.y-0.1,s.sup?1.25:1);if(s.form==="slash")G.arcs.push({slash:1,x:e.x,y:e.y,t:0.16,h:s.h});
  let dmg=s.dmg,didCrit=false;
  if(e.shield&&s.role==="A")dmg*=(e.eclipseT>0?0.7:0.4);
  if(e.fly&&s.role==="A")dmg*=2;
  if(e.liftT>0&&s.role==="A")dmg*=1+STATUS_CFG.liftAmpA;
  if(e.auroraT>0&&s.role==="A")dmg*=1+REACT_PAIR.LW.bossAmpA;
  if(e.fly&&sch==="W")dmg*=1+STATUS_CFG.windFly;
  if(e.fly&&u&&!u.minion&&ABIL[u.cls]&&ABIL[u.cls].flyBonus)dmg*=1+ABIL[u.cls].flyBonus; // Fase B: bônus próprio contra voadores
  const execTh=typeof resoExecTh==="function"?resoExecTh(e.boss):0.35;
  if(m.exec&&e.hp/e.max<execTh)dmg*=1+0.2*m.exec;
  if(u&&!u.minion&&u.cls==="cacadora"&&e.markT>0&&e.hp/e.max<execTh)dmg*=1+(ABIL.cacadora.execBonus||0.25);
  if(u&&!u.minion&&ABIL[u.cls]&&ABIL[u.cls].markBonus&&e.markT>0)dmg*=1+ABIL[u.cls].markBonus;
  if(m.frost&&e.slowT>0)dmg*=1+0.5*m.frost;
  if(u&&!u.minion)dmg*=hitMulC(u,e); // papéis das fusões (Juiz, Caçadora Boreal, Assassino Fantasma)
  if(e.shatter>0){
    e.shatter=0;
    const rMult=1+(linTier("ELEMENTAL")>=4?LINEAGE_META.ELEMENTAL.b4:0);
    dmg*=REACT_CFG.shatterMult*rMult;
    G.floats.push({x:e.x,y:e.y-0.45,t:0.75,txt:"ESTILHAÇOU!",col:"#9eeeff"});
  }
  if(m.crit&&rnd()<0.15+0.05*m.crit){dmg*=3;didCrit=true;sfx("fx_crit");G.floats.push({x:e.x,y:e.y-0.4,t:0.6,txt:"CRÍTICO",col:"#fff"});fxSpawn("re_critico",e.x,e.y-0.2,{t:0.35,s0:0.5,s1:1.15,size:1.15,rot:rnd()*0.6-0.3})}
  // Marcas de escola L/S (lumen/umbra -> ECLIPSE), marcas de par (8 escolas) e gatilhos de MARCA/AURA
  if(sch)applySchoolMark(e,sch,dmg,u,true);
  if(u&&!u.minion){
    const ab=ABIL[u.cls];
    if(ab){
      if(ab.markEvery&&((u.atkN||0)%ab.markEvery===0))e.markT=Math.max(e.markT,(ab.markDur||4)*durMult());
      else if(ab.markChance&&rnd()<ab.markChance){
        e.markT=Math.max(e.markT,(ab.markDur||4)*durMult());
        if(u.cls==="inferno")applySchoolMark(e,"S",dmg,u);
      }
      else if((u.cls==="sombra"||u.cls==="ninjaR")&&didCrit)e.markT=Math.max(e.markT,(ab.markDur||4)*durMult());
      if(ab.dualMark){applySchoolMark(e,"L",dmg,u);applySchoolMark(e,"S",dmg,u)}
    }
    if(u.auraBurn>0&&rnd()<u.auraBurn)status(e,{burn:1},dmg,"F",u);
    if(u.auraSlow>0&&rnd()<u.auraSlow){const react=tryReact(e,"slow",dmg,"G",u);if(!react){e.slowT=Math.max(e.slowT,1.5*durMult());e.slowF=Math.max(e.slowF,0.3)}}
  }
  // FERA 4: golpes aplicam sangramento
  if(u&&hasTag(u,"FERA")&&linTier("FERA")>=4){e.bleedT=Math.max(e.bleedT,3*durMult());e.bleedD=Math.max(e.bleedD,dmg*LINEAGE_META.FERA.b4)}
  if(s.sup){
    puff(e.x,e.y,10,"#fff2b0",2.1,0.42,0.06);
    G.arcs.push({ring:1,x:e.x,y:e.y,r:0.95,t:0.22,h:46});
  }
  // Fase B: efeitos antes do golpe (Levitar forçado do falcão etc.)
  if(u&&u.minion&&u.mKind==="falcao"){const fa=ABIL[u.cls];applyLift(e,(fa&&fa.mLift)||1,dmg,"W",u,!(fa&&fa.mLift))} // mLift: nível da chance (sem ele, Levitar forçado)
  else if(u&&!u.minion&&ABIL[u.cls])preHitB(u,e,dmg,didCrit,ABIL[u.cls]);
  status(e,m,dmg,sch,u);
  if(sch&&!e.dead&&!(G&&G._hitReact9)&&typeof tryPairReact==="function")tryPairReact(e,sch,dmg,u);
  hurt(e,dmg,u);
  if(u&&!u.minion&&ABIL[u.cls]){s.didCrit=didCrit;postHitB(s,u,e,dmg,m,sch,ABIL[u.cls])}
  postHitC(s,u,e,dmg,m,sch); // papéis das fusões
  if(s.role==="M")for(const o of G.enemies)if(o!==e&&!o.dead&&Math.abs(o.col-e.col)===1&&Math.abs(o.y-e.y)<0.8){if(sch)applySchoolMark(o,sch,dmg*0.4,u);status(o,m,dmg*0.4,sch,u);hurt(o,dmg*0.4,u)}
  if(m.splash){const R=0.7+0.2*m.splash;G.arcs.push({ring:1,x:e.x,y:e.y,r:R,t:0.25,h:s.h});for(const o of G.enemies)if(o!==e&&!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=R){if(sch)applySchoolMark(o,sch,dmg*0.5,u);status(o,m,dmg*0.5,sch,u);hurt(o,dmg*0.5,u)}}
  const extraChain=(u&&hasTag(u,"ARCANO")&&linTier("ARCANO")>=4)?1:0;
  const frc=(u&&!u.minion)?FROLE[u.cls]:null; // Arauto do Plasma: +1 salto e incendeia
  const rawCh=(m.chain?(m.chain+1):0)+extraChain+((frc&&frc.chainPlus)||0);
  const chLeft=rawCh>0?Math.round(rawCh*(typeof resoChainMul==="function"?resoChainMul():1)):0;
  const abC=(u&&!u.minion)?ABIL[u.cls]:null; // Fase B: Caçador de Tempestades (último alvo) e Pássaro-Trovão (todos) fazem levitar na corrente
  if(chLeft>0){let from=e,left=chLeft;const hit=new Set([e]);while(left-->0){let best=null,bd=1.9;for(const o of G.enemies){if(o.dead||hit.has(o))continue;const d=dhyp(o.x-from.x,o.y-from.y);if(d<bd){bd=d;best=o}}if(!best)break;hit.add(best);G.arcs.push({x1:from.x,y1:from.y,x2:best.x,y2:best.y,t:0.18});if(sch)applySchoolMark(best,sch,dmg*0.6,u);status(best,m,dmg*0.6,sch,u);hurt(best,dmg*0.6,u);if(frc&&frc.chainBurn)status(best,{burn:1},dmg*0.6,"F",u);if(abC&&abC.chainLiftAll)applyLift(best,1,dmg*0.6,sch,u,true);from=best}
    if(abC&&abC.chainLift&&from!==e)applyLift(from,1,dmg*0.6,sch,u,true)}
  // ECO em ataques (T1 e T4)
  if(!s.isEcho&&u&&!u.minion){
    const ab=ABIL[u.cls];
    if(ab&&ab.echoEvery&&((u.atkN||0)%ab.echoEvery===0)){
      const ed=dmg*(ab.echoPct||0.5),dm=durMult();
      if(u.cls==="xama"||u.cls==="mosqueteira"){
        const alt=G.enemies.find(o=>!o.dead&&o!==e&&dhyp(o.x-e.x,o.y-e.y)<=2.4)||(!e.dead?e:null);
        if(alt){G.arcs.push({x1:e.x,y1:e.y,x2:alt.x,y2:alt.y,t:0.2});status(alt,m,ed,"R",u);hurt(alt,ed,u)}
      }else if(u.cls==="monge"&&!e.dead){
        G.arcs.push({slash:1,x:e.x,y:e.y,t:0.18,h:50});
        if(rnd()<(ab.stunChance||0.25)){e.stunT=Math.max(e.stunT,(ab.stunDur||0.6)*(e.boss?0.4:1)*dm);tryReact(e,"stun",ed,"R",u)}
        hurt(e,ed,u);
      }else if(u.cls==="dragao"||u.cls==="supernova"||u.cls==="eclipseL"||u.cls==="infernoD"){
        const rad=ab.rad||1.2;G.arcs.push({ring:1,x:e.x,y:e.y,r:rad,t:0.24,h:u.cls==="eclipseL"?285:22});
        for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=rad){
          if(u.cls!=="eclipseL")status(o,{burn:u.cls==="infernoD"?3:2},ed,sch,u);
          hurt(o,ed,u);
        }
      }else if(u.cls==="trovao"||u.cls==="trovaoD"||u.cls==="leviata"||u.cls==="arcanjoR"||u.cls==="hidra"||u.cls==="avatar"||u.cls==="invernoD"){
        const tgs=[...G.enemies].filter(o=>!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=(u.cls==="trovaoD"||u.cls==="invernoD"?3.6:2.6)).slice(0,ab.targets||3);
        for(const o of tgs){
          G.arcs.push({x1:e.x,y1:e.y,x2:o.x,y2:o.y,t:0.2});
          if(u.cls==="leviata"){o.slowT=Math.max(o.slowT,(ab.slowDur||2.5)*dm);o.slowF=Math.max(o.slowF,ab.slowF||0.45);o.stunT=Math.max(o.stunT,(ab.stunDur||0.7)*(o.boss?0.4:1)*dm);tryReact(o,"stun",ed,"R",u)}
          else if(u.cls==="trovao"||u.cls==="trovaoD"){o.stunT=Math.max(o.stunT,(u.cls==="trovaoD"?0.6:(ab.stunDur||0.7))*(o.boss?0.4:1)*dm);tryReact(o,"stun",ed,"R",u)}
          else if(u.cls==="invernoD"){o.slowT=Math.max(o.slowT,(ab.slowDur||3.5)*dm);o.slowF=Math.max(o.slowF,ab.slowF||0.55);tryReact(o,"slow",ed,"G",u)}
          else if(u.cls==="hidra"){status(o,{poison:ab.poisStacks||2},ed,"N",u)}
          else if(u.cls==="arcanjoR"){applySchoolMark(o,"L",ed,u)}
          else if(u.cls==="avatar"){status(o,{burn:2,slow:2},ed,"R",u)}
          hurt(o,ed,u);
        }
      }else{
        // Genérico (Etapa 5 — Famílias de Fusão): ECO dirigido por campos de ABIL
        if(ab.targets){
          const tgs=[...G.enemies].filter(o=>!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=2.6).slice(0,ab.targets);
          for(const o of tgs){
            G.arcs.push({x1:e.x,y1:e.y,x2:o.x,y2:o.y,t:0.2});
            if(ab.slowDur){o.slowT=Math.max(o.slowT,ab.slowDur*dm);o.slowF=Math.max(o.slowF,ab.slowF||0.42);tryReact(o,"slow",ed,sch,u)}
            if(ab.stunDur){o.stunT=Math.max(o.stunT,ab.stunDur*(o.boss?0.4:1)*dm);tryReact(o,"stun",ed,sch,u)}
            if(ab.burnDur)status(o,{burn:2},ed,sch,u);
            hurt(o,ed,u);
          }
        }else{
          const alt=G.enemies.find(o=>!o.dead&&o!==e&&dhyp(o.x-e.x,o.y-e.y)<=2.4)||(!e.dead?e:null);
          if(alt){
            G.arcs.push({x1:e.x,y1:e.y,x2:alt.x,y2:alt.y,t:0.18});
            if(ab.stunChance&&rnd()<ab.stunChance){alt.stunT=Math.max(alt.stunT,(ab.stunDur||0.5)*(alt.boss?0.4:1)*dm);tryReact(alt,"stun",ed,sch,u)}
            status(alt,m,ed,sch,u);hurt(alt,ed,u);
          }
        }
      }
    }
  }
}
function reachCells(unit,col,row){
  const c0=col==null?unit.col:col,r0=row==null?unit.r:row,y0=uy(r0);
  const c=C[unit.cls];
  const role=unit.minion?((unit.mKind==="torreta"||unit.mKind==="querubim"||unit.mKind==="falcao")?"A":"V"):(c?c.role:"V");
  const range=unit.minion?unit.mRange:safeEntry(ROLE,c&&c.role,"ROLE",ROLE.V).rng;
  const bands=[];
  if(role==="V"){
    const t4=!unit.minion&&!!(c&&c.tier>=4);
    const winged=!unit.minion&&!!(typeof WINGED!=="undefined"&&WINGED[unit.cls]);
    const rng=t4?2.5:range;
    bands.push({col:c0,yMin:y0-rng,yMax:y0,strictMin:false,strictMax:true,hitsFly:t4,prio:0});
    if(t4){
      if(c0>0)bands.push({col:c0-1,yMin:y0-2.2,yMax:y0,strictMin:false,strictMax:true,hitsFly:true,prio:1});
      if(c0<LANES-1)bands.push({col:c0+1,yMin:y0-2.2,yMax:y0,strictMin:false,strictMax:true,hitsFly:true,prio:1});
    }
    if(!unit.minion){
      if(winged)bands.push({col:c0,yMin:-0.35,yMax:WALLY+0.1,strictMin:true,strictMax:false,hitsFly:true,onlyFly:true,prio:2});
      else if(t4)bands.push({col:c0,yMin:WALLY-0.6,yMax:WALLY+0.1,strictMin:false,strictMax:false,hitsFly:true,onlyFly:true,wallFly:true,prio:2});
    }
    return bands;
  }
  const rawMin=y0-range,strictMin=rawMin<=-0.35,yMin=strictMin?-0.35:rawMin,yMax=y0+range;
  bands.push({col:c0,yMin,yMax,strictMin,strictMax:false,hitsFly:true,prio:0});
  if(c0>0)bands.push({col:c0-1,yMin,yMax,strictMin,strictMax:false,hitsFly:true,prio:1});
  if(c0<LANES-1)bands.push({col:c0+1,yMin,yMax,strictMin,strictMax:false,hitsFly:true,prio:1});
  return bands;
}
function enemyInReach(band,e){
  if(e.dead||e.col!==band.col)return false;
  if(e.fly&&!band.hitsFly)return false;
  if(band.onlyFly&&!e.fly)return false;
  if(band.strictMin?!(e.y>band.yMin):!(e.y>=band.yMin))return false;
  if(band.strictMax?!(e.y<band.yMax):!(e.y<=band.yMax))return false;
  return true;
}
function findTarget(u){
  const bands=reachCells(u,u.col,u.r);
  // Atirador (e lacaios que atiram) mira primeiro em voador em todo o raio; entre voadores, própria coluna e depois o mais perto da muralha
  const shooter=u.minion?(u.mKind==="torreta"||u.mKind==="querubim"||u.mKind==="falcao"):(C[u.cls]&&C[u.cls].role==="A");
  if(shooter)for(let p=0;p<=2;p++){
    let best=null;
    for(const b of bands){
      if(b.prio!==p)continue;
      for(const e of G.enemies)if(e.fly&&enemyInReach(b,e)&&(!best||e.y>best.y))best=e;
    }
    if(best)return best;
  }
  for(let p=0;p<=2;p++){
    let best=null;
    for(const b of bands){
      if(b.prio!==p)continue;
      for(const e of G.enemies)if(enemyInReach(b,e)&&(!best||e.y>best.y))best=e;
    }
    if(best)return best;
  }
  return null;
}
