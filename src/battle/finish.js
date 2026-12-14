function finishChallenge(won){
  const ph=G.ph,m=ph.mode,chSt=ensureChalState(),castle=Math.ceil(G.lives),before=plvl();
  track("kills",G.kills||0);if(won){track("wins");trackWeekSchoolWin();track("chalWins");if(m==="daily")track("dailyWins");if(m==="weekly"&&ph.step===2)track("weeklyWins");if(m==="boss")track("bossHuntWins");if(m==="loan")track("loanWins");if(m==="onehp")track("oneHpWins");if(m==="speed")track("speedWins")}
  let coins=0,gems=0,chests=[],medal=0,sub="",nextSpec=null,goLabel="Jogar de novo",passG=-1;
  const gain=G.xp+(won?30:0);
  if(m==="daily"){
    if(won){
      medal=castle>=90?3:castle>=60?2:1;awardMedal(m,medal);
      if(chSt.dailyDay!==today()){chSt.dailyDay=today();coins=300;gems=10;if(typeof cidTrackDaily==="function")cidTrackDaily()}
      else sub="Recompensa diária já resgatada hoje. ";
    }
  }else if(m==="weekly"){
    const stIdx=ph.step;
    if(won){
      if(stIdx<2){
        chSt.weeklyStep=stIdx+1;chSt.weeklyHp=Math.max(1,castle);
        awardMedal(m,stIdx===0?1:2);medal=stIdx===0?1:2;
        nextSpec={mode:"weekly",step:stIdx+1};goLabel="Etapa "+(stIdx+2)+"/3";
        sub="Muralha mantida em "+castle+"% para a próxima etapa! ";
      }else{
        medal=castle>=65?3:2;awardMedal(m,medal);
        chSt.weeklyStep=0;chSt.weeklyHp=100;
        if(chSt.weeklyDone!==weekId()){chSt.weeklyDone=weekId();chests.push("o");gems=40;if(typeof cidTrackWeekly==="function")cidTrackWeekly()}
        else sub="Recompensa semanal já resgatada esta semana. ";
      }
    }else{
      chSt.weeklyStep=0;chSt.weeklyHp=100;
      nextSpec={mode:"weekly",step:0};goLabel="Reiniciar (1/3)";
      sub="A sequência semanal foi reiniciada na Etapa 1. ";
    }
  }else if(m==="puzzle"){
    if(won){
      const first=!chSt.puzzles[ph.pid];
      if(first){chSt.puzzles[ph.pid]=1;gems=5}
      else sub="Quebra-cabeça já concluído antes. ";
      const tot=Object.keys(chSt.puzzles).length;
      medal=tot>=20?3:tot>=12?2:tot>=5?1:0;if(medal)awardMedal(m,medal);
      if(ph.pid<PUZZLES.length){nextSpec={mode:"puzzle",pid:ph.pid+1};goLabel="Quebra-cabeça #"+(ph.pid+1)}
    }
  }else if(m==="boss"){
    if(won){
      const t=Number(G.speedT.toFixed(1));
      const prev=chSt.bossBest[ph.bossTh];
      const isRec=!prev||t<prev;if(isRec)chSt.bossBest[ph.bossTh]=t;
      medal=t<=38?3:t<=65?2:1;awardMedal(m,medal);
      if(!chSt.bossWkGot[ph.bossTh]){chSt.bossWkGot[ph.bossTh]=1;gems=20}
      else sub="Recompensa semanal deste chefe já resgatada. ";
      sub+="Tempo: "+fmtTime(t)+(isRec?" (Novo recorde!)":" · Melhor: "+fmtTime(chSt.bossBest[ph.bossTh]))+". ";
    }
  }else if(m==="loan"){
    if(won){
      medal=castle>=90?3:castle>=60?2:1;awardMedal(m,medal);
      coins=150;
    }
    nextSpec={mode:"loan",seed:Math.floor(rnd()*1e6)};goLabel="Novo deck emprestado";
  }else if(m==="onehp"){
    if(won){
      const t=G.battleT;medal=t<=105?3:t<=150?2:1;awardMedal(m,medal);
      if(chSt.oneHpDay!==today()){chSt.oneHpDay=today();gems=15}
      else sub="Recompensa diária já resgatada hoje. ";
      sub+="Muralha intacta (1/1)! ";
    }
  }else if(m==="esc"){
    escSeasonTick();
    if(typeof passAddXp==="function")passG=passAddXp(won?PASS_XP.escWin:PASS_XP.loss,"match");
    const e=escState(),lg0=escLgOf(e.pts),pts0=e.pts;
    if(won){
      const bonus=Math.round(ESC_WALL_BONUS*Math.max(0,Math.min(1,G.lives/G.maxLives)));
      e.pts+=ESC_WIN+bonus;e.w++;coins=ESC_COINS;
      altarSpeedup(WIN_SPEEDUP_MIN);if(typeof cidSpeedup==="function")cidSpeedup(CID_SPEEDUP_MIN);chests.push(bagNext());
    }else{
      let np=e.pts-ESC_LOSS;
      if(lg0<=ESC_FLOOR_MAX)np=Math.max(np,ESC_LEAGUES[lg0-1].e);
      e.pts=Math.max(0,np);e.l++;
    }
    const lg1=escLgOf(e.pts);
    e.maxLg=Math.max(e.maxLg,lg1);e.seasonMax=Math.max(e.seasonMax,lg1);
    for(let l=2;l<=lg1;l++)if(!e.first[l]){e.first[l]=1;gems+=ESC_FIRST_GEMS[l-1]||0}
    const d=e.pts-pts0;
    sub=(d>=0?"+":"−")+Math.abs(d)+" Brasões ("+e.pts+")"+(lg1>lg0?" · subiu para "+ESC_LEAGUES[lg1-1].n+"! ":(lg1<lg0?" · caiu para ":" · ")+ESC_LEAGUES[lg1-1].n+". ");
    if(!won&&d===0&&lg0<=ESC_FLOOR_MAX)sub+="(Piso da liga: você não cai abaixo da entrada.) ";
    nextSpec={mode:"esc"};goLabel="Próxima partida";
  }else if(m==="speed"){
    if(won){
      const t=Number(G.speedT.toFixed(1));
      medal=t<=120?3:t<=180?2:1;awardMedal(m,medal);
      chSt.speedTop.push({t,d:today()});chSt.speedTop.sort((a,b)=>a.t-b.t);chSt.speedTop=chSt.speedTop.slice(0,10);
      const pos=chSt.speedTop.findIndex(x=>x.t===t)+1;
      coins=120;
      sub="Tempo final: "+fmtTime(t)+(pos>0?" · #"+pos+" no ranking local! ":"");
    }
  }
  // Demais desafios também dão XP do Passe (antes só a Escalada dava)
  if(passG<0)passG=typeof passAddXp==="function"?passAddXp(won?PASS_XP.win:PASS_XP.loss,"match"):0;
  P.coins+=coins;P.gems+=gems;const chRes=chests.map(k=>({t:k,...grantChest(k)}));
  const archNote=m==="tutorial"?"":archAddXp(won);
  P.xp+=gain;const lvRew=plvlReward();persist(true);
  renderOverChest(chRes,m==="esc");
  const after=plvl(),unl=[];for(let l=before+1;l<=after;l++)unl.push(...unlocksAt(l));
  sfx(won?"win":"over");
  if(window.AUDIO)window.AUDIO.playJingle(won?"j_vitoria":"j_derrota","m_menu");
  $("oTitle").textContent=m==="esc"?(won?"Vitória na Escalada!":"Derrota na Escalada"):won?(m==="weekly"&&ph.step<2?"Etapa concluída!":"Desafio vencido!"):(m==="onehp"?"1 PV perdido":"Derrota no desafio");
  const os=$("oStars");os.textContent="";
  if(won&&medal>0){const sp=document.createElement("span");sp.textContent=MEDALS[medal].ico+" "+MEDALS[medal].n;sp.style.fontSize="24px";sp.style.letterSpacing="1px";os.appendChild(sp)}
  $("oText").textContent=sub+(won?(ph.maxLives===1?"":ph.n+" · muralha "+castle+"%. "):"Derrota na onda "+G.wave+" de "+ph.waves+". ")+"+"+gain+" XP.";
  $("oObjs").textContent="";
  const rParts=[];
  if(coins)rParts.push("+"+coins+" moedas");
  if(gems)rParts.push("+"+gems+" gemas");
  if(chests.length)rParts.push(chests.map(k=>CHESTS[k].n).join(", "));
  $("oRew").textContent=(rParts.length?rParts.join(" · ")+".":(won?"Treino concluído (sem recompensa pendente).":"Tente novamente!"))+passXpNote(passG)+archNote;
  $("oUnl").textContent=after>before?"Nível "+after+" alcançado"+(unl.length?". Desbloqueado: "+unl.join(", ")+"."+lvRew:"."+lvRew):"";
  $("oGo").textContent=goLabel;
  $("oGo").onclick=()=>{$("over").classList.remove("on");startPhase(nextSpec||G.spec)};
  $("tipc").classList.remove("on");$("over").classList.add("on");
}
function finish(won){
  G.over=true;
  matchLogAdd(won); // últimas partidas (exportáveis no perfil)
  if(G.pvp){if(!G.pvp.bot&&typeof pvpPlayerDown==="function")pvpPlayerDown();return} // PvP (teste): sem recompensas
  if(G.ph.mode){finishChallenge(won);return}
  const before=plvl(),ph=G.ph,endless=!!ph.endless,castle=Math.ceil(G.lives);
  const key=ph.key,prev=endless?0:(P.stars[key]||0),first=!endless&&!prev;
  const wasRealmDone=(!endless&&!ph.hard&&ph.s===10)?realmDone(ph.r):true;
  const obj1=won,obj2=won&&castle>70,obj3=won&&checkStar3(ph.star3,G);
  const eMult=ph.type==="elite"?2:1,hMult=ph.hard?2:1,cMult=ph.type==="treasure"?3:eMult;
  let stars=0,gain=Math.round(G.xp*eMult*hMult);
  track("kills",G.kills||0);
  let unlockedRealmEntry=null,unlockedFreeCards=[];
  if(won&&!endless){
    stars=(obj1?1:0)+(obj2?1:0)+(obj3?1:0);
    track("wins");trackWeekSchoolWin();if(stars===3)track("stars");
    if(castle>=100)track("perfectWins");
    if(ph.type==="elite")track("eliteWins");
    if(ph.type==="treasure")track("treasureWins");
    if(ph.type==="challenge")track("stageChalWins");
    if(ph.hard)track("hardWins");
    gain+=Math.round((40+20*ph.r+stars*10)*(first?1:0.5)*eMult*hMult);
    P.stars[key]=Math.max(P.stars[key]||0,stars);
    if(!ph.hard&&ph.s===10&&!wasRealmDone){
      const nxt=REALM_UNLOCK[ph.r+1];
      if(nxt){
        unlockedRealmEntry=nxt;
        for(const sc of (nxt.schools||[])){
          const cPool=BASES.filter(id=>C[id].s===sc&&C[id].rar==="C");
          const freeId=cPool.find(id=>!P.heroes[id])||cPool[0];
          if(freeId){
            const isNew=grantHeroCards(freeId,1);
            unlockedFreeCards.push({sch:sc,id:freeId,isNew});
          }
        }
      }
    }
  }
  if(endless&&G.wave-1>P.best)P.best=G.wave-1;
  const cleared=G.wave-(won?0:1);
  const replayCut=(!endless&&prev>=3)?REPLAY_COIN_MULT:1; // fase já com 3 estrelas rende menos moedas (src/data/economy.js)
  let coins=Math.round((10*cleared+(won?30*stars:0))*cMult*hMult*replayCut),gemsGain=G.gems||0;const ch=[];
  if(won&&!endless){
    altarSpeedup(WIN_SPEEDUP_MIN);if(typeof cidSpeedup==="function")cidSpeedup(CID_SPEEDUP_MIN);
    // 1º abate de chefe: Ouro (Reinos 1-5) ou Lendário (Reino 6), no lugar do baú da bolsa
    if(first&&ph.type==="boss")ch.push(ph.r>=5?"l":"o");
    else ch.push(bagNext());
    // Baú Lendário por vitória: garantia a cada LEG_EVERY e chance LEG_WIN_CHANCE, a partir do Reino LEG_EARLY_REALM (src/data/economy.js)
    if(isLegChestUnlocked()||realmEntryUnlocked(LEG_EARLY_REALM-1)){P.legCtr=(P.legCtr||0)+1;if(P.legCtr>=LEG_EVERY||rnd()<LEG_WIN_CHANCE){P.legCtr=0;ch.push("l")}}
    if(stars===3&&prev<3){P.gems+=5;gemsGain+=5}
    if(ph.hard){P.gems+=1;gemsGain+=1}
  }
  if(endless){const wv=G.wave-1;if(wv>=14)ch.push("p");else if(wv>=10)ch.push("m")}
  P.coins+=coins;const chRes=ch.map(k=>({t:k,...grantChest(k)}));
  const passG=typeof passAddXp==="function"?passAddXp(won?PASS_XP.win:PASS_XP.loss,"match"):0;
  $("oRew").textContent="+"+coins+" moedas"+(replayCut<1?" (fase já dominada: "+Math.round(replayCut*100)+"%)":"")+(gemsGain?" · +"+gemsGain+" gemas":"")+(ch.length?" · "+ch.map(k=>CHESTS[k].n).join(", "):"")+"."+passXpNote(passG)+archAddXp(won);
  P.xp+=gain;const lvRew=plvlReward();persist(true);
  renderOverChest(chRes,won&&!endless);
  const after=plvl(),unl=[];for(let l=before+1;l<=after;l++)unl.push(...unlocksAt(l));
  sfx(won?"win":"over");
  if(window.AUDIO)window.AUDIO.playJingle(won?"j_vitoria":"j_derrota","m_menu");
  $("oTitle").textContent=won?"Fase concluída":endless?"A fenda venceu":"A Cidadela caiu";
  const os=$("oStars");os.textContent="";if(won&&!endless)for(let i=0;i<3;i++){const s=document.createElement(i<stars?"span":"s");s.textContent="★";os.appendChild(s)}
  $("oText").textContent=(won?ph.n+" com a muralha em "+castle+"%. ":endless?"Você resistiu até a onda "+G.wave+". Recorde: onda "+P.best+". Semente "+G.seed+". ":"A muralha da Cidadela da Partilha cedeu na onda "+G.wave+" de "+ph.waves+". ")+"+"+gain+" XP.";
  const ob=$("oObjs");ob.textContent="";
  if(!endless){
    for(const[ok,txt]of[[obj1,"Vencer a fase"],[obj2,"Muralha acima de 70% ("+castle+"%)"],[obj3,ph.star3.t]]){
      const row=document.createElement("div");row.className="pObj"+(ok?" ok":"");
      const ic=document.createElement("span");ic.className="stI"+(ok?"":" off");ic.textContent=ok?"★":"☆";
      row.append(ic,txt);ob.appendChild(row);
    }
  }
  $("oUnl").textContent=after>before?"Nível "+after+" alcançado"+(unl.length?". Desbloqueado: "+unl.join(", ")+"."+lvRew:"."+lvRew):"";
  let nextSpec=null;
  if(won&&!endless){
    if(ph.s<10)nextSpec={r:ph.r,s:ph.s+1,hard:ph.hard,endless:false};
    else if(!ph.hard&&ph.r<REALMS.length-1)nextSpec={r:ph.r+1,s:1,hard:false,endless:false};
    else if(ph.hard&&ph.r<REALMS.length-1&&realmDone(ph.r+1))nextSpec={r:ph.r+1,s:1,hard:true,endless:false};
  }
  $("oGo").textContent=nextSpec?"Próxima fase":"Jogar de novo";
  $("oGo").onclick=()=>{
    $("over").classList.remove("on");
    const target=nextSpec||G.spec;
    if(!target.endless){
      const nph=makeStage(target.r,target.s,target.hard);
      if(nph.chal&&nph.chal.k==="twoSch"&&deckSchools()>2){curRealm=target.r;curHard=!!target.hard;goHome();openPre(target.r,target.s,target.hard);return}
    }
    startPhase(target);
  };
  $("tipc").classList.remove("on");$("over").classList.add("on");animOverStars();
  if(unlockedRealmEntry)showRealmUnlock(unlockedRealmEntry,unlockedFreeCards);
}

