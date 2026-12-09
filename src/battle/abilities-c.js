/* ================= Papéis das fusões (FROLE, src/data/fusion-roles.js) =================
   Ganchos: stepC (início do passo), stepUnitC (por herói), hitMulC/postHitC (impact), killC (hurt),
   hitHeroC (hitHero, quando um inimigo bate), rebirthC (hitHero), targetC (alvo), waveStartC (startWave)
   e fuseCatC (fuse). Lógica repetível: só rnd()/dpow/dhyp; puff/mote/floats são visuais. */
const FR=u=>(u&&!u.minion&&!u.down)?FROLE[u.cls]||null:null;
function frAlive(id){if(!G)return null;for(const u of G.units)if(!u.minion&&!u.down&&u.cls===id)return u;return null}
const frNb=u=>G.units.filter(o=>o!==u&&!o.down&&Math.abs(o.col-u.col)+Math.abs(o.r-u.r)===1);
const frDanger=e=>!!(e&&!e.dead&&(e.boss||e.k==="h"||e.k==="b"));
const frBig=e=>!!(e&&(e.boss||e.k==="b"));

// Uma vez por passo, antes de os inimigos andarem: zona lenta (Nevasca), bônus de reação (Avatar) e timers novos dos inimigos
function stepC(dt){
  const z=G.zSlow||(G.zSlow=[0,0,0,0,0]);for(let c=0;c<z.length;c++)z[c]=0;
  let amp=0;
  for(const u of G.units){
    const f=FR(u);if(!f)continue;
    if(f.zoneSlow)for(let c=u.col-1;c<=u.col+1;c++)if(c>=0&&c<LANES)z[c]=Math.max(z[c],f.zoneSlow);
    if(f.reactAmp)amp=Math.max(amp,f.reactAmp);
  }
  G.frReactAmp=amp;
  for(const e of G.enemies){if(e.inqT>0)e.inqT-=dt;if(e.noHealT>0)e.noHealT-=dt;if(e.sandT>0)e.sandT-=dt}
}
const zoneSlowC=e=>(G&&G.zSlow&&G.zSlow[e.col])||0;
// Chance de errar (cegueira da reação Tempestade de Areia ou tempestade/cegueira das fusões)
const sandMissC=e=>e.sandT>0?(e.sandP||0):0;

