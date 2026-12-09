function triggerSummonAbil(u){
  if(!G||!u||u.minion)return;
  const ab=ABIL[u.cls];if(!ab)return;
  if(ab.trap){plantTrap(u);return}
  if(ab.minion){if(G.inWave)spawnMinion(u);return}
  if(!ab.trigs.includes("AO_INVOCAR")||!G.enemies.length)return;
  const s=st(u),c=C[u.cls],d=s.dmg*(ab.dmgPct||1),dm=durMult();
  if(u.cls==="tempestade"){
    for(const e of[...G.enemies]){G.arcs.push({x1:u.x,y1:u.y,x2:e.x,y2:e.y,t:0.25});status(e,{stun:1},d,"R",u);hurt(e,d,u)}
    G.flash=0.15;sfx("bolt");G.banner={txt:"Tempestade!",t:1,col:"#9fd3ff"};
  }else if(u.cls==="druida"){
    for(const e of[...G.enemies])if(!e.dead&&e.col===u.col){status(e,{poison:ab.poisStacks||2},d,"N",u);hurt(e,d,u);puff(e.x,e.y,6,"#86d957",1.2,0.4,0.05)}
  }else if(u.cls==="lanceira"){
    for(const e of[...G.enemies])if(!e.dead&&e.col===u.col){status(e,{slow:2},d,"G",u);if(!e.boss)e.y=Math.max(-0.5,e.y-(ab.knock||0.6));hurt(e,d,u);puff(e.x,e.y,6,"#a8e4ff",1.3,0.4,0.05)}
  }else if(u.cls==="dragonesa"||u.cls==="dragao"||u.cls==="supernova"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||3);
    for(const e of tg){G.arcs.push({ring:1,x:e.x,y:e.y,r:0.75,t:0.22,h:18});status(e,{burn:3},d,c.s,u);hurt(e,d,u)}
    sfx("fire");
  }else if(u.cls==="fenixI"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||4);
    for(const e of tg){G.arcs.push({ring:1,x:e.x,y:e.y,r:0.8,t:0.24,h:36});applySchoolMark(e,"L",d,u);status(e,{burn:3},d,"F",u);hurt(e,d,u)}
    sfx("fire");
  }else if(u.cls==="avatar"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||4);
    for(const e of tg){G.arcs.push({x1:u.x,y1:u.y,x2:e.x,y2:e.y,t:0.2});status(e,{burn:2,slow:2},d,"R",u);hurt(e,d,u)}
    sfx("bolt");
  }else if(u.cls==="rainha"||u.cls==="banshee"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||4);
    for(const e of tg){
      e.slowT=Math.max(e.slowT,(ab.slowDur||2.5)*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.48);tryReact(e,"slow",d,c.s,u);
      if(u.cls==="banshee"){sfx("fx_mark");e.markT=Math.max(e.markT,(ab.markDur||4)*dm);applySchoolMark(e,"S",d,u)}
      hurt(e,d,u);puff(e.x,e.y,6,u.cls==="banshee"?"#c9a8ff":"#a8e4ff",1.2,0.4,0.05);
    }
    sfx(u.cls==="banshee"?"dark":"ice");
  }else if(u.cls==="serafina"||u.cls==="feiticeira"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||4);
    for(const e of tg){
      e.weakT=Math.max(e.weakT,(ab.weakDur||3.5)*dm);e.weakA=Math.max(e.weakA,ab.weakA||0.25);
      applySchoolMark(e,c.s,d,u);G.arcs.push({ring:1,x:e.x,y:e.y,r:0.8,t:0.24,h:c.s==="S"?285:48});
      hurt(e,d,u);puff(e.x,e.y,6,c.s==="S"?"#c06bd9":"#ffe27a",1.2,0.4,0.05);
    }
    sfx(c.s==="S"?"dark":"fire");
  }else if(u.cls==="valqC"||u.cls==="mamute"){
    for(const e of[...G.enemies])if(!e.dead&&e.col===u.col){
      e.slowT=Math.max(e.slowT,(ab.slowDur||2.5)*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.45);tryReact(e,"slow",d,"G",u);
      if(u.cls==="valqC")applySchoolMark(e,"L",d,u);
      if(ab.knock&&!e.boss)e.y=Math.max(-0.5,e.y-ab.knock);
      hurt(e,d,u);puff(e.x,e.y,7,"#a8e4ff",1.3,0.4,0.05);
    }
    sfx("ice");
  }else if(u.cls==="arcanjoR"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||4);
    for(const e of tg){G.arcs.push({x1:u.x,y1:u.y,x2:e.x,y2:e.y,t:0.22});e.stunT=Math.max(e.stunT,(ab.stunDur||0.8)*(e.boss?0.4:1)*dm);tryReact(e,"stun",d,"R",u);applySchoolMark(e,"L",d,u);hurt(e,d,u)}
    sfx("bolt");
  }else if(u.cls==="grifo"){
    const tg=[...G.enemies].filter(e=>!e.dead&&e.col===u.col).sort((a,b)=>b.y-a.y)[0]||[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y)[0];
    if(tg){G.arcs.push({x1:u.x,y1:u.y,x2:tg.x,y2:tg.y,t:0.2});tg.stunT=Math.max(tg.stunT,(ab.stunDur||0.9)*(tg.boss?0.4:1)*dm);tryReact(tg,"stun",d,"R",u);hurt(tg,d,u);sfx("bolt")}
  }else if(u.cls==="solD"){
    for(const o of G.units)if(!o.down&&!o.minion)healHero(o,o.mhp*0.08);
    for(const e of[...G.enemies])if(!e.dead){sfx("fx_mark");e.markT=Math.max(e.markT,(ab.markDur||5)*dm);applySchoolMark(e,"L",d,u);G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.28,h:48});hurt(e,d,u)}
    G.flash=0.2;
  }else if(u.cls==="infernoD"){
    for(const e of[...G.enemies])if(!e.dead){G.arcs.push({ring:1,x:e.x,y:e.y,r:0.95,t:0.3,h:18});status(e,{burn:4},d,"F",u);if(ab.knock&&!e.boss)e.y=Math.max(-0.5,e.y-ab.knock);hurt(e,d,u)}
    G.shake=Math.max(G.shake,0.28);
  }else if(u.cls==="invernoD"){
    for(const e of[...G.enemies])if(!e.dead){e.slowT=Math.max(e.slowT,(ab.slowDur||4)*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.6);e.stunT=Math.max(e.stunT,(ab.stunDur||1.2)*(e.boss?0.4:1)*dm);tryReact(e,"slow",d,"G",u);G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.3,h:198});hurt(e,d,u)}
  }else if(u.cls==="gaiaD"){
    for(const o of G.units)if(!o.minion){
      if(o.down&&!o.revivedWave){o.down=false;o.revivedWave=1;o.hp=o.mhp*0.5;o.hpT=2;puff(o.x,o.y,14,"#86d957",1.8,0.55,0.06);G.floats.push({x:o.x,y:o.y-0.4,t:1.0,txt:"REVIVEU!",col:"#86d957"})}
      else if(!o.down)healHero(o,o.mhp*0.08);
    }
    for(const e of[...G.enemies])if(!e.dead){status(e,{poison:ab.poisStacks||3},d,"N",u);e.stunT=Math.max(e.stunT,(ab.stunDur||1.0)*(e.boss?0.4:1)*dm);tryReact(e,"stun",d,"N",u);G.arcs.push({ring:1,x:e.x,y:e.y,r:0.85,t:0.28,h:112});hurt(e,d,u)}
    recalc();
  }else if(u.cls==="trovaoD"){
    for(const e of[...G.enemies])if(!e.dead){G.arcs.push({x1:u.x,y1:u.y,x2:e.x,y2:e.y,t:0.3});e.stunT=Math.max(e.stunT,(ab.stunDur||0.9)*(e.boss?0.4:1)*dm);tryReact(e,"stun",d,"R",u);hurt(e,d,u)}
    G.flash=0.18;
  }else if(u.cls==="abismoD"){
    for(const e of[...G.enemies])if(!e.dead){sfx("fx_mark");e.markT=Math.max(e.markT,(ab.markDur||5)*dm);e.weakT=Math.max(e.weakT,4*dm);e.weakA=Math.max(e.weakA,0.35);applySchoolMark(e,"S",d,u);G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.3,h:286});hurt(e,d,u)}
  }else{
    summonB(u,ab,d,dm); // Fase B (src/battle/abilities-b.js)
    // Genérico (Etapa 5 — Famílias de Fusão): AO_INVOCAR dirigido por campos de ABIL
    if(ab.dmgPct&&!ab.gust&&!ab.quakeAll&&u.cls!=="djinn"){
      if(ab.targets){
        const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets);
        for(const e of tg){
          if(ab.burnDur)status(e,{burn:2},d,c.s,u);
          if(ab.slowDur){e.slowT=Math.max(e.slowT,ab.slowDur*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.4);tryReact(e,"slow",d,c.s,u)}
          if(ab.weakDur){e.weakT=Math.max(e.weakT,ab.weakDur*dm);e.weakA=Math.max(e.weakA,ab.weakA||0.15)}
          if(ab.stunDur){e.stunT=Math.max(e.stunT,ab.stunDur*(e.boss?0.4:1)*dm);tryReact(e,"stun",d,c.s,u)}
          applySchoolMark(e,c.s,d,u);
          G.arcs.push({ring:1,x:e.x,y:e.y,r:0.75,t:0.22,h:c.h2});
          hurt(e,d,u);
        }
      }else if(ab.slowDur){
        for(const e of[...G.enemies])if(!e.dead&&e.col===u.col){
          e.slowT=Math.max(e.slowT,ab.slowDur*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.4);tryReact(e,"slow",d,c.s,u);
          if(ab.knock&&!e.boss)e.y=Math.max(-0.5,e.y-ab.knock);
          hurt(e,d,u);puff(e.x,e.y,6,"#a8e4ff",1.2,0.4,0.05);
        }
      }else if(ab.stunDur){
        const tg=[...G.enemies].filter(e=>!e.dead&&e.col===u.col).sort((a,b)=>b.y-a.y)[0]||[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y)[0];
        if(tg){G.arcs.push({x1:u.x,y1:u.y,x2:tg.x,y2:tg.y,t:0.2});tg.stunT=Math.max(tg.stunT,ab.stunDur*(tg.boss?0.4:1)*dm);tryReact(tg,"stun",d,c.s,u);hurt(tg,d,u)}
      }
    }
  }
}
function triggerDeathAbil(u){
  if(!G||!u||u.minion)return;
  const ab=ABIL[u.cls];if(!ab||!ab.trigs.includes("ULTIMO_SUSPIRO"))return;
  const s=st(u),c=C[u.cls],d=s.dmg*(ab.blastPct||ab.dmgPct||1),dm=durMult();
  if(u.cls==="ent"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:1.6,t:0.35,h:110});
    for(const e of[...G.enemies])if(!e.dead&&e.col===u.col){e.slowT=Math.max(e.slowT,2*dm);e.slowF=Math.max(e.slowF,0.4);e.stunT=Math.max(e.stunT,(ab.stunDur||1.5)*(e.boss?0.5:1)*dm);tryReact(e,"stun",d,"N",u)}
    G.floats.push({x:u.x,y:u.y-0.5,t:1.0,txt:"RAÍZES!",col:"#86d957"});
  }else if(u.cls==="urso"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.4,t:0.35,h:110});
    for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=(ab.rad||1.4)){e.slowT=Math.max(e.slowT,2*dm);e.slowF=Math.max(e.slowF,0.4);e.stunT=Math.max(e.stunT,(ab.stunDur||1.2)*(e.boss?0.5:1)*dm);tryReact(e,"stun",d,"N",u);hurt(e,d,u)}
    G.floats.push({x:u.x,y:u.y-0.5,t:1.0,txt:"RAÍZES!",col:"#86d957"});
  }else if(u.cls==="cogumelos"){
    G.traps.push({owner:u,cls:u.cls,sch:"N",kind:"poca",col:u.col,y:Math.max(1.2,EROWS-0.7),rad:ab.rad||1.1,dmg:d,ab,pop:1});
    puff(u.x,u.y,10,"#86d957",1.6,0.5,0.06);
  }else if(u.cls==="praga"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.blastRad||2.0,t:0.35,h:110});
    for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=(ab.blastRad||2.0)){status(e,{poison:3},d,"S",u);applySchoolMark(e,"S",d,u);hurt(e,d,u)}
  }else if(u.cls==="necro"){
    const mn=G.units.find(x=>x.minion&&x.owner===u);
    const ox=mn?mn.x:u.x,oy=mn?mn.y:u.y;
    G.arcs.push({ring:1,x:ox,y:oy,r:ab.rad||1.5,t:0.35,h:280});
    for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-ox,e.y-oy)<=(ab.rad||1.5)){sfx("fx_mark");e.markT=Math.max(e.markT,(ab.markDur||4)*dm);applySchoolMark(e,"S",d,u)}
    if(mn)G.units=G.units.filter(x=>x!==mn);
  }else if(u.cls==="anao"||u.cls==="vulcano"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.6,t:0.32,h:22});
    for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=(ab.rad||1.6)){status(e,{burn:2,poison:u.cls==="vulcano"?2:0},d,"F",u);if(ab.knock&&!e.boss)e.y=Math.max(-0.5,e.y-ab.knock);hurt(e,d,u)}
  }else if(u.cls==="brasa"||u.cls==="inferno"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.6,t:0.32,h:14});
    let near=null,nd=99;
    for(const e of[...G.enemies])if(!e.dead){const dist=dhyp(e.x-u.x,e.y-u.y);if(dist<=(ab.rad||1.6)){status(e,{burn:2},d,"F",u);if(u.cls==="inferno")applySchoolMark(e,"S",d,u);hurt(e,d,u)}if(dist<nd){nd=dist;near=e}}
    if(near&&!near.dead){sfx("fx_mark");near.markT=Math.max(near.markT,(ab.markDur||4)*dm)}
  }else if(u.cls==="abismo"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.8,t:0.35,h:285});
    for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=(ab.rad||1.8)){sfx("fx_mark");e.markT=Math.max(e.markT,(ab.markDur||4)*dm);applySchoolMark(e,"S",d,u);hurt(e,d,u)}
  }else if(u.cls==="sentinela"||u.cls==="glacial"||u.cls==="mamute"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.7,t:0.35,h:195});
    for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=(ab.rad||1.7)){e.slowT=Math.max(e.slowT,(ab.slowDur||3)*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.5);e.stunT=Math.max(e.stunT,(ab.stunDur||0.9)*(e.boss?0.5:1)*dm);tryReact(e,"stun",d,"G",u);hurt(e,d,u)}
  }else if(u.cls==="arcanjo"||u.cls==="serafim"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.7,t:0.35,h:48});
    for(const o of G.units)if(o!==u&&!o.down&&Math.abs(o.col-u.col)+Math.abs(o.r-u.r)===1)healHero(o,o.mhp*(ab.healPct||0.25));
    for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=(ab.rad||1.7)){applySchoolMark(e,"L",d,u);hurt(e,d,u)}
  }else{
    deathB(u,ab,d,dm); // Fase B (src/battle/abilities-b.js)
    // Genérico (Etapa 5 — Famílias de Fusão): ULTIMO_SUSPIRO em área dirigido por campos de ABIL
    if(!ab.deathFract&&!ab.deathQuake&&ab.rad){
      G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad,t:0.34,h:c.h2});
      if(ab.healPct)for(const o of G.units)if(o!==u&&!o.down&&Math.abs(o.col-u.col)+Math.abs(o.r-u.r)===1)healHero(o,o.mhp*ab.healPct);
      for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=ab.rad){
        if(ab.burnDur)status(e,{burn:2},d,c.s,u);
        if(ab.slowDur){e.slowT=Math.max(e.slowT,ab.slowDur*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.4);tryReact(e,"slow",d,c.s,u)}
        if(ab.stunDur){e.stunT=Math.max(e.stunT,ab.stunDur*(e.boss?0.5:1)*dm);tryReact(e,"stun",d,c.s,u)}
        hurt(e,d,u);
      }
    }
  }
}

/* ondas */
