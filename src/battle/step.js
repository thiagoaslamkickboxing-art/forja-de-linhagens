function step(dt){
  if(G.over||G.paused)return;
  G.stepN=(G.stepN||0)+1; // passo de simulação (os toques gravados se referem a este número)
  if(G.banner){G.banner.t-=dt;if(G.banner.t<=0)G.banner=null}
  if(selAutoHide>0){selAutoHide-=dt;if(selAutoHide<=0){selAutoHide=0;sel=null;const t=$("tipc");if(t)t.classList.remove("on")}}
  if(G.tutFreeze){stepFx(dt);return} // tutorial: campo parado enquanto o jogador lê ou mira (só o modo tutorial liga)
  for(const u of G.units)if(u.shakeT>0)u.shakeT=Math.max(0,u.shakeT-dt);
  archStep(dt); // timers do Arquiteto (Santuário, Sobrecarga, Noite, Vendaval)
  stepC(dt); // papéis das fusões: zona lenta, timers novos dos inimigos (battle/abilities-c.js)
  if(G.started)G.speedT+=dt;
  if(G.ph&&G.ph.mode==="tutorial"&&G.lives<10)G.lives=10;
  if(G.inWave){
    G.mana=Math.min(100,G.mana+dt*1.5);G.waveT+=dt;G.battleT+=dt;
    if(G.units.length>G.maxUnits)G.maxUnits=G.units.length;
    while(G.queue.length&&G.queue[0].t<=G.waveT){const q=G.queue.shift();spawn(q.k,q.col)}
    if(!G.queue.length&&!G.enemies.length){
      G.inWave=false;
      if(!(G.ph&&G.ph.mode==="tutorial")){G.xp+=5+2*Math.min(G.idx,5);track("waves")}
      for(const u of G.units)if(u.minion)vanishMinion(u);
      G.units=G.units.filter(u=>!u.minion);
      G.pools=[];G.barriers=[];
      if(sel&&sel.minion)sel=null;
      for(const u of G.units){u.down=false;u.hp=u.mhp}recalc();
      if(G.ph&&G.ph.mode==="tutorial"){
        if(window.TUT&&window.TUT.isActive())window.TUT.onAction("waveClear");
        G.wave++;G.next=genWave(G.wave);G.nextT=prepDurationFor(G.wave);ui();return;
      }
      if(!G.ph.endless&&G.wave>=G.ph.waves){finish(true);return}
      const b=20+4*G.wave;G.gold+=b;sfx("clear");toast("Onda "+G.wave+" vencida","+"+b+" de essência · preparação aberta");G.wave++;G.next=genWave(G.wave);G.nextT=prepDurationFor(G.wave);ui();
    }
  }else if(!(G.ph&&G.ph.mode==="tutorial")&&!G.noSummon){
    G.nextT-=dt;
    if(G.nextT<=0)startWave(false);
  }
  // Recarrega orçamento de cura por herói (teto 8% PV/s)
  const hCapM=typeof resoHealCapMul==="function"?resoHealCapMul():1;
  for(const u of G.units)if(!u.down){const mb=u.mhp*HEAL_CAP_PER_SEC*hCapM;u.healBudget=Math.min(mb,(u.healBudget==null?mb:u.healBudget)+mb*dt)}
  // CELESTIAL 2/3/4: cura aliados 2/3/5% HP/s (respeitando teto de 8% PV/s)
  const celV=linVal("CELESTIAL");
  // Escola da Semana: heróis da escola regeneram WEEK_SCH.regen da vida/s (dentro do teto de cura)
  const wsS=weekSchoolOn()?weekSchool():null;
  if(wsS){G.wsT=(G.wsT||0)-dt;if(G.wsT<=0){G.wsT=1;for(const u of G.units)if(!u.down&&!u.minion&&u.hp<u.mhp&&C[u.cls]&&C[u.cls].s===wsS)healHero(u,u.mhp*WEEK_SCH.regen)}}
  if(celV>0){G.celT-=dt;if(G.celT<=0){G.celT=1;for(const u of G.units)if(!u.down&&!u.minion&&u.hp<u.mhp){if(healHero(u,u.mhp*celV)>0)mote(u.x,u.y-0.1,0,-0.5,0.45,"#ffe27a",0.035)}}}
  // Armadilhas (ARM)
  for(const tr of G.traps){
    if(tr.pop>0)tr.pop=Math.max(0,tr.pop-dt*3);
    const hitE=G.enemies.find(e=>!e.dead&&!e.fly&&e.col===tr.col&&Math.abs(e.y-tr.y)<0.48);
    if(!hitE)continue;
    tr.used=true;sfx("trap_hit");
    const ab=tr.ab,d=tr.dmg,dm=durMult(),u=tr.owner;
    if(tr.kind==="espinhos"){
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.25,h:tr.sch==="F"?20:280});
      if(tr.sch==="F"){
        status(hitE,{burn:2,poison:ab.poisStacks||0},d,"F",u);hurt(hitE,d,u);
        for(const o of[...G.enemies])if(o!==hitE&&!o.dead&&dhyp(o.x-tr.col,o.y-tr.y)<=tr.rad){status(o,{burn:1,poison:ab.poisStacks?1:0},d*(ab.echoPct||0.5),"F",u);hurt(o,d*(ab.echoPct||0.5),u)}
      }else{
        applySchoolMark(hitE,"S",d,u);hitE.bonus=Math.max(hitE.bonus,ab.gold||2);hurt(hitE,d,u);
      }
    }else if(tr.kind==="mina_gelo"){
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.3,h:195});
      for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-tr.col,o.y-tr.y)<=tr.rad){
        const react=tryReact(o,"slow",d,"G",u);
        if(!react){o.slowT=Math.max(o.slowT,(ab.slowDur||3)*dm);o.slowF=Math.max(o.slowF,ab.slowF||0.45)}
        hurt(o,d,u);
      }
    }else if(tr.kind==="poca"){
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.3,h:110});
      for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-tr.col,o.y-tr.y)<=tr.rad){status(o,{poison:ab.poisStacks||2},d,tr.sch,u);if(tr.sch==="S")applySchoolMark(o,"S",d,u);hurt(o,d,u)}
    }else if(tr.kind==="runa"){
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.28,h:52});
      hitE.stunT=Math.max(hitE.stunT,(ab.stunDur||1.0)*(hitE.boss?0.4:1)*dm);
      tryReact(hitE,"stun",d,"R",u);hurt(hitE,d,u);
      if(rnd()<(ab.echoChance||0.35)){
        const alt=G.enemies.find(o=>!o.dead&&o!==hitE&&dhyp(o.x-hitE.x,o.y-hitE.y)<=1.8);
        if(alt){G.arcs.push({x1:hitE.x,y1:hitE.y,x2:alt.x,y2:alt.y,t:0.2});hurt(alt,d*(ab.echoPct||0.5),u)}
      }
    }else if(tr.kind==="selo"){
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.3,h:48});
      for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-tr.col,o.y-tr.y)<=tr.rad){
        o.weakT=Math.max(o.weakT,(ab.weakDur||3)*dm);o.weakA=Math.max(o.weakA,ab.weakA||0.2);
        applySchoolMark(o,"L",d,u);hurt(o,d,u);
      }
    }else if(tr.kind==="mina_vento"){ // Fase B: empurra e faz levitar em área
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.3,h:170});
      for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-tr.col,o.y-tr.y)<=tr.rad){
        if(!o.boss&&ab.knock)o.y=Math.max(-0.5,o.y-ab.knock);
        applyLift(o,1,d,"W",u,true);hurt(o,d,u);
      }
    }else if(tr.kind==="areia_movedica"){ // Fase B: lentidão e Fratura em área
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.3,h:32});
      for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-tr.col,o.y-tr.y)<=tr.rad){
        const react=tryReact(o,"slow",d,"T",u);
        if(!react){o.slowT=Math.max(o.slowT,(ab.slowDur||2.5)*dm);o.slowF=Math.max(o.slowF,ab.slowF||0.5)}
        applyFract(o,d,"T",u);hurt(o,d,u);
      }
    }
    fxImpact(tr.sch||"F",tr.col,tr.y,1.3);puff(tr.col,tr.y,10,trapColor(tr.kind,tr.sch),1.6,0.45,0.055);
  }
  G.traps=G.traps.filter(t=>!t.used);
  // Fase B: poças de lava (MAGMA) e Barreiras de pedra
  if(G.pools&&G.pools.length){
    for(const p of G.pools){
      p.t-=dt;if(p.pop>0)p.pop=Math.max(0,p.pop-dt*3);
      for(const o of G.enemies)if(!o.dead&&!o.fly&&o.col===p.col&&Math.abs(o.y-p.y)<=p.r){
        hurt(o,p.dps*dt,p.u);
        if(p.kind==="espinho"&&!o.dead){o.slowT=Math.max(o.slowT||0,0.25);o.slowF=Math.max(o.slowF||0,p.slowF||0.3)}
      }
      if(Math.random()<dt*6)mote(p.col+(Math.random()-.5)*0.4,p.y,0,-0.6,0.4,p.kind==="espinho"?"#8fc46a":(Math.random()<0.5?"#ff7a2a":"#ffcf6b"),0.04);
    }
    G.pools=G.pools.filter(p=>p.t>0);
  }
  if(G.barriers&&G.barriers.length){
    for(const b of G.barriers){if(b.pop>0)b.pop=Math.max(0,b.pop-dt*3);if(b.hitT>0)b.hitT=Math.max(0,b.hitT-dt)} // vida: quebra em hitBarrier (combat.js)
    G.barriers=G.barriers.filter(b=>b.hp>0);
  }
  // quem bloqueia cada coluna
  // Fase B: o falcão (voador) não bloqueia; quem provoca (tauntT, totem, ABIL.taunt) recebe os golpes da coluna
  const front=[],taunt=[];for(let c=0;c<LANES;c++){let b=null,tn=null;for(const u of G.units){if(u.down||u.col!==c)continue;if(u.minion&&u.mKind==="falcao")continue;if(!b||u.r<b.r)b=u;if(!tn&&(u.tauntT>0||(u.minion&&u.mKind==="totem")||(!u.minion&&ABIL[u.cls]&&ABIL[u.cls].taunt)))tn=u}front[c]=b;taunt[c]=tn}
  const byCol=[[],[],[],[],[]];for(const e of G.enemies)if(!e.dead){if(e.fly)e.lim=WALLY-0.35;else byCol[e.col].push(e)}
  for(const L of byCol){L.sort((a,b)=>b.y-a.y);let prev=null;for(const e of L){const f=front[e.col];e.lim=f?EROWS+f.r-0.28:WALLY-0.35;{const bb=barrierAt(e.col);if(bb&&e.y<bb.y-0.2)e.lim=Math.min(e.lim,bb.y-0.45)}if(prev)e.lim=Math.min(e.lim,prev.y-(prev.boss?0.9:(e.k==="m"||prev.k==="m")?0.32:0.5));prev=e}}
  for(const e of G.enemies){
    if(e.burnT>0){e.burnT-=dt;hurt(e,e.burnD*dt*(e.sirBurn&&e.liftT>0?2:1));e.burnK-=dt;if(e.burnK<=0){e.burnK=0.5;if(e.burnG>0)for(const o of G.enemies)if(o!==e&&!o.dead&&o.burnT<=0&&dhyp(o.x-e.x,o.y-e.y)<0.95){o.burnT=2.5*durMult();o.burnD=e.burnD*0.7;o.burnG=e.burnG-1;o.burnK=0.5}}if(e.burnT<=0)e.burnD=0}
    if(e.poisT>0){e.poisT-=dt;hurt(e,e.poisD*e.poisS*dt);if(e.poisT<=0){e.poisS=0;e.poisD=0}}
    if(e.bleedT>0){e.bleedT-=dt;hurt(e,e.bleedD*dt);if(e.bleedT<=0)e.bleedD=0}
    if(e.weakT>0){e.weakT-=dt;if(e.weakT<=0)e.weakA=0}
    if(e.markT>0)e.markT-=dt;
    if(e.lumenT>0)e.lumenT-=dt;
    if(e.umbraT>0)e.umbraT-=dt;
    if(e.eclipseT>0)e.eclipseT-=dt;
    if(e.reactCd>0)e.reactCd-=dt;
    if(e.prisImT>0)e.prisImT-=dt;
    if(e.prisWinT>0)e.prisWinT-=dt;
    if(typeof stepPairTimers==="function")stepPairTimers(e,dt);
    if(typeof stepResoTimers==="function")stepResoTimers(e,dt);
    if(e.liftCd>0)e.liftCd-=dt;
    if(e.fractT>0)e.fractT-=dt;
    if(e.blindT>0)e.blindT-=dt;
    if(e.dead)continue;
    if(e.hitT>0)e.hitT-=dt;if(e.stunCd>0)e.stunCd-=dt;if(e.fight>0)e.fight-=dt;
    if(e.healK){e.healK-=dt;if(e.healK<=0){e.healK=1;let any=false;for(const o of G.enemies)if(o!==e&&!o.dead&&o.hp<o.max&&!(o.noHealT>0)&&dhyp(o.x-e.x,o.y-e.y)<1.5){o.hp=Math.min(o.max,o.hp+o.max*0.05);any=true;mote(o.x,o.y-0.2,0,-0.7,0.5,"#7bffb0",0.05)}if(any){G.arcs.push({ring:1,x:e.x,y:e.y,r:1.5,t:0.25,h:140});sfx("heal")}}}
    if(e.roar){e.roar-=dt;if(e.roar<=0){e.roar=7;let hit=0;for(const u of G.units)if(!u.down&&Math.abs(u.col-e.col)<=1&&u.r===0){u.stun=1.5;hit++}G.arcs.push({ring:1,x:e.x,y:e.y,r:1.8,t:0.25,h:0});G.shake=0.2;sfx("roar");if(hit)G.floats.push({x:e.x,y:e.y-0.6,t:1,txt:"rugido!",col:"#ff7a5c"})}}
    if(e.burnT>0&&Math.random()<dt*14)mote(e.x+(Math.random()-.5)*0.3,e.y,0,-1.1,0.4,Math.random()<0.5?"#ff8a3c":"#ffd24a",0.06);
    if(e.poisT>0&&Math.random()<dt*6)mote(e.x+(Math.random()-.5)*0.35,e.y,0,-0.5,0.6,"#86d957",0.045);
    if(e.slowT>0&&Math.random()<dt*5)mote(e.x+(Math.random()-.5)*0.4,e.y-0.3,0,0.45,0.6,"#e6f7ff",0.035);
    if(e.stunT>0){e.stunRun=(e.stunRun||0)+dt;if(e.stunRun>(G.maxStunRun||0))G.maxStunRun=e.stunRun;e.stunT-=dt;continue}
    if(e.stunRun)e.stunRun=0;
    if(e.liftT>0){e.liftT-=dt;continue} // Levitar: parado no ar
    const ekA=e.k==="boss"?bossFor(G.wave)[0]:EART[e.k];
    const anPack=ENEMY_ANIM[ekA];
    const atkAn=anPack&&anPack.atk&&anPack.atk.ready?anPack.atk:null;
    let v=e.spd*(1-zoneSlowC(e));if(e.slowT>0){v*=1-e.slowF;e.slowT-=dt;if(e.slowT<=0)e.slowF=0}
    if(e.y<e.lim-0.001){
      e.y=Math.min(e.lim,e.y+v*dt);e.walk+=v*dt*9;
      e.animSt="walk";
      e.animT=(e.animT||0)+(v/Math.max(0.05,e.spd))*dt;
      e.strikeT=0; // voltou a andar: golpe em curso é cancelado (como a animação fazia)
    }else{
      const f=front[e.col];
      e.acd-=dt;
      const canHitHero=!e.fly&&f&&e.y>=EROWS+f.r-0.3;
      const canHitWall=!canHitHero&&e.y>=WALLY-0.36;
      const bar=!e.fly&&!canHitHero&&!canHitWall?barrierAt(e.col):null,canHitBar=!!bar&&e.y<bar.y&&e.y>=bar.y-0.55; // travado pela barreira: bate nela
      if(canHitWall&&!G.angel&&G.units.some(u=>u.cls==="arcanjo"&&!u.down)){G.angel=1;G.banner={txt:"Arcanjo!",t:1,col:"#ffe9a3"};puff(e.x,e.y,20,"#ffe9a3",2.4,0.6,0.07);hurt(e,e.hp+1);continue}
      // Golpe: a lógica não depende da animação (repetível em qualquer aparelho). O atraso até o dano vem de ENEMY_HIT_DELAY;
      // a animação (animSt/animT) é só visual.
      const strike=()=>{
        if((canHitHero||canHitWall||canHitBar)&&blindMiss(e)){e.fight=0.25;return false}
        if(canHitBar){e.fight=0.25;hitBarrier(bar,e);return false}
        if(canHitHero){e.fight=0.25;const chillM=e.chillT>0?(1-(e.chillR||0)):1;hitHero(taunt[e.col]||f,e.dps*chillM,e);return false}
        if(canHitWall){e.fight=0.25;const prevL=G.lives;G.lives=Math.max(0,G.lives-e.wall*0.5);if(e.fly)G.flyWallLost=(G.flyWallLost||0)+(prevL-G.lives);if(typeof wallHitVis==="function")wallHitVis(e.col,e.wall*0.5);G.flash=0.3;G.shake=Math.max(G.shake,0.15);G.wallT=0.3;sfx("leak");if(G.lives<=0){finish(false);return true}}
        return false;
      };
      if(e.animSt==="atk"){e.animT=(e.animT||0)+dt;if(e.animT>=(atkAn?atkAn.meta.frames.length/Math.max(1,atkAn.meta.fps):0.5)){e.animSt="walk";e.animT=0}}
      if(e.strikeT>0){e.strikeT-=dt;if(e.strikeT<=0&&strike())return}
      else if((canHitHero||canHitWall||canHitBar)&&e.acd<=0){
        e.acd=1;e.animSt="atk";e.animT=0;
        const hd=ENEMY_HIT_DELAY[e.k]||0;
        if(hd>0)e.strikeT=hd;else if(strike())return;
      }
    }
  }
  G.enemies=G.enemies.filter(e=>!e.dead);
  for(const u of G.units){
    if(u.pop>0)u.pop=Math.max(0,u.pop-dt*3);
    if(u.atk>0)u.atk-=dt;if(u.hpT>0)u.hpT-=dt;
    if(u.down)continue;
    const c=C[u.cls],um=u.minion?(u.mKind==="torreta"?{chain:1}:u.mKind==="golem"?{slow:2}:u.mKind==="salamandra"?{burn:1}:{}):unitFxm(u),ab=u.minion?null:ABIL[u.cls];
    if(ab&&ab.globalHeal){
      u.hk-=dt;
      if(u.hk<=0){
        u.hk=1;
        for(const o of G.units)if(!o.down&&!o.minion&&o.hp<o.mhp){if(healHero(o,o.mhp*ab.globalHeal)>0)mote(o.x,o.y-0.1,0,-0.6,0.5,u.cls==="solD"?"#ffe27a":"#7bffb0",0.04)}
      }
    }else if(ab&&ab.auraHeal){
      u.hk-=dt;
      if(u.hk<=0){
        u.hk=1;
        for(const o of G.units)if(!o.down&&Math.abs(o.col-u.col)+Math.abs(o.r-u.r)===1&&o.hp<o.mhp){if(healHero(o,o.mhp*ab.auraHeal)>0)mote(o.x,o.y-0.1,0,-0.6,0.5,"#7bffb0",0.04)}
      }
      if(ab.echoCd){
        u.echoT-=dt;
        if(u.echoT<=0){
          u.echoT=ab.echoCd;
          for(const o of G.units)if(!o.down&&o.r===u.r&&o.hp<o.mhp){if(healHero(o,o.mhp*ab.auraHeal*(ab.echoPct||0.5))>0)mote(o.x,o.y-0.15,0,-0.7,0.5,"#ffe27a",0.045)}
        }
      }
    }else if(!u.minion&&!ab&&c.role==="SUPP"){
      u.hk-=dt;if(u.hk<=0){u.hk=1;for(const o of G.units)if(!o.down&&Math.abs(o.col-u.col)<=1&&Math.abs(o.r-u.r)<=1&&o.hp<o.mhp){if(healHero(o,o.mhp*0.06*(1+(um.buff||0)*0.15))>0)mote(o.x,o.y-0.1,0,-0.6,0.5,"#7bffb0",0.04)}}
    }
    if(ab&&ab.trap&&G.inWave){u.trapT-=dt;if(u.trapT<=0){u.trapT=ab.trapCd||7;plantTrap(u)}}
    if(u.buff>0&&Math.random()<dt*1.2)mote(u.x+(Math.random()-.5)*0.6,u.y+0.2,0,-0.6,0.7,"#ffe9a3",0.035);
    if(!u.minion&&c.tier>=2&&(u.rar==="S"||c.tier===5)){
      const rateP=u.atk>0?32:12;
      if(Math.random()<dt*rateP){
        let scnt=0;for(const p of G.parts)if(p.supU===u)scnt++;
        if(scnt<40&&G.parts.length<520){
          const isStar=Math.random()<0.52;
          G.parts.push({x:u.x+(Math.random()-.5)*0.68,y:u.y+0.18-(Math.random()*0.25),vx:(Math.random()-.5)*0.32,vy:-(0.85+Math.random()*0.7),t:0.75+Math.random()*0.35,l:1.05,col:isStar?"#fffbe0":(c.tier===5?SCH[c.s].c:(Math.random()<0.5?"#ffe27a":"#ffb83d")),r:isStar?0.065:0.044,star:isStar?1:0,supU:u});
        }
      }
    }
    if(!u.minion&&c.id==="gaiaD"&&G.inWave&&G.enemies.length){
      u.lp=(u.lp==null?6:u.lp)-dt;
      if(u.lp<=0){u.lp=(ab&&ab.pulseCd)||6;const lead=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y)[0];if(lead){const d=st(u).dmg*0.6;G.arcs.push({ring:1,x:lead.x,y:lead.y,r:1.4,t:0.32,h:112});for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-lead.x,e.y-lead.y)<=1.4)status(e,{poison:2},d,"N",u)}}
    }
    if(!u.minion&&c.tier>=2&&u.rar==="L"&&Math.random()<dt*3.5)mote(u.x+(Math.random()-.5)*0.55,u.y+0.15,(Math.random()-.5)*0.2,-0.85,0.65,Math.random()<0.5?"#ffb83d":"#fff2b0",0.042);
    if(!u.minion&&c.tier>=2&&u.rar==="E"&&Math.random()<dt*2.4)mote(u.x+(Math.random()-.5)*0.5,u.y+0.15,(Math.random()-.5)*0.18,-0.7,0.58,Math.random()<0.5?"#c07bff":"#efd4ff",0.036);
    if(!u.minion&&ab&&ab.markCd&&G.enemies.length){u.mk=(u.mk||0)-dt;if(u.mk<=0){u.mk=ab.markCd;let big=null;for(const e of G.enemies)if(!e.dead&&e.y>-0.3&&(!big||e.hp>big.hp))big=e;if(big){big.weakT=3*durMult();big.weakA=Math.max(big.weakA,0.3);big.markT=Math.max(big.markT,(ab.markDur||4)*durMult());applySchoolMark(big,"S",st(u).dmg,u);G.floats.push({x:big.x,y:big.y-0.5,t:0.8,txt:"MARCADO!",col:"#ff9ee0"})}}}
    if(!u.minion&&c.id==="lanterna"){if(!G.inWave)u.lp=6;else{u.lp=(u.lp==null?6:u.lp)-dt;if(u.lp<=0){u.lp=(ab&&ab.pulseCd)||6;const d=st(u).dmg;G.arcs.push({ring:1,x:u.x,y:u.y,r:2,t:0.45,h:280});puff(u.x,u.y,8,"#c06bd9",1.4,0.45,0.05);sfx("dark");for(const e of G.enemies)if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=2){e.markT=Math.max(e.markT,((ab&&ab.markDur)||4)*durMult());applySchoolMark(e,"S",d,u);status(e,{weaken:um.weaken||2,burn:1},d,"S",u);G.floats.push({x:e.x,y:e.y-0.5,t:0.8,txt:"MARCA!",col:"#ff9ee0"})}}}}
    if(stepUnitB(u,dt))continue; // Fase B: provocação, escudo, barreiras, mergulho; o totem não ataca
    stepUnitC(u,dt); // papéis das fusões (cura, escudo, controle, dreno...)
    if(u.stun>0){u.stun-=dt;continue}
    u.cd-=dt;if(u.cd>0)continue;
    const isFalc=u.minion&&u.mKind==="falcao";
    const s=st(u),uRole=u.minion?((u.mKind==="torreta"||u.mKind==="querubim"||isFalc)?"A":"V"):c.role,tg=isFalc?leadEnemyAny():targetC(u);
    if(tg){u.cd=1/s.rate;u.atk=0.3;u.atkN=(u.atkN||0)+1;u.face=tg.col>u.col?1:tg.col<u.col?-1:u.face;const ss=u.minion?(u.mKind==="torreta"?{form:"magic",el:"bolt"}:u.mKind==="querubim"?{form:"arrow",el:"holy"}:isFalc?{form:"arrow",el:"plain"}:{form:"slash",el:u.mKind==="esqueleto"?"dark":"plain"}):(c.shot||(c.shot=shotStyle(c)));
      sfx(ss.form==="arrow"?"arrow":ss.form==="slash"?"slash":ss.el);
      const isSup=!u.minion&&u.rar==="S";
      const shot={x:u.x,y:u.y-0.35,t:tg,u,sch:c.s,dmg:s.dmg,m:um,h:c.h2,form:uRole==="V"?"slash":ss.form==="slash"?"magic":ss.form,el:ss.el,big:(u.minion?1:c.tier)+(isSup?0.35:0),role:uRole,col:isSup?"#ffe27a":(ELC[ss.el]||`hsl(${c.h2} 85% 68%)`),v:ss.form==="arrow"?16:11,sup:isSup};
      if(uRole==="V"){fxMelee(u,tg);impact(shot)}else{G.shots.push(shot);if(!u.minion&&c.id==="gnoma"&&(u.n=(u.n||0)+1)%4===0)G.shots.push({...shot,x:shot.x+0.15})}}
    else u.cd=0.05;
  }
  for(const s of G.shots){const dx=s.t.x-s.x,dy=s.t.y-s.y,d=dhyp(dx,dy),mv=s.v*dt;if(s.t.dead){s.done=true}else if(d<=mv){impact(s);s.done=true}else{s.x+=dx/d*mv;s.y+=dy/d*mv;if(s.sup&&Math.random()<0.85)mote(s.x,s.y,(Math.random()-.5)*0.35,(Math.random()-.5)*0.35,0.34,Math.random()<0.45?"#fff7cc":"#ffb83d",0.052);else if(s.el!=="plain"&&Math.random()<0.6)mote(s.x,s.y,(Math.random()-.5)*0.5,(Math.random()-.5)*0.5,0.3,s.col,0.045)}}
  G.shots=G.shots.filter(s=>!s.done);
  stepFx(dt);
}
// Fim de cada passo: some com os mortos e anda os efeitos (textos, arcos, partículas, tremor).
// Também roda sozinho com o campo congelado do tutorial (G.tutFreeze), para os efeitos não pararem no ar.
function stepFx(dt){
  G.enemies=G.enemies.filter(e=>!e.dead);
  for(const f of G.floats){f.t-=dt;f.y-=dt*0.7}G.floats=G.floats.filter(f=>f.t>0);
  for(const a of G.arcs)a.t-=dt;G.arcs=G.arcs.filter(a=>a.t>0);
  for(const p of G.parts){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}G.parts=G.parts.filter(p=>p.t>0);
  for(const d of G.decals)d.t-=dt;G.decals=G.decals.filter(d=>d.t>0);
  if(G.mFade){for(const f of G.mFade)f.t-=dt;G.mFade=G.mFade.filter(f=>f.t>0)}fxStep(dt);
  if(G.flash>0)G.flash-=dt;if(G.supDim>0)G.supDim=Math.max(0,G.supDim-dt);if(G.godFx){G.godFx.t-=dt;if(G.godFx.t<=0)G.godFx=null}if(G.shake>0)G.shake-=dt;if(G.wallT>0)G.wallT-=dt;
}
