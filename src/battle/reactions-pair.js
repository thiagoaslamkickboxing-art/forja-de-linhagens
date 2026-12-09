/* ================= reações por marca de escola (19 novas duplas) ================= */
// Camada separada das 9 reações por efeito (tryReact em combat.js).
// Pausa própria (e.pairCd), sem cadeia (nunca chama tryReact), 100% determinística (dhyp/rnd).

function pairKey(a,b){return a<b?a+b:b+a}

function pairMark(e,sch){
  if(!e||e.dead||!sch||!SCH[sch])return;
  const mk=e.mk||(e.mk={});
  mk[sch]=REACT_PAIR_CFG.markDur*durMult();
  if(G){
    G.mkSeq=(G.mkSeq||0)+1;
    (e.mkAt||(e.mkAt={}))[sch]=G.mkSeq;
  }
}

function stepPairTimers(e,dt){
  if(e.pairCd>0)e.pairCd-=dt;
  if(e.chillT>0){e.chillT-=dt;if(e.chillT<=0)e.chillR=0}
  if(e.doomT>0)e.doomT-=dt;
  if(e.boneDoomT>0)e.boneDoomT-=dt;
  if(e.lootDoomT>0)e.lootDoomT-=dt;
  if(e.auroraT>0)e.auroraT-=dt;
  if(e.mk){
    for(const s of REACT_PAIR_ORD){
      if(e.mk[s]>0){e.mk[s]-=dt;if(e.mk[s]<=0)e.mk[s]=0}
    }
  }
}

function pairReactMult(pk){
  const hasGod=id=>!!(G&&G.units.some(x=>!x.minion&&!x.down&&x.cls===id));
  const infBonus=hasGod("infernoD")&&(pk.includes("F")||pk.includes("G")||pk.includes("N"))?(1+(ABIL.infernoD.reactBonus||0.25)):1;
  return (1+(linTier("ELEMENTAL")>=4?LINEAGE_META.ELEMENTAL.b4:0))*(1+(G&&G.frReactAmp||0))*infBonus;
}

function pairVisual(pk,cfg,e,h){
  const tNow=(G&&G.battleT)||0;
  const fl=G?(G.pairFl||(G.pairFl={})):null;
  if(!fl||tNow-(fl[pk]!=null?fl[pk]:-99)>=REACT_PAIR_CFG.floatGap){
    if(fl)fl[pk]=tNow;
    G.floats.push({x:e.x,y:e.y-0.5,t:0.95,txt:cfg.n+"!",col:cfg.c});
  }
  G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.28,h:h!=null?h:45});
  puff(e.x,e.y,10,cfg.c,1.6,0.45,0.05);
  const fxKey=(typeof FXIMG!=="undefined"&&FXIMG["re_"+cfg.fx])?cfg.fx:cfg.fxFb;
  if(typeof fxReact==="function"&&fxKey)fxReact(fxKey,e);
  if(cfg.sfx)sfx(cfg.sfx);
}