// Por herói, todo passo (depois das habilidades da Fase B)
function stepUnitC(u,dt){
  if(u.minion||u.down)return;
  const f=FROLE[u.cls];if(!f)return;
  if(f.auraRegen){u.frR=(u.frR==null?1:u.frR)-dt;if(u.frR<=0){u.frR=1;for(const o of frNb(u))if(o.hp<o.mhp&&healHero(o,o.mhp*f.auraRegen)>0)mote(o.x,o.y-0.1,0,-0.6,0.5,"#7bffb0",0.04)}}
  if(!G.inWave||!G.enemies.length)return;
  if(f.cd){u.frT=(u.frT==null?f.cd:u.frT)-dt;if(u.frT<=0){u.frT=f.cd;frTimed(u,f)}}
  if(f.revive&&!G.celRev){
    const d=G.units.find(o=>!o.minion&&o.down&&!o.revivedWave);
    if(d){G.celRev=1;d.down=false;d.revivedWave=1;d.hp=d.mhp*f.revive;d.hpT=2;
      G.arcs.push({glow:1,x:d.x,y:d.y,r:1.2,t:0.65,max:0.65,h:48});puff(d.x,d.y,16,"#ffe27a",1.8,0.6,0.06);
      G.floats.push({x:d.x,y:d.y-0.4,t:1.1,txt:"REVIVEU!",col:"#ffe27a"});sfx("heal");recalc()}
  }
  if(f.drain){u.frD=(u.frD==null?1:u.frD)-dt;if(u.frD<=0){u.frD=1;let tot=0;
    for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=f.drainRad){const a=Math.min(e.max,hpBase(G.wave)*3)*f.drain;tot+=Math.min(a,e.hp);hurt(e,a,u);mote(e.x,e.y-0.2,(u.x-e.x)*0.6,(u.y-e.y)*0.6,0.5,"#b98cff",0.04)}
    if(tot>0)for(const o of frNb(u))if(o.hp<o.mhp)healHero(o,tot*f.drainHeal)}}
}
function frTimed(u,f){
  const dm=durMult(),d=st(u).dmg;
  if(f.rowHeal){for(const o of G.units)if(!o.down&&o.r===u.r&&o.hp<o.mhp&&healHero(o,o.mhp*f.rowHeal)>0)mote(o.x,o.y-0.1,0,-0.6,0.5,"#ffe27a",0.045);G.arcs.push({ring:1,x:u.x,y:u.y,r:1.1,t:0.3,h:48})}
  if(f.colHeal){for(const o of G.units)if(!o.down&&o.col===u.col&&o.hp<o.mhp&&healHero(o,o.mhp*f.colHeal)>0)mote(o.x,o.y-0.1,0,-0.6,0.5,"#bff6ea",0.045)}
  if(f.shieldLow){let lo=null;for(const o of G.units)if(!o.down&&!o.minion&&(!lo||o.hp/o.mhp<lo.hp/lo.mhp))lo=o;if(lo&&shieldHero(lo,lo.mhp*f.shieldLow)>0){G.arcs.push({ring:1,x:lo.x,y:lo.y,r:0.6,t:0.3,h:195});G.floats.push({x:lo.x,y:lo.y-0.45,t:0.8,txt:"ESCUDO!",col:"#a8e4ff"})}}
  if(f.nbShield){let any=0;for(const o of frNb(u))if(!o.minion&&shieldHero(o,o.mhp*f.nbShield)>0){any=1;mote(o.x,o.y-0.1,0,-0.5,0.45,"#e0f0ff",0.04)}if(any)G.arcs.push({ring:1,x:u.x,y:u.y,r:1.1,t:0.3,h:200})}
  if(f.frontFreeze){let ly=-9;for(const e of G.enemies)if(!e.dead&&e.y>ly)ly=e.y;
    for(const e of G.enemies)if(!e.dead&&e.y>=ly-0.9){e.stunT=Math.max(e.stunT,f.frontFreeze*(e.boss?0.4:1)*dm);e.slowT=Math.max(e.slowT,1.2*dm);e.slowF=Math.max(e.slowF,0.3);puff(e.x,e.y,6,"#e6f7ff",1.2,0.4,0.05)}
    G.floats.push({x:u.x,y:u.y-0.5,t:0.9,txt:"GELO ETERNO!",col:"#cfefff"});sfx("ice")}
  if(f.pull){let n=0;for(const e of G.enemies)if(!e.dead&&!e.boss&&Math.abs(e.col-u.col)===1){e.col=u.col;e.x=u.col;n++;puff(e.x,e.y,5,"#bff6ea",1.2,0.4,0.05)}
    if(n){G.arcs.push({beam:1,x:u.col,y:EROWS,t:0.3,max:0.3});sfx("fx_knock")}}
  if(f.sand){for(const e of G.enemies)if(!e.dead&&Math.abs(e.col-u.col)<=1){e.sandT=Math.max(e.sandT||0,f.sand*dm);e.sandP=Math.max(e.sandT>0?(e.sandP||0):0,f.sandMiss);e.slowT=Math.max(e.slowT,f.sand*dm);e.slowF=Math.max(e.slowF,f.sandSlow)}
    puff(u.col,EROWS-2,16,"#e6c98f",2.0,0.6,0.06);G.floats.push({x:u.x,y:u.y-0.5,t:0.9,txt:"TEMPESTADE DE AREIA!",col:"#e6c98f"})}
  if(f.blindCol){let n=0;for(const e of G.enemies)if(!e.dead&&e.col===u.col){e.sandT=Math.max(e.sandT||0,f.blindCol*dm);e.sandP=Math.max(e.sandP||0,f.blindMiss);n++}if(n)puff(u.col,EROWS-2,10,"#e6c98f",1.6,0.5,0.06)}
  if(f.boar){const bd=d*f.boar;G.arcs.push({beam:1,boar:1,x:u.col,y:EROWS,t:0.6,max:0.6}); // t só visual (G.arcs não entra na lógica)
    for(const e of[...G.enemies])if(!e.dead&&!e.fly&&e.col===u.col){e.stunT=Math.max(e.stunT,f.boarStun*(e.boss?0.4:1)*dm);tryReact(e,"stun",bd,"N",u);hurt(e,bd,u)}
    G.floats.push({x:u.x,y:u.y-0.5,t:0.9,txt:"Javali!",col:"#86d957"});sfx("fx_knock")}
  if(f.pool){const lead=leadInColB(u.col);addMagmaPool(u.col,lead?Math.max(0.3,lead.y):EROWS-0.8,d*REACT_CFG2.magmaDps,REACT_CFG2.magmaDur,u,null)}
}

