// Batalha tutorial: monta o campo de cada passo (src/services/tutorial.js chama o bridge).
// G.tutFreeze (só no modo tutorial) para o campo enquanto o jogador lê ou mira: inimigos e heróis não agem,
// os efeitos continuam (step.js → stepFx). Ver docs/PLANO_TUTORIAL.md, Etapa 2.
let tutEndChest=false; // "Abrir meu baú" na tela final (só na 1ª vez)
function startTutorial(){
  if(!window.TUT){goHome();return}
  $("tutSkip").classList.add("on");
  startPhase({mode:"tutorial"});
  document.body.classList.add("tutOn"); // esconde a pausa (o menu ficaria embaixo do destaque); goHome limpa a classe
  G.units=[];G.traps=[];G.enemies=[];G.gold=100;G.inWave=false;
  addUnit("druida",1,1,"C");
  addUnit("cleriga",3,1,"C");
  G.next={pat:"linha",hot:2,list:[{k:"g",col:1,t:0.5},{k:"g",col:2,t:1.1},{k:"g",col:3,t:1.7}]};
  G.nextT=999;
  recalc();ui();

  const cellRect=(col,r)=>{
    const cr=cv.getBoundingClientRect(),[cx,cy]=cellC(col,r);
    return{left:cr.left+cx-cw*0.5,top:cr.top+cy-fh*0.5,width:cw,height:fh};
  };
  // Só heróis de verdade (sem lacaio)
  const heroes=f=>G?G.units.filter(x=>!x.minion&&C[x.cls]&&f(x)):[];
  const unitRect=u=>u?cellRect(u.col,u.r):null;
  // Par para fundir: os dois primeiros do mesmo nível (prefere o primeiro nível da lista)
  const pairOf=tiers=>{for(const t of tiers){const l=heroes(x=>C[x.cls].tier===t);if(l.length>=2)return l}return heroes(x=>tiers.includes(C[x.cls].tier))};
  // Caixa em volta dos inimigos vivos (com a perspectiva da trilha: SX/SY de render/scene.js)
  const enemiesRect=()=>{
    const cr=cv.getBoundingClientRect(),L=G.enemies.filter(e=>!e.dead&&e.y>-0.5);if(!L.length)return null;
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(const e of L){const x=SX(e.x,e.y),y=SY(e.y),h=Math.min(cw,fh*1.15)*sc(e.y)*0.55;x0=Math.min(x0,x-h);x1=Math.max(x1,x+h);y0=Math.min(y0,y-h*1.6);y1=Math.max(y1,y+h*0.4)}
    x0=Math.max(2,x0);y0=Math.max(2,y0);x1=Math.min(W-2,x1);y1=Math.min(eH,y1); // dentro do campo
    return{left:cr.left+x0,top:cr.top+y0,width:x1-x0,height:y1-y0};
  };
  const freeze=on=>{if(G)G.tutFreeze=!!on};
  const killAll=()=>{for(const e of[...G.enemies])if(!e.dead)hurt(e,e.hp+999)};
  const vanish=u=>puff(u.x,u.y,14,"#fff2b0",1.6,0.6,0.06);

  const bridge={
    getRect(kind){
      if(!G)return null;
      const cr=cv.getBoundingClientRect();
      // Campo: do topo da trilha até a fileira da frente; tabuleiro: as 3 fileiras, largura toda
      if(kind==="lanes")return{left:cr.left+4,top:cr.top+eH*0.06,width:W-8,height:eH*0.9};
      if(kind==="board")return{left:cr.left+2,top:cr.top+eH,width:W-4,height:FROWS*fh};
      if(kind==="moveUnit")return unitRect(heroes(x=>x.r===2)[0]||heroes(()=>true)[0]);
      if(kind==="moveFront"){
        const u=heroes(x=>x.r===2)[0]||heroes(()=>true)[0];
        return u?cellRect(u.col,0):cellRect(2,0);
      }
      if(kind==="fuseA2"||kind==="fuseB2"){const l=pairOf([1]);return unitRect(l[kind==="fuseA2"?0:1])}
      if(kind==="fuseGodA"||kind==="fuseGodB"){const l=pairOf([4]);return unitRect(l[kind==="fuseGodA"?0:1])}
      if(kind==="godUnit")return unitRect(heroes(x=>C[x.cls].tier===5)[0]);
      if(kind==="enemies")return enemiesRect();
      return null;
    },
    isAim(){return !!(G&&G.aim)},
    prepareStep(stepId){
      if(!G)return;
      // Passos sem ficha de herói por cima (ela cobria os alvos)
      if(stepId!==6){sel=null;placeTip()}
      if(stepId===1){
        // um goblin parado na trilha, para mostrar de onde vem a horda
        G.enemies=[];spawn("g",2,3.2);freeze(true);
      }else if(stepId===2){
        freeze(false);G.enemies=[];
        G.gold=Math.max(G.gold,cost()+20);ui();
      }else if(stepId===5){
        freeze(false);G.inWave=false;G.enemies=[];G.queue=[];
        if(heroes(x=>C[x.cls].tier===1).length<2){
          if(!unitAt(1,1))addUnit("druida",1,1,"C");
          if(!unitAt(3,1))addUnit("cleriga",3,1,"C");
        }
        recalc();ui();
      }else if(stepId===6){
        // acende a linhagem Celestial (Noviça + Paladino) na faixa de linhagens
        if(!G.units.some(x=>x.cls==="novica")&&!unitAt(3,2))addUnit("novica",3,2,"C");
        if(!G.units.some(x=>x.cls==="paladino")&&!unitAt(4,2))addUnit("paladino",4,2,"E");
        recalc();ui();
      }else if(stepId===7){
        // inimigos agrupados à vista e carga cheia; o campo fica parado até o Meteoro cair
        G.inWave=false;G.enemies=[];G.queue=[];G.mana=100;
        spawn("g",2,3.7);spawn("g",1,4.1);spawn("g",3,4.1);spawn("g",2,4.5); // perto dos heróis: longe das faixas do topo
        freeze(true);ui();
      }else if(stepId===8){
        // prévia do Deus: os heróis do jogador saem com brilho e entram dois Nível 4 Lendários (Luz + Natureza → Deus do Sol)
        freeze(false);G.inWave=false;G.queue=[];G.aim=false;
        for(const u of G.units)if(!u.minion)vanish(u);
        G.units=[];G.traps=[];G.enemies=[];
        const a=addUnit("serafim",1,1,"L",1.5),b=addUnit("arvoreS",3,1,"L",1.5);
        for(const u of[a,b])if(u)puff(u.x,u.y,22,"#ffe27a",2,0.7,0.07);
        // a horda que o Deus vai varrer ao despertar
        spawn("g",0,3.0);spawn("g",1,3.4);spawn("g",2,2.9);spawn("g",3,3.3);spawn("g",4,3.0);
        freeze(true);recalc();ui();
      }
    },
    // Meteoro caiu: quem sobrou avança numa onda de verdade (sem novos inimigos)
    releaseWave(){
      if(!G)return;
      freeze(false);G.aim=false;
      G.next={pat:"linha",hot:2,list:[]};
      if(!G.inWave)startWave(false);
    },
    // Rede de segurança: a onda não acabou a tempo
    forceClear(){
      if(!G)return;
      freeze(false);G.queue=[];killAll();
    },
    // Depois da tela do Deus: o Deus varre a horda, à vista
    godAftermath(){
      if(!G)return;
      freeze(false);
      const god=heroes(x=>C[x.cls].tier===5)[0];
      for(const e of G.enemies)if(!e.dead&&god)G.arcs.push({x1:god.x,y1:god.y,x2:e.x,y2:e.y,t:0.35});
      killAll();G.shake=Math.max(G.shake,0.3);
      G.banner={txt:"✦ PRÉVIA · REINO 6 ✦",t:2.2,max:2.2,col:"#fff4b8"};
    },
    release(){freeze(false)},
    onComplete(skipped){
      freeze(false);
      $("tutSkip").classList.remove("on");
      const firstTime=!P.tut;
      P.tut=1;
      if(firstTime){P.chests.m=(P.chests.m||0)+1;persist(true)}
      else persist();
      if(skipped){goHome();if(typeof cidCenterOn==="function"&&typeof CID_B!=="undefined")cidCenterOn(CID_B.forja.x,true);if(firstTime)openChest("m");return}
      tutEndChest=firstTime;
      $("tutEndRew").textContent=firstTime?"Sua recompensa: 1 Baú de Madeira.":"Tutorial revisado.";
      $("tutEndOk").textContent=firstTime?"Abrir meu baú ▸":"Ir para o menu";
      $("tutEnd").classList.add("on");
    }
  };
  window.TUT.start(bridge);
}