const PAIR_FN={
  // FL — Chama Sagrada: 110% no alvo e cura 3% PV máx. do herói mais próximo (teto de cura)
  FL(e,base,u,cfg,rMult){
    pairVisual("FL",cfg,e,44);
    hurt(e,base*cfg.mult*rMult,u);
    let best=null,bd=1e9;
    for(const h of G.units){
      if(h.down||h.minion||h.hp>=h.mhp)continue;
      const d=dhyp(h.x-e.x,h.y-e.y);
      if(d<bd){bd=d;best=h}
    }
    if(best&&healHero(best,best.mhp*cfg.heal*rMult)>0)mote(best.x,best.y-0.2,0,-0.6,0.5,cfg.c,0.05);
  },
  // FR — Sobrecarga: arco em até 3 inimigos num raio de 1,8, 60% em cada
  FR(e,base,u,cfg,rMult){
    pairVisual("FR",cfg,e,32);
    const list=[];
    for(const o of G.enemies){
      if(o.dead)continue;
      const d=dhyp(o.x-e.x,o.y-e.y);
      if(d<=cfg.rad)list.push({o,d});
    }
    list.sort((a,b)=>a.d-b.d);
    const hit=list.slice(0,cfg.nTg);
    const dAmt=base*cfg.mult*rMult;
    for(const it of hit){
      if(it.o!==e)G.arcs.push({x1:e.x,y1:e.y,x2:it.o.x,y2:it.o.y,t:0.2});
      hurt(it.o,dAmt,u);
    }
  },
  // FS — Pira Maldita: condena 3s (ao morrer, explode 20% PV máx. raio 1,0); chefe recebe 80% na hora
  FS(e,base,u,cfg,rMult,dMul){
    pairVisual("FS",cfg,e,345);
    if(e.boss){hurt(e,base*cfg.bossMult*rMult,u);return}
    e.doomT=Math.max(e.doomT||0,cfg.dur*dMul);
    e.doomSrc=u;
    e.doomMul=Math.max(e.doomMul||1,rMult);
  },
  // GL — Prisma Gélido: 3 raios nos inimigos mais perto da muralha, 50% + lentidão direta 25% 1,5s
  GL(e,base,u,cfg,rMult,dMul){
    pairVisual("GL",cfg,e,195);
    const tgs=[...G.enemies].filter(o=>!o.dead).sort((a,b)=>b.y-a.y).slice(0,cfg.nTg);
    const dAmt=base*cfg.mult*rMult;
    for(const o of tgs){
      G.arcs.push({x1:e.x,y1:e.y,x2:o.x,y2:o.y,t:0.22});
      o.slowT=Math.max(o.slowT||0,cfg.slowDur*dMul);
      o.slowF=Math.max(o.slowF||0,cfg.slowF);
      hurt(o,dAmt,u);
    }
  },
  // GN — Caçada Boreal: Marca (+25% dano) 4s (chefe 2s) + lentidão direta 30% 2s
  GN(e,base,u,cfg,rMult,dMul){
    pairVisual("GN",cfg,e,140);
    e.markT=Math.max(e.markT||0,(e.boss?cfg.markBoss:cfg.markDur)*dMul);
    e.slowT=Math.max(e.slowT||0,cfg.slowDur*dMul);
    e.slowF=Math.max(e.slowF||0,cfg.slowF);
  },
  // GS — Lamento Glacial: inimigo causa -35% dano em heróis e barreiras por 3s (chefe -20%)
  GS(e,base,u,cfg,rMult,dMul){
    pairVisual("GS",cfg,e,255);
    e.chillT=Math.max(e.chillT||0,cfg.dur*dMul);
    e.chillR=Math.max(e.chillR||0,e.boss?cfg.redBoss:cfg.red);
  },
  // LN — Bênção do Bosque: cura 4% PV máx. dos heróis na coluna do alvo (teto de cura)
  LN(e,base,u,cfg,rMult){
    pairVisual("LN",cfg,e,95);
    for(const h of G.units){
      if(h.down||h.minion||h.col!==e.col||h.hp>=h.mhp)continue;
      if(healHero(h,h.mhp*cfg.heal*rMult)>0)mote(h.x,h.y-0.2,0,-0.6,0.5,cfg.c,0.05);
    }
  },
  // LR — Juízo: 150% e paralisia direta 0,6s (chefe 0,25s)
  LR(e,base,u,cfg,rMult,dMul){
    pairVisual("LR",cfg,e,52);
    e.stunT=Math.max(e.stunT||0,(e.boss?cfg.stunBoss:cfg.stun)*dMul);
    hurt(e,base*cfg.mult*rMult,u);
  },
  // LT — Bastião: Barreira de pedra na coluna com 20% PV máx. de quem bateu (máx. 1/coluna)
  LT(e,base,u,cfg,rMult){
    pairVisual("LT",cfg,e,40);
    const src=u&&u.minion&&u.owner?u.owner:u;
    const hp=(src&&src.mhp?src.mhp:100)*cfg.hpPct*rMult;
    addBarrier(e.col,hp,null,"pedra");
  },
  // LW — Asas da Aurora: empurra 0,8 fileira; contra chefe: sem empurrão, +20% dano de Atirador 2s
  LW(e,base,u,cfg,rMult,dMul){
    pairVisual("LW",cfg,e,170);
    if(e.boss){e.auroraT=Math.max(e.auroraT||0,cfg.bossDur*dMul);return}
    e.y=Math.max(-0.5,e.y-cfg.push);
  },
  // NR — Raio Vivo: detona veneno (poisD * poisS * 2) e zera; sem veneno, 60%
  NR(e,base,u,cfg,rMult){
    pairVisual("NR",cfg,e,100);
    if(e.poisT>0&&e.poisS>0){
      const det=e.poisD*e.poisS*cfg.poisMul*rMult;
      e.poisT=0;e.poisS=0;e.poisD=0;
      hurt(e,det,u);
    }else{
      hurt(e,base*cfg.mult*rMult,u);
    }
  },
  // NS — Podridão: bloqueio de cura 5s raio 1,2 e +1 acúmulo de veneno direto
  NS(e,base,u,cfg,rMult,dMul){
    pairVisual("NS",cfg,e,112);
    const maxP=G&&G.reso==="N"&&typeof RESONANCE!=="undefined"&&RESONANCE.N&&RESONANCE.N.on?(RESONANCE.N.maxPois||10):5;
    for(const o of G.enemies){
      if(o.dead||dhyp(o.x-e.x,o.y-e.y)>cfg.rad)continue;
      o.noHealT=Math.max(o.noHealT||0,cfg.noHealDur*dMul);
      o.poisS=Math.min(maxP,(o.poisS||0)+cfg.poisAdd);
      o.poisD=Math.max(o.poisD||0,base*0.09*rMult);
      o.poisT=Math.max(o.poisT||0,4*dMul);
    }
  },
  // NT — Espinheiro: poça de espinhos na coluna 3s: 15% dano/s + lentidão 30%
  NT(e,base,u,cfg,rMult){
    pairVisual("NT",cfg,e,118);
    addMagmaPool(e.col,e.y,base*cfg.dps*rMult,cfg.dur,u,null,"espinho",cfg.slowF);
  },
  // NW — Esporos ao Vento: +1 acúmulo de veneno direto atrás na coluna; empurra alvo 0,4 (chefe não)
  NW(e,base,u,cfg,rMult,dMul){
    pairVisual("NW",cfg,e,135);
    const maxP=G&&G.reso==="N"&&typeof RESONANCE!=="undefined"&&RESONANCE.N&&RESONANCE.N.on?(RESONANCE.N.maxPois||10):5;
    for(const o of G.enemies){
      if(o===e||o.dead||o.col!==e.col||o.y>=e.y)continue;
      o.poisS=Math.min(maxP,(o.poisS||0)+cfg.poisAdd);
      o.poisD=Math.max(o.poisD||0,base*0.09*rMult);
      o.poisT=Math.max(o.poisT||0,4*dMul);
    }
    if(!e.boss)e.y=Math.max(-0.5,e.y-cfg.push);
  },
  // RS — Execução Elétrica: mata <18% PV (não chefe); senão 70% + arco 40% em 1 inimigo (chefe só 70%)
  RS(e,base,u,cfg,rMult){
    pairVisual("RS",cfg,e,280);
    if(!e.boss&&e.hp/e.max<cfg.execTh){hurt(e,e.hp+1,u);return}
    hurt(e,base*cfg.mult*rMult,u);
    if(!e.boss){
      let best=null,bd=cfg.rad;
      for(const o of G.enemies){
        if(o===e||o.dead)continue;
        const d=dhyp(o.x-e.x,o.y-e.y);
        if(d<=bd){bd=d;best=o}
      }
      if(best){
        G.arcs.push({x1:e.x,y1:e.y,x2:best.x,y2:best.y,t:0.2});
        hurt(best,base*cfg.arcMult*rMult,u);
      }
    }
  },
  // RT — Abalo Elétrico: paralisia direta 0,5s (chefe 0,2s) e Fratura direta raio 1,1
  RT(e,base,u,cfg,rMult,dMul){
    pairVisual("RT",cfg,e,265);
    e.stunT=Math.max(e.stunT||0,(e.boss?cfg.stunBoss:cfg.stun)*dMul);
    for(const o of G.enemies){
      if(o.dead||dhyp(o.x-e.x,o.y-e.y)>cfg.rad)continue;
      o.fractT=Math.max(o.fractT||0,cfg.fractDur*dMul);
    }
  },
  // RW — Relâmpago Seco: até 3 voadores em qualquer coluna (100%); sem voadores, 2 mais próximos (50%)
  RW(e,base,u,cfg,rMult){
    pairVisual("RW",cfg,e,195);
    const fliers=[...G.enemies].filter(o=>!o.dead&&o.fly).sort((a,b)=>b.y-a.y).slice(0,cfg.nFly);
    if(fliers.length){
      const dAmt=base*cfg.flyMult*rMult;
      for(const o of fliers){
        G.arcs.push({x1:e.x,y1:e.y,x2:o.x,y2:o.y,t:0.22});
        hurt(o,dAmt,u);
      }
    }else{
      const near=[...G.enemies].filter(o=>!o.dead).map(o=>({o,d:dhyp(o.x-e.x,o.y-e.y)})).sort((a,b)=>a.d-b.d).slice(0,cfg.nNear);
      const dAmt=base*cfg.nearMult*rMult;
      for(const it of near){
        if(it.o!==e)G.arcs.push({x1:e.x,y1:e.y,x2:it.o.x,y2:it.o.y,t:0.2});
        hurt(it.o,dAmt,u);
      }
    }
  },
  // ST — Ossário: condena 3s (se morrer, barreira de ossos); chefe: Fratura direta 4s e 60%
  ST(e,base,u,cfg,rMult,dMul){
    pairVisual("ST",cfg,e,40);
    if(e.boss){
      e.fractT=Math.max(e.fractT||0,cfg.bossFract*dMul);
      hurt(e,base*cfg.bossMult*rMult,u);
      return;
    }
    e.boneDoomT=Math.max(e.boneDoomT||0,cfg.dur*dMul);
  },
  // SW — Saque do Vento Negro: se morrer em até 4s, +3 ouro; chefe: +5 ouro na hora
  SW(e,base,u,cfg,rMult,dMul){
    pairVisual("SW",cfg,e,275);
    if(e.boss){
      G.gold+=cfg.goldBoss;
      G.floats.push({x:e.x,y:e.y-0.3,t:0.85,txt:"+"+cfg.goldBoss,col:"#a89cff"});
      return;
    }
    e.lootDoomT=Math.max(e.lootDoomT||0,cfg.dur*dMul);
  }
};

