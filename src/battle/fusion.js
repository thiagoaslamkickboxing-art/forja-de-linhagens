/* ================= fusão ================= */
function fusionOf(a,b){
  if(a.minion||b.minion)return{err:"Lacaio fixo",errKind:"minion",why:"Lacaios não podem ser fundidos."};
  const A=C[a.cls],B=C[b.cls];
  if(A.tier!==B.tier)return{err:"Níveis diferentes",errKind:"tier",why:"Nível "+A.tier+" só funde com Nível "+A.tier+"."};
  if(A.tier>=5)return{err:"Forma Divina",errKind:"max",why:"Deuses já estão no nível máximo."};
  const key=[A.s,B.s].sort().join("");
  const ra=a.rar||"C",rb=b.rar||"C";
  const isTut=!!(G&&G.ph&&G.ph.mode==="tutorial")||!!(G&&G.testGod); // tutorial e teste de Deus não contam como progresso
  if(A.tier===4){
    if(!isTut&&!areGodsUnlocked())return{err:"Panteão bloqueado",errKind:"realm",why:"Deuses liberam no Reino 6."};
    const maxG=Math.max(1,BAL.maxGods||1);
    if(G&&G.units.filter(u=>!u.minion&&C[u.cls]&&C[u.cls].tier===5).length>=maxG)return{err:"Panteão cheio",errKind:"pantheon",why:"No máximo "+maxG+(maxG===1?" Deus":" Deuses")+" em campo por vez."};
    if((ra!=="L"&&ra!=="S")||(rb!=="L"&&rb!=="S"))return{err:"Requer Lendário+",errKind:"rar",why:"Use dois Nível 4 Lendários ou Supremos."};
    if(!RES[5][key])return{err:"Escolas incompatíveis",errKind:"school",why:"Essas escolas não formam um Deus."};
    return{id:RES[5][key],ra,rb,sum:10,probs:[0,0,0,0,0],divine:true,same:ra===rb,pityReady:false};
  }
  const nt=A.tier+1;
  const fam=fusionFamily(a,b);
  const pair=RES[nt]&&RES[nt][key];
  const resId=pair?(typeof pair==="string"?pair:(pair[fam]||pair.di||pair.fr)):null;
  if(!resId)return{err:"Escolas incompatíveis",errKind:"school",why:"Essas escolas não formam fusão."};
  if(plvl()<FUSE_LV[nt]&&!(G&&G.ph&&G.ph.allowFuse&&nt<=G.ph.allowFuse)){
    return{err:"Fusão bloqueada",errKind:"level",needTier:nt,needLv:FUSE_LV[nt],why:"Fusão de Nível "+nt+" libera no nível "+FUSE_LV[nt]+" da conta. Suba de nível jogando."};
  }
  const sum=(RAR_V[ra]||1)+(RAR_V[rb]||1);
  const probs=fusionProbs(ra,rb);
  return{id:resId,fam,ra,rb,sum,probs,same:ra===rb,pityReady:(P.pityL||0)>=FUSION_PITY_MAX};
}
function fuse(a,b){
  const r=fusionOf(a,b);
  if(r.err){sfx("no");toast(r.err,r.why);return}
  const sA=C[a.cls]?C[a.cls].s:"L",sB=C[b.cls]?C[b.cls].s:"L",ax0=a.x,ay0=a.y;const abA=ABIL[a.cls],abB=ABIL[b.cls];
  const catLv=((abA&&abA.catLv)||0)+((abB&&abB.catLv)||0)+frCatOf(a,b,"catLv"); // + Forjador Rúnico (FROLE)
  // Papéis das fusões (src/battle/abilities-c.js); brotos do Arquidruida não dão progresso de conta
  const frCat={vapor:frCatOf(a,b,"catVapor"),barrier:frCatOf(a,b,"catBarrier"),rarUp:frCatOf(a,b,"catRarUp"),god:frCatOf(a,b,"catGod")};
  // Brotos do Arquidruida (08/12/2026): o broto em si (um Druida criado de graça) não conta, mas o resultado de fundi-lo
  // conta como qualquer fusão (Grimório, Deus, missões, garantia de Lendário). Antes a marca de broto passava para a linha toda.
  const spr=false;
  const catRar=((abA&&abA.catRar)||0)+((abB&&abB.catRar)||0);
  const catGold=((abA&&abA.catGold)||0)+((abB&&abB.catGold)||0);
  // Fase B: Aprendiz do Vento (+vel. de ataque, herdada e acumulada até 30%) e Aprendiz Geomante (escudo inicial)
  const catSpd=((abA&&abA.catSpd)||0)+((abB&&abB.catSpd)||0),catShield=((abA&&abA.catShield)||0)+((abB&&abB.catShield)||0);
  const spdInh=Math.max(a.spdBonus||0,b.spdBonus||0);
  const hadPiro=a.cls==="piro"||b.cls==="piro",hadCrio=a.cls==="crio"||b.cls==="crio",hadTemp=a.cls==="tempestade"||b.cls==="tempestade";
  const hadRel=a.cls==="relicario"||b.cls==="relicario",hadEsp=a.cls==="esporeira"||b.cls==="esporeira",hadCon=a.cls==="contrabandista"||b.cls==="contrabandista";
  const prevDmg=Math.max(st(a).dmg,st(b).dmg);
  let rar;
  if(r.divine){
    rar="D";
  }else{
    rar=rollFusionRar(r.ra,r.rb,catRar);
    if(frCat.rarUp&&C[r.id].tier===4){const o=["C","R","E","L"],i=o.indexOf(rar);if(i>=0&&i<3)rar=o[i+1]} // Arquimago: +1 raridade (até Lendário)
    if(spr){} // broto: sem pity (progresso de conta)
    else if((P.pityL||0)>=FUSION_PITY_MAX){
      if(RAR_V[rar]<RAR_V.L)rar="L";
      P.pityL=0;
    }else if(rar==="L"||rar==="S"){
      P.pityL=0;
    }else{
      P.pityL=(P.pityL||0)+1;
    }
  }
  // Remove lacaios/armadilhas órfãos dos pais consumidos
  for(const u of G.units)if(u.minion&&(u.owner===a||u.owner===b))vanishMinion(u);
  G.units=G.units.filter(u=>u!==a&&!(u.minion&&(u.owner===a||u.owner===b)));
  G.traps=G.traps.filter(t=>t.owner!==a&&t.owner!==b);
  const newAb=ABIL[r.id];
  b.cls=r.id;b.rar=rar;b.lvf=(((a.lvf||1)+(b.lvf||1))/2)*dpow(1.12,catLv);b.pw=RAR[b.rar].m*b.lvf;b.pop=1;b.cd=0.2;b.down=false;b.rebirth=0;b.revivedWave=0;b.atkN=0;b.trapT=newAb&&newAb.trapCd?newAb.trapCd:0;b.echoT=newAb&&newAb.echoCd?newAb.echoCd:0;b.mhp=heroMaxHp(b);b.hp=b.mhp;b.healBudget=b.mhp*HEAL_CAP_PER_SEC*(typeof resoHealCapMul==="function"?resoHealCapMul():1);const c=C[r.id],nm=unitName(c,rar);
  b.tauntT=0;b.invisT=0;b.bt=b.dv=b.sd=b.sk=undefined;
  b.sprout=spr?1:0;b.frT=b.frR=b.frD=undefined;b.comboE=null;b.comboN=0;
  if(catSpd||spdInh)b.spdBonus=Math.min(0.30,spdInh+catSpd);
  if(catShield){b.shield=b.mhp*catShield;G.floats.push({x:b.x,y:b.y-0.6,t:1.1,txt:"ESCUDO DE PEDRA!",col:"#e0b27a"})}else if(b.shield)b.shield=0;
  if(catSpd)G.floats.push({x:b.x,y:b.y-0.95,t:1.1,txt:"VENTO +"+Math.round(catSpd*100)+"% VEL.!",col:"#bff6ea"});
  if(catGold>0){G.gold+=catGold;G.floats.push({x:b.x,y:b.y-0.3,t:1,txt:"+"+catGold+" essência",col:"#a89cff"})}
  if(catLv>0)G.floats.push({x:b.x,y:b.y-0.8,t:1.1,txt:"CATALISADOR +"+catLv+" NV!",col:"#d79bff"});
  else if(catRar>0)G.floats.push({x:b.x,y:b.y-0.8,t:1.1,txt:"CATALISADOR +"+catRar+"% RAR!",col:"#d79bff"});
  if(hadPiro&&G.enemies.length)for(const e of[...G.enemies])if(!e.dead&&e.col===b.col)status(e,{burn:2},prevDmg,"F",b);
  if(hadCrio&&G.enemies.length)for(const e of[...G.enemies])if(!e.dead&&e.col===b.col)status(e,{slow:2},prevDmg,"G",b);
  if(hadEsp&&G.enemies.length)for(const e of[...G.enemies])if(!e.dead&&e.col===b.col)status(e,{poison:ABIL.esporeira.poisStacks||2},prevDmg,"N",b);
  if(hadCon&&G.enemies.length)for(const e of[...G.enemies])if(!e.dead&&e.col===b.col){e.stunT=Math.max(e.stunT,(ABIL.contrabandista.stunDur||0.6)*(e.boss?0.4:1)*durMult());tryReact(e,"stun",prevDmg,"R",b)}
  if(hadRel)for(const o of G.units)if(o!==b&&!o.down&&!o.minion&&Math.abs(o.col-b.col)+Math.abs(o.r-b.r)===1)healHero(o,o.mhp*(ABIL.relicario.healPct||0.2));
  fuseCatC(b,frCat,!!r.divine); // Mago do Vapor, Forjador de Obsidiana, Senhor do Eclipse
  sproutOnFuse(b); // Arquidruida: 1 broto ao surgir (battle/abilities-c.js)
  if(hadTemp&&G.enemies.length){const ed=prevDmg*1.5*0.5;for(const e of[...G.enemies]){G.arcs.push({x1:b.x,y1:b.y,x2:e.x,y2:e.y,t:0.22});hurt(e,ed,b)}sfx("bolt")}
  const isTut=!!(G&&G.ph&&G.ph.mode==="tutorial")||!!(G&&G.testGod); // tutorial e teste de Deus não contam como progresso
  if(!isTut&&!spr){
    track("fuses");if(c.tier===2)track("t2");if(c.tier>=3)G.madeT3=true;if(c.tier===3)track("t3");if(c.tier===4)track("t4");
    if(rar==="R")track("rareFuse");else if(rar==="E")track("epicFuse");else if(rar==="L"||rar==="S")track("legFuse");
  }
  if(G.tip===1)G.tip=2;
  const newLin=!isTut&&!spr&&!P.found[r.id],newVer=!isTut&&!spr&&!(P.foundR[r.id]&&P.foundR[r.id][rar]);
  if(!isTut&&!spr){
    P.found[r.id]=1;
    (P.foundR[r.id]||(P.foundR[r.id]={}))[rar]=1;
    if(!r.divine)updateBestRar(r.id,rar);
    persist();
  }
  if(r.divine){
    puff(b.x,b.y,34,"#fff6c4",3.1,0.95,0.085);
    puff(b.x,b.y,20,SCH[c.s].c,2.5,0.85,0.07);
    if(!fxDivineFusion(sA,ax0,ay0,sB,b.x,b.y))G.arcs.push({beam:1,x:b.x,y:b.y,t:1.1,max:1.1});
    G.arcs.push({glow:1,x:b.x,y:b.y,r:2.4,t:1.2,max:1.2,h:c.h});
    G.arcs.push({ring:1,x:b.x,y:b.y,r:2.6,t:0.65,h:46});
    G.shake=Math.max(G.shake,0.35);
    if(isTut||shouldPlayGodVid(newLin)){
      playGodVideo(c,{isFirst:isTut||newLin,isReplay:false,unit:b});
    }else if(newLin){
      sfx("divine");
      G.banner={txt:"NOVO DEUS DESPERTOU!",t:2.4,max:2.4,col:"#fff4b8"};
      showGodReveal(c);
    }else{
      sfx("divine");
      G.godFx={x:b.x,y:b.y,t:1.5,max:1.5,col:SCH[c.s].c,n:c.n};
      G.banner={txt:"✦ "+c.n.toUpperCase()+" ✦",t:1.5,max:1.5,col:"#fff4b8"};
      toast("DESPERTAR DIVINO!",c.n);
    }
  }else if(newVer){G.floats.push({x:b.x,y:b.y-0.55,t:1.45,txt:"NOVA VERSÃO!",col:rar==="S"?"#ffffff":rar==="L"?"#fff2b0":rar==="E"?"#efd4ff":"#ffe9a3"})}
  if(!r.divine&&isTut){sel=b;selAutoHide=TIP_AUTOHIDE} // fora do tutorial, a ficha do herói não abre sozinha depois da fusão (toque no herói para ver)
  if(isTut&&window.TUT&&window.TUT.isActive())window.TUT.onAction("fuse",{tier:c.tier,divine:!!r.divine,id:r.id});
  if(window.GPUFX&&window.GPUFX.on)window.GPUFX.fuse(b.x,b.y,rar,c.tier,!!r.divine); // só visual (beta, ?pixi=1)
  if(!r.divine&&rar==="S"){
    sfx("rarity_s");
    G.supDim=0.30;
    puff(b.x,b.y,26,"#fff6c4",2.8,0.85,0.08);
    puff(b.x,b.y,14,"#ffb83d",2.2,0.75,0.065);
    G.arcs.push({beam:1,x:b.x,y:b.y,t:0.75,max:0.75});
    G.arcs.push({glow:1,x:b.x,y:b.y,r:1.95,t:0.95,max:0.95,h:46});
    G.arcs.push({ring:1,x:b.x,y:b.y,r:2.0,t:0.48,h:45});
    G.shake=Math.max(G.shake,0.22);
    G.banner={txt:"FUSÃO SUPREMA!",t:2.1,max:2.1,col:"#fff4b8"};
    toast(newVer?"FUSÃO SUPREMA! · NOVA VERSÃO!":"FUSÃO SUPREMA!",nm);
  }else if(rar==="L"){
    sfx("rarity_l");
    puff(b.x,b.y,30,"#ffb83d",2.5,0.75,0.075);
    puff(b.x,b.y,16,"#fff2b0",1.9,0.65,0.055);
    G.arcs.push({glow:1,x:b.x,y:b.y,r:1.6,t:0.85,max:0.85,h:44});
    G.arcs.push({ring:1,x:b.x,y:b.y,r:1.45,t:0.38,h:42});
    G.shake=Math.max(G.shake,0.2);
    G.banner={txt:"Fusão Lendária!",t:1.8,max:1.8,col:"#ffb83d"};
    toast(newVer?"Fusão Lendária! · NOVA VERSÃO!":"Fusão Lendária!",nm);
  }else if(rar==="E"){
    sfx("rarity_e");
    puff(b.x,b.y,22,"#c07bff",2.2,0.65,0.065);
    puff(b.x,b.y,10,"#efd4ff",1.6,0.55,0.048);
    G.arcs.push({glow:1,x:b.x,y:b.y,r:1.25,t:0.65,max:0.65,h:280});
    G.arcs.push({ring:1,x:b.x,y:b.y,r:1.15,t:0.35,h:280});
    G.shake=Math.max(G.shake,0.1);
    G.banner={txt:"Fusão Épica!",t:1.5,max:1.5,col:"#d79bff"};
    toast(newVer?"Fusão Épica! · NOVA VERSÃO!":"Fusão Épica!",nm);
  }else if(!r.divine){
    sfx(c.tier>=4?"merge_t4":c.tier===3?"merge_t3":"merge_t2");
    puff(b.x,b.y,16,RAR[rar].c,1.9,0.55,0.06);
    G.arcs.push({ring:1,x:b.x,y:b.y,r:0.9,t:0.3,h:c.h2});
    if(newVer){
      sfx("discover");
      G.banner={txt:newLin?"Nova linhagem!":"NOVA VERSÃO!",t:1.35,max:1.35,col:"#ffe9a3"};
      toast("NOVA VERSÃO!",nm+" ("+RAR[rar].n+")");
    }
  }
  recalc();
  if(newAb&&(newAb.trigs.includes("AO_INVOCAR")||newAb.trap||newAb.minion))triggerSummonAbil(b);
  if(isTut)sel=b;else if(sel===a||sel===b)sel=null; // ficha não abre sozinha depois da fusão (fora do tutorial)
  ui();
}
function swap(a,b){if(a.minion||b.minion)return;const ac=a.col,ar=a.r;place(a,b.col,b.r);place(b,ac,ar);recalc();if(G.tip===1)G.tip=2;sfx("summon");ui()}
function summon(){
  if(!G||G.over)return;
  if(G.noSummon){sfx("no");toast("Invocação bloqueada","Neste quebra-cabeça, só mova, troque e funda.");return}
  const c=cost();
  if(G.gold<c){sfx("no");toast("Essência insuficiente","Vença ondas para ganhar mais.");return}
  const isTut=!!(G.ph&&G.ph.mode==="tutorial");
  let f=freeCells(),cell=null;
  if(f.length){
    if(isTut&&window.TUT&&window.TUT.currentStep()===2&&!unitAt(2,2))cell=[2,2];
    else cell=f[Math.floor(rnd()*f.length)];
  }else{
    // Lacaios NUNCA impedem invocação: remove 1 lacaio e cede sua casa
    const mn=G.units.find(u=>u.minion&&!(G.blocked&&G.blocked.has(u.col)));
    if(mn){
      cell=[mn.col,mn.r];
      vanishMinion(mn);
      G.units=G.units.filter(u=>u!==mn);
      if(sel===mn)sel=null;
    }
  }
  if(!cell){sfx("no");toast("Formação cheia","Funda heróis do mesmo nível ou venda um.");return}
  const dk=G.deck&&G.deck.length?G.deck:P.deck;
  const cls=(isTut&&window.TUT)?window.TUT.nextSummonId():dk[Math.floor(rnd()*dk.length)];
  const[x,y]=cell;
  G.gold-=c;G.summons++;if(!isTut)track("summons");
  const u=addUnit(cls,x,y);
  triggerSummonAbil(u);
  if(G.tip===0)G.tip=1;sfx("summon");puff(u.x,u.y,10,"#ffe9a3",1.5,0.5,0.05);ui();
  if(isTut&&window.TUT&&window.TUT.isActive())window.TUT.onAction("summon",{u});
}
const refund=u=>Math.round(12*dpow(2,C[u.cls].tier-1));

