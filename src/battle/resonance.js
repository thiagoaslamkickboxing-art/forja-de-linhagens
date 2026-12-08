/* ================= Ressonância (decks de uma escola só) ================= */
// Só vale quando os 6 heróis do deck são da mesma escola (G.reso). Com 2+ escolas, nada muda.
// 100% determinístico (rnd/dhyp).

function calcResonance(deck){
  if(!Array.isArray(deck)||deck.length!==6)return null;
  const c0=C[deck[0]];
  const s0=c0&&c0.s;
  if(!s0||typeof RESONANCE==="undefined"||!RESONANCE[s0]||!RESONANCE[s0].on)return null;
  for(let i=1;i<deck.length;i++){
    const ci=C[deck[i]];
    if(!ci||ci.s!==s0)return null;
  }
  return s0;
}

function resoCfg(sch){
  if(!G||!G.reso||(sch&&G.reso!==sch))return null;
  const r=RESONANCE[G.reso];
  return (r&&r.on)?r:null;
}

// F — Incêndio: queimadura ×2; ao queimar, chance de abrir fogo no chão na coluna e nas 2 vizinhas (máx. 6 focos)
function resoBurnMul(){const r=resoCfg("F");return r?r.burnMul:1}
function resoOnBurn(e,dmg,srcU){
  const r=resoCfg("F");if(!r||!e||e.dead||!G)return;
  if(!(rnd()<r.fireChance))return;
  const PL=G.pools||(G.pools=[]);
  const base=Math.max(dmg||10,10);
  for(const dc of [-1,0,1]){
    const c=e.col+dc;
    if(c<0||c>=LANES)continue;
    let cnt=0,firstIdx=-1;
    for(let i=0;i<PL.length;i++)if(PL[i].kind==="incendio"){if(firstIdx<0)firstIdx=i;cnt++}
    if(cnt>=r.fireMax&&firstIdx>=0)PL.splice(firstIdx,1);
    const p={col:c,y:e.y,r:REACT_CFG2.magmaRad,dps:base*r.fireDps,t:r.fireDur,max:r.fireDur,u:srcU,owner:null,kind:"incendio",slowF:0,pop:1};
    PL.push(p);
    if(G.decals.length<40)G.decals.push({x:c,y:e.y+0.1,t:r.fireDur,el:"fire",r:0.32});
  }
}

// G — Inverno Profundo: lentidão ×2 (teto 80%); 3ª lentidão em 4s congela 1s (chefe 0,4s), depois imunidade 5s
function resoSlowF(val){
  const r=resoCfg("G");
  return r?Math.min(r.slowCap,val*r.slowMul):val;
}
function resoOnSlow(e){
  const r=resoCfg("G");if(!r||!e||e.dead)return;
  if(e.iceImT>0)return;
  if(!(e.iceWinT>0)){e.iceCnt=1;e.iceWinT=r.win;return}
  e.iceCnt=(e.iceCnt||0)+1;
  if(e.iceCnt>=r.hitsNeed){
    e.iceCnt=0;e.iceWinT=0;
    const fDur=(e.boss?r.freezeBoss:r.freezeDur)*durMult();
    e.stunT=Math.max(e.stunT||0,fDur);
    e.iceImT=e.stunT+r.immune;
    G.arcs.push({ring:1,x:e.x,y:e.y,r:0.85,t:0.28,h:198});
    puff(e.x,e.y,10,r.c,1.5,0.45,0.05);
    G.floats.push({x:e.x,y:e.y-0.5,t:0.85,txt:"CONGELADO!",col:r.c});
    if(typeof fxSpawn==="function")fxSpawn(r.fx,e.x,e.y-0.2,{t:0.5,s0:0.4,s1:1.2,size:1.5});
    sfx("re_prisao");
  }
}

// L — Aurora: curas e bênçãos ×2, teto de cura ×1,5; inimigo com lumen recebe +15% de dano
function resoHealMul(){const r=resoCfg("L");return r?r.healMul:1}
function resoHealCapMul(){const r=resoCfg("L");return r?r.capMul:1}
function resoBuffMul(){const r=resoCfg("L");return r?r.buffMul:1}
function resoLumenAmp(){const r=resoCfg("L");return r?(1+r.lumenAmp):1}

// N — Floresta Viva: veneno até 10; inimigo envenenado que morre passa metade do veneno aos vizinhos
function resoMaxPois(){const r=resoCfg("N");return r?r.maxPois:5}
function resoOnDeath(e){
  const r=resoCfg("N");if(!r||!e||!(e.poisT>0)||!(e.poisS>0))return;
  const pass=Math.max(1,Math.floor(e.poisS*r.spreadFrac));
  const maxP=r.maxPois||10,dm=durMult();
  let any=false;
  for(const o of G.enemies){
    if(o===e||o.dead||dhyp(o.x-e.x,o.y-e.y)>r.spreadRad)continue;
    o.poisS=Math.min(maxP,(o.poisS||0)+pass);
    o.poisD=Math.max(o.poisD||0,e.poisD||0);
    o.poisT=Math.max(o.poisT||0,4*dm);
    any=true;
  }
  if(any)puff(e.x,e.y,10,r.c,1.5,0.5,0.055);
}

// R — Supercarga: cadeias ×2 alvos; chance de paralisia ×1,5
function resoChainMul(){const r=resoCfg("R");return r?r.chainMul:1}
function resoStunChanceMul(){const r=resoCfg("R");return r?r.stunChanceMul:1}

// S — Noite Eterna: Fragilizar ×2; execução 50% (não vale contra chefe)
function resoWeakMul(){const r=resoCfg("S");return r?r.weakMul:1}
function resoExecTh(isBoss){const r=resoCfg("S");return (!isBoss&&r)?r.execTh:0.35}

// T — Montanha Viva: Fratura −40%; barreiras de pedra ×2 vida
function resoFractArm(){const r=resoCfg("T");return r?r.fractArm:STATUS_CFG.fractArm}
function resoBarrierMul(kind){const r=resoCfg("T");return (r&&(!kind||kind==="pedra"))?r.barrierMul:1}

// W — Vendaval: chance de Levitar ×2 (teto 60%); quem levita é empurrado 0,5 fileira (chefe não)
function resoLiftChance(base){const r=resoCfg("W");return r?Math.min(r.liftChanceCap,base*r.liftChanceMul):base}
function resoLiftPush(){const r=resoCfg("W");return r?r.liftPush:0}

function stepResoTimers(e,dt){
  if(e.iceImT>0)e.iceImT-=dt;
  if(e.iceWinT>0){e.iceWinT-=dt;if(e.iceWinT<=0)e.iceCnt=0}
}

// Selo do HUD no começo da partida (img/fx/ico_ressonancia.png com fallback em texto)
function showResoBanner(){
  const r=resoCfg();if(!r||typeof document==="undefined")return;
  if(typeof fxSpawn==="function")fxSpawn(r.fx,2,EROWS+1,{t:0.85,s0:0.45,s1:1.65,size:2.4});
  const t=$("toast");
  if(t){
    t.textContent="";
    const img=document.createElement("img");
    img.src="img/fx/ico_ressonancia.png";
    img.alt="";
    img.style.cssText="width:20px;height:20px;vertical-align:middle;margin-right:6px;";
    img.onerror=()=>{img.remove();warnOnce("ico_ressonancia","[forja] ícone ausente (fallback texto): img/fx/ico_ressonancia.png")};
    t.append(img,document.createTextNode("Ressonância: "+r.n));
    t.classList.add("on");
    clearTimeout(toastT);
    toastT=setTimeout(()=>t.classList.remove("on"),3200);
  }
}