function tryPairReact(e,sch,dmg,u){
  if(!e||e.dead||!sch||!SCH[sch]||e.pairCd>0||!e.mk)return false;
  let bestOther=null,bestSeq=-1,bestPk=null;
  for(const other of REACT_PAIR_ORD){
    if(other===sch||!(e.mk[other]>0))continue;
    const pk=pairKey(sch,other);
    const cfg=REACT_PAIR[pk];
    if(!cfg||!cfg.on)continue;
    const seq=(e.mkAt&&e.mkAt[other])||0;
    if(seq>bestSeq){bestSeq=seq;bestOther=other;bestPk=pk}
  }
  if(!bestPk)return false;
  const cfg=REACT_PAIR[bestPk];
  const fn=PAIR_FN[bestPk];
  if(!fn)return false;
  e.mk[sch]=0;
  e.mk[bestOther]=0;
  e.pairCd=REACT_PAIR_CFG.cd;
  countReact(bestPk);
  const base=Math.max(dmg||10,10);
  fn(e,base,u,cfg,pairReactMult(bestPk),durMult());
  return true;
}

// Morte de inimigo condenado (Pira Maldita, Ossário, Saque do Vento Negro) num único ponto, ordem determinística
function onPairDeath(e,srcU){
  if(!e||!G)return;
  if(e.doomT>0){
    e.doomT=0;
    const cfg=REACT_PAIR.FS;
    const xd=e.max*cfg.expPct*(e.doomMul||1);
    G.arcs.push({ring:1,x:e.x,y:e.y,r:cfg.rad,t:0.3,h:345});
    puff(e.x,e.y,14,cfg.c,1.9,0.5,0.06);
    for(const o of[...G.enemies])if(o!==e&&!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=cfg.rad)hurt(o,xd,e.doomSrc||srcU,true);
  }
  if(e.boneDoomT>0){
    e.boneDoomT=0;
    addBarrier(e.col,e.max*BARRIER_CFG.bone,null,"ossos");
  }
  if(e.lootDoomT>0){
    e.lootDoomT=0;
    const g=REACT_PAIR.SW.gold;
    G.gold+=g;
    G.floats.push({x:e.x,y:e.y-0.3,t:0.8,txt:"+"+g,col:"#a89cff"});
  }
}
