function startPhase(spec,snap){
  const sp=normSpec(spec);
  syncActiveDeck();
  if(!snap){
    const chk=sp.mode?makeChallengeStage(sp):sp.endless?makeEndless():makeStage(sp.r,sp.s,sp.hard);
    if(!chk.deck&&!chk.presetUnits&&!P.deck.length){sfx("no");hToast("Seu deck ativo está vazio! Escolha ou monte um deck.");goHome();setTab("H");return}
  }
  if(!sp.endless&&!sp.mode){
    const chk=makeStage(sp.r,sp.s,sp.hard);
    if(chk.chal&&chk.chal.k==="twoSch"&&deckSchools()>2&&!snap){curRealm=sp.r;curHard=sp.hard;goHome();openPre(sp.r,sp.s,sp.hard);return}
    curRealm=sp.r;curHard=sp.hard;
  }
  stopMenuMusic();
  if(!(spec&&spec.pvp)&&typeof PVPS!=="undefined")PVPS=null;
  // semente explícita (PvP/repetição) e Arquiteto escolhido (testes/desafios) atravessam normSpec
  const sx=spec&&typeof spec==="object"?spec:{},keep={};
  if(sx.seed!=null)keep.seed=sx.seed;if(sx.pvp)keep.pvp=sx.pvp;if(sx.arch)keep.arch=sx.arch;if(sx.archLv)keep.archLv=sx.archLv;
  G=fresh(Object.keys(keep).length?{...sp,...keep}:sp);sel=null;drag=null;SPR.clear();
  G.wallVis=typeof cidWallStage==="function"?cidWallStage():3;
  if(typeof hudLoadWallMat==="function")hudLoadWallMat(G.wallVis);
  if(window.AUDIO)window.AUDIO.playMusic(battleMusicId(),1.2);
  $("menuBg").classList.remove("in");
  document.body.className="game";
  if(snap){G.rec=null;G.gold=Number(snap.gold)||0;G.lives=Number(snap.lives)||G.maxLives;G.wave=Number(snap.wave)||1;G.summons=Number(snap.summons)||0;G.xp=Number(snap.xp)||0;G.seed=Number(snap.seed)||G.seed;rndSeed(G.seed);for(const u of snap.units||[])if(C[u.c]&&u.col>=0&&u.col<LANES&&u.r>=0&&u.r<FROWS&&!unitAt(u.col,u.r)){const r2=(u.rar&&RAR[u.rar])?u.rar:"C",lf2=u.rar?(Number(u.lvf)||1):1;addUnit(u.c,u.col,u.r,r2,lf2)}}
  else if(G.ph.presetUnits){
    for(const[cls,col,r]of G.ph.presetUnits)if(C[cls]&&!unitAt(col,r))addUnit(cls,col,r);
    if(G.ph.puzzle&&G.ph.puzzle.hint)toast("Quebra-cabeça #"+G.ph.puzzle.id,G.ph.puzzle.hint);
  }
  else{const d=G.deck;addUnit(d[0],1,0);if(d[1])addUnit(d[1],3,1)}
  G.maxUnits=G.units.length;
  for(const u of G.units)u.pop=0;
  G.next=genWave(G.wave);
  G.nextT=prepDurationFor(G.wave);
  loadRealmEnemies(battleTheme());
  if(G.ph.endless&&G.wave%5===0)loadRealmEnemies(BOSS_ORDER[Math.floor(G.wave/5)%6]);
  resize();buildBg();ui();
  if(typeof showResoBanner==="function")showResoBanner();
  if(typeof pvpHud==="function")pvpHud();
}