// Multiplicador do golpe (impact, antes do status)
function hitMulC(u,e){
  const f=FR(u);if(!f)return 1;let k=1;
  if(f.bossMul&&frBig(e))k*=f.bossMul;
  if(f.flyMul&&e.fly)k*=1+f.flyMul;
  if(f.hunt&&frDanger(e))k*=1+f.hunt;
  return k;
}
// Depois do golpe (impact)
function postHitC(s,u,e,dmg,m,sch){
  if(!u||u.minion||s.isEcho)return;
  if(u.catVapor&&!e.dead)status(e,(u.atkN||0)%2?{burn:1}:{slow:1},dmg,sch,u); // Mago do Vapor: alterna queimadura e lentidão leves
  const f=FROLE[u.cls];if(!f)return;
  const dm=durMult();
  if(f.inqAmp&&!e.dead)e.inqT=f.inqDur*dm;
  if(f.bossStun&&frBig(e)&&!e.dead&&e.stunCd<=0){e.stunT=Math.max(e.stunT,f.bossStun);e.stunCd=1.2}
  if(f.lifesteal)healHero(u,dmg*f.lifesteal);
  if(f.fractHit&&!e.dead)applyFract(e,dmg,sch,u);
  if(f.antiHeal&&!e.dead)e.noHealT=f.antiHeal*dm;
  if(f.bridge&&!e.dead){applySchoolMark(e,"L",dmg,u);applySchoolMark(e,"S",dmg,u)}
  if(f.tri&&!e.dead){const k=(u.atkN||0)%3;if(k===0)status(e,{burn:1},dmg,"F",u);else if(k===1)status(e,{slow:1},dmg,"G",u);else tryReact(e,"stun",dmg,"R",u)}
  if(f.pierceBehind){let o=null;for(const x of G.enemies)if(!x.dead&&x!==e&&x.col===e.col&&x.y<e.y&&e.y-x.y<=1.2&&(!o||x.y>o.y))o=x;
    if(o){const pd=dmg*f.pierceBehind;G.arcs.push({slash:1,x:o.x,y:o.y,t:0.14,h:195});status(o,{slow:1,stun:1},pd,sch,u);hurt(o,pd,u)}}
  if(f.split){const tg=G.enemies.filter(o=>!o.dead&&o!==e&&dhyp(o.x-e.x,o.y-e.y)<=1.8).sort((a,b)=>dhyp(a.x-e.x,a.y-e.y)-dhyp(b.x-e.x,b.y-e.y)).slice(0,f.split);
    for(const o of tg){G.arcs.push({x1:e.x,y1:e.y,x2:o.x,y2:o.y,t:0.14});hurt(o,dmg*f.splitPct,u)}}
  if(f.combo){
    if(u.comboE===e)u.comboN=(u.comboN||0)+1;else{u.comboE=e;u.comboN=1}
    if(u.comboN>=f.combo){u.comboN=0;const rad=1.2;G.arcs.push({ring:1,x:e.x,y:e.y,r:rad,t:0.26,h:52});G.floats.push({x:e.x,y:e.y-0.5,t:0.8,txt:"TROVÃO!",col:"#ffe55c"});sfx("bolt");
      for(const o of[...G.enemies])if(!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=rad){o.stunT=Math.max(o.stunT,f.comboStun*(o.boss?0.4:1)*dm);tryReact(o,"stun",dmg,"R",u);hurt(o,dmg,u)}}
  }
  if(f.liftEvery&&!e.dead&&(u.atkN||0)%f.liftEvery===0){if(applyLift(e,1,dmg,sch,u,true))e.sirBurn=1}
  if(f.airFreeze&&!e.dead&&e.liftT>0&&e.stunCd<=0){e.stunT=Math.max(e.stunT,f.airFreeze*(e.boss?0.4:1)*dm);e.stunCd=e.stunT+1.2;puff(e.x,e.y,6,"#cfefff",1.2,0.4,0.05)}
}
// Inimigo morreu (hurt): carga e ouro por abate; queimada que alastra
function killC(e,srcU){
  const f=srcU&&!srcU.minion?FROLE[srcU.cls]:null;
  if(f){
    if(f.killMana)G.mana=Math.min(100,G.mana+f.killMana);
    if(f.killGold){G.gold+=f.killGold;G.floats.push({x:e.x,y:e.y-0.3,t:0.8,txt:"+"+f.killGold,col:"#a89cff"})}
  }
  if(e.burnT>0&&e.poisT>0){const ci=frAlive("cinzas");if(ci){const rad=FROLE.cinzas.ashSpread,dm=durMult();
    for(const o of G.enemies)if(o!==e&&!o.dead&&dhyp(o.x-e.x,o.y-e.y)<=rad){o.burnT=Math.max(o.burnT,3*dm);o.burnD=Math.max(o.burnD,e.burnD);o.burnG=Math.max(o.burnG||0,1);o.poisS=Math.min(5,Math.max(o.poisS,e.poisS||1));o.poisD=Math.max(o.poisD,e.poisD);o.poisT=Math.max(o.poisT,4*dm)}
    puff(e.x,e.y,10,"#ff9a5c",1.4,0.5,0.06)}}
}
// Herói levou golpe de um inimigo (hitHero), já descontados escudo/esquiva: espinhos e corpo de lava
function hitHeroC(u,amt,src){
  if(!src||src.dead||u.minion||amt<=0)return;
  const f=FROLE[u.cls];let back=f&&f.thorns?f.thorns:0;
  if(!back)for(const o of frNb(u))if(!o.minion&&FROLE[o.cls]&&FROLE[o.cls].thornsNb){back=Math.max(back,FROLE[o.cls].thornsNb)}
  if(back){status(src,{poison:1},amt*back,"N",u);hurt(src,amt*back,u)}
  if(f&&f.burnBack&&!src.dead)status(src,{burn:2},st(u).dmg,"F",u);
}
// Fênix: renasce sozinha 1 vez por onda (fora do limite global de reviver). true = renasceu.
function rebirthC(u){
  const f=FROLE[u.cls];if(!f||!f.selfRebirth||u.rebirth)return false;
  const d=st(u).dmg*f.rebirthBlast,rad=1.6;
  u.rebirth=1;u.revivedWave=1;u.hp=u.mhp*f.selfRebirth;u.hpT=2;
  G.arcs.push({glow:1,x:u.x,y:u.y,r:1.4,t:0.7,max:0.7,h:34});G.arcs.push({ring:1,x:u.x,y:u.y,r:rad,t:0.35,h:28});
  for(const e of[...G.enemies])if(!e.dead&&dhyp(e.x-u.x,e.y-u.y)<=rad){status(e,{burn:2},d,"F",u);hurt(e,d,u)}
  G.floats.push({x:u.x,y:u.y-0.45,t:1.1,txt:"RENASCEU!",col:"#ffcf66"});sfx("fire");
  return true;
}
// Alvo: o Assassino Fantasma prefere o inimigo mais perigoso em qualquer coluna
function targetC(u){
  const f=!u.minion&&FROLE[u.cls];
  if(f&&f.hunt){let best=null,bs=0;for(const e of G.enemies){if(e.dead||e.y<=-0.3)continue;const s=e.boss?3:e.k==="h"?2.5:e.k==="b"?2:0;if(s>bs||(s===bs&&s>0&&best&&e.y>best.y)){bs=s;best=e}}if(best)return best}
  return findTarget(u);
}
// Brotos do Arquidruida (07/12/2026): 1 broto só quando o Arquidruida surge (fusão), e não mais a cada onda
// (com 3 Arquidruidas eram 3 Druidas de graça por onda). Campo cheio: o broto fica pendente e nasce no início da próxima onda.
const SPROUT_R5=["C","R","E","L","S"];
function sproutPlace(q){
  const cells=freeCells();if(!cells.length)return false;
  cells.sort((a,b)=>(Math.abs(a[0]-q.col)+Math.abs(a[1]-q.r))-(Math.abs(b[0]-q.col)+Math.abs(b[1]-q.r)));
  const[col,r]=cells[0],s=addUnit("druida",col,r,q.rar,q.lvf);s.sprout=1;
  puff(s.x,s.y,12,"#86d957",1.5,0.45,0.055);G.floats.push({x:s.x,y:s.y-0.35,t:0.9,txt:"Broto!",col:"#86d957"});
  return true;
}
function sproutOnFuse(b){
  const f=FR(b);if(!f||!f.sprout)return;
  const q={rar:SPROUT_R5[Math.max(0,SPROUT_R5.indexOf(b.rar)-1)],lvf:b.lvf||1,col:b.col,r:b.r};
  if(!sproutPlace(q))(G.sproutQ||(G.sproutQ=[])).push(q);
}
// Início de onda (startWave): brotos pendentes
function waveStartC(){
  const Q=G.sproutQ;if(!Q||!Q.length)return;
  while(Q.length&&sproutPlace(Q[0]))Q.shift();
}
// Catalisadores na fusão. Valor do par: soma, mas o mesmo catalisador nos dois pais vale um.
function frCatOf(a,b,key){const fa=FROLE[a.cls],fb=FROLE[b.cls],va=(fa&&fa[key])||0,vb=(fb&&fb[key])||0;return a.cls===b.cls?va:va+vb}
// Depois de b virar o resultado (fuse). cat = valores lidos dos pais antes da troca.
function fuseCatC(b,cat,divine){
  b.catVapor=cat.vapor?1:0;
  if(cat.barrier&&!divine){const bb=addBarrier(b.col,b.mhp*cat.barrier,undefined,"obsidiana");if(bb){bb.burnD=st(b).dmg;G.floats.push({x:b.x,y:b.y-1.0,t:1.1,txt:"BARREIRA DE OBSIDIANA!",col:"#ff9a5c"})}}
  if(cat.god&&divine){b.shield=b.mhp*0.30;G.mana=100;G.floats.push({x:b.x,y:b.y-1.0,t:1.2,txt:"ECLIPSE: CARGA CHEIA!",col:"#e8a8ff"})}
}
