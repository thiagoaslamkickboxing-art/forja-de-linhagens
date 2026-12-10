function startTutorial(){
  if(!window.TUT){goHome();return}
  $("tutSkip").classList.add("on");
  startPhase({mode:"tutorial"});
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
  // Só heróis de verdade (sem lacaio) que não estão sendo arrastados agora
  const heroes=f=>G?G.units.filter(x=>!x.minion&&C[x.cls]&&f(x)):[];
  const unitRect=u=>u?cellRect(u.col,u.r):null;
  // Par para fundir: os dois primeiros do mesmo nível (prefere o maior nível pedido)
  const pairOf=tiers=>{for(const t of tiers){const l=heroes(x=>C[x.cls].tier===t);if(l.length>=2)return l}return heroes(x=>tiers.includes(C[x.cls].tier))};
  const bridge={
    getRect(kind){
      if(!G)return null;
      const cr=cv.getBoundingClientRect();
      // Campo: do topo da trilha até a fileira da frente; tabuleiro: as 3 fileiras, largura toda
      if(kind==="lanes")return{left:cr.left+4,top:cr.top+eH*0.06,width:W-8,height:eH*0.9};
      if(kind==="board")return{left:cr.left+2,top:cr.top+eH,width:W-4,height:FROWS*fh};
      if(kind==="moveUnit"){
        const u=heroes(x=>x.r===2)[0]||heroes(()=>true)[0];
        return unitRect(u);
      }
      if(kind==="moveFront"){
        const u=heroes(x=>x.r===2)[0]||heroes(()=>true)[0];
        return u?cellRect(u.col,0):cellRect(2,0);
      }
      if(kind==="fuseA2"||kind==="fuseB2"){const l=pairOf([1]);return unitRect(l[kind==="fuseA2"?0:1])}
      if(kind==="fusedUnit")return unitRect(heroes(x=>C[x.cls].tier>=2)[0]);
      if(kind==="fuseHighA"||kind==="fuseHighB"){const l=pairOf([3,2]);return unitRect(l[kind==="fuseHighA"?0:1])}
      if(kind==="fuseGodA"||kind==="fuseGodB"){const l=pairOf([4]);return unitRect(l[kind==="fuseGodA"?0:1])}
      return null;
    },
    prepareStep(stepId){
      if(!G)return;
      // Passos de toque no HUD: fecha a ficha de herói que tenha ficado aberta por cima do campo
      if(stepId===2||stepId===4||stepId===10){sel=null;placeTip()}
      if(stepId===2){G.gold=Math.max(G.gold,cost()+20);ui()}
      else if(stepId===3){
        // A ficha do herói não abre: ela cobria a casa de destino do arrasto
        sel=null;placeTip();
      }else if(stepId===5){
        G.inWave=false;G.enemies=[];G.queue=[];
        if(G.units.filter(x=>!x.minion&&C[x.cls].tier===1).length<2){
          if(!unitAt(1,1))addUnit("druida",1,1,"C");
          if(!unitAt(2,1))addUnit("cleriga",2,1,"C");
        }
        recalc();ui();
      }else if(stepId===7){
        // Garante linhagem Celestial (2/4) acesa na faixa de linhagens
        if(!G.units.some(x=>x.cls==="novica")&&!unitAt(3,2))addUnit("novica",3,2,"C");
        if(!G.units.some(x=>x.cls==="paladino")&&!unitAt(4,2))addUnit("paladino",4,2,"E");
        recalc();ui();
      }else if(stepId===8){
        // Força reação VAPOR visível no campo
        G.enemies=[];
        spawn("g",2,2.2);
        const e=G.enemies[0];
        if(e){e.burnT=3;e.burnD=5;status(e,{slow:3},40,"G",G.units[0])}
      }else if(stepId===9){
        // Mostra aura de suporte + armadilha no caminho
        G.enemies=[];
        if(!G.units.some(x=>x.cls==="cogumelos")&&!unitAt(0,1))addUnit("cogumelos",0,1,"R");
        const arm=G.units.find(x=>x.cls==="cogumelos");
        if(arm)plantTrap(arm);
        const sup=G.units.find(x=>x.cls==="cleriga"||x.cls==="novica"||x.cls==="ent");
        if(sup){sel=sup;selAutoHide=0;placeTip()}
      }else if(stepId===10){
        G.mana=100;G.enemies=[];
        spawn("g",1,2.5);spawn("g",2,2.3);spawn("g",3,2.6);
        ui();
      }else if(stepId===11){
        G.inWave=false;G.enemies=[];G.units=[];G.traps=[];
        addUnit("bosque",1,1,"R");
        addUnit("altacleriga",2,1,"R");
        recalc();ui();
      }else if(stepId===12){
        G.inWave=false;G.enemies=[];G.units=[];G.traps=[];
        // Dois Nível 4 Lendários de L + N (LN -> Deus do Sol solD!)
        addUnit("serafim",1,1,"L",1.5);
        addUnit("arvoreS",3,1,"L",1.5);
        // Onda final que o Deus do Sol vai limpar ao despertar!
        spawn("g",0,1.6);spawn("g",1,1.9);spawn("g",2,1.5);spawn("g",3,1.8);spawn("g",4,1.6);
        recalc();ui();
      }else if(stepId===13){
        // O Deus do Sol limpa os inimigos restantes com brilho dourado
        for(const e of[...G.enemies])if(!e.dead)hurt(e,e.hp+999);
      }
    },
    giveSecondT3(){
      if(!G)return;
      const t3=G.units.find(x=>!x.minion&&C[x.cls].tier===3);
      const col=t3&&t3.col===2?3:2;
      if(!unitAt(col,1))addUnit("hierofante",col,1,"E");
      recalc();ui();
    },
    onComplete(skipped){
      $("tutSkip").classList.remove("on");
      const firstTime=!P.tut;
      P.tut=1;
      if(firstTime){P.chests.m=(P.chests.m||0)+1;persist(true)}
      else persist();
      if(skipped){goHome();return}
      $("tutEndRew").textContent=firstTime?"Recompensa inicial: +1 Baú de Madeira (abra na aba Baús)!":"Tutorial revisado com sucesso!";
      $("tutEnd").classList.add("on");
    }
  };
  window.TUT.start(bridge);
}
