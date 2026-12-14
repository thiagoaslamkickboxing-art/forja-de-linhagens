let curRealm=0,curHard=false,realmInited=false,preSpec=null,mapSwiped=false;
function initRealm(){
  if(realmInited)return;realmInited=true;
  for(let r=REALMS.length-1;r>=0;r--)if(isStageOpen(r,1,false)){curRealm=r;break}
}
function foeIcon(k,th,size){
  const el=document.createElement("canvas"),S=size*2;el.width=el.height=S;el.style.width=el.style.height=size+"px";el.className="ico";
  const c=el.getContext("2d"),ek=enemyArtKey(k,th),im=IMG[ek]||IMG[EART[k]];
  if(im){const sc2=Math.min(S*0.92/im.width,S*0.92/im.height),w=im.width*sc2,h=im.height*sc2;c.drawImage(im,(S-w)/2,(S-h)/2,w,h);return el}
  const F=FOES[th],lk=k==="g"?F.g:(k==="r"||k==="m")?F.r:k==="b"?F.b:k==="boss"?F.boss:XL[k],p=lk[0].split(",");
  c.save();c.translate(S/2,S*0.58);c.scale(S*0.76,S*0.76);paintHero(c,{r:p[0],c:p[1],a:p[2],b:false,t:k==="boss"?3:1},lk[1],k==="boss"?45:0,true,0);c.restore();
  return el;
}
function predictedFoes(ph){
  const seen=new Set();
  for(let n=1;n<=ph.waves;n++){for(const k of pool(ph.r,n))seen.add(k);if(n>=3&&n%4===3)seen.add("m")}
  if(ph.affix&&ph.affix.fly)seen.add("f");
  if(ph.affix&&ph.affix.shield)seen.add("a");
  const ord=["g","r","b","a","f","h","l","s","m"].filter(k=>seen.has(k));
  if(ph.type==="boss")ord.push("boss");
  return ord;
}
function drawRealmBg(){
  const stage=$("rStage"),cv2=$("rBg");if(!stage||!cv2)return;
  const rm=REALMS[curRealm];if(!rm)return;
  const tn=rm.th;
  const url=MAPBG[tn];
  const im=loadBg(url,()=>{if(REALMS[curRealm]&&REALMS[curRealm].th===tn)renderRealmMap()});
  if(curRealm+1<REALMS.length)loadBg(MAPBG[REALMS[curRealm+1].th]);
  if(im){
    stage.classList.add("hasImg");
    stage.style.backgroundImage=`url("${url}")`;
    return;
  }
  stage.classList.remove("hasImg");
  stage.style.backgroundImage="";
  const w=stage.clientWidth,h=stage.clientHeight;if(w<20||h<20)return;
  const dp=Math.min(2,window.devicePixelRatio||1);
  cv2.width=Math.round(w*dp);cv2.height=Math.round(h*dp);
  const b=cv2.getContext("2d");b.setTransform(dp,0,0,dp,0,0);
  const th=TH[tn],R=rng(901+curRealm*37);
  // fundo com gradiente atmosférico
  const g=b.createLinearGradient(0,0,0,h);
  g.addColorStop(0,th.out);g.addColorStop(0.45,th.b2);g.addColorStop(1,th.g);
  b.fillStyle=g;b.fillRect(0,0,w,h);
  // lua / sol / brilho ao fundo
  const gx=w*(0.76-curRealm*0.04),gy=h*0.18;
  const orb=b.createRadialGradient(gx,gy,4,gx,gy,w*0.28);
  const glowCol=tn==="lava"?"#ff6a2b":tn==="abyss"?"#a66bff":tn==="snow"?"#e6f5ff":tn==="sand"?"#ffe29c":tn==="swamp"?"#7dffb3":"#e9f28a";
  orb.addColorStop(0,glowCol+"66");orb.addColorStop(1,glowCol+"00");
  b.fillStyle=orb;b.beginPath();b.arc(gx,gy,w*0.28,0,7);b.fill();
  // silhuetas temáticas do reino
  b.fillStyle=th.out;b.globalAlpha=0.55;
  if(tn==="forest"||tn==="swamp"){
    for(let x=-10;x<w+20;x+=22+R()*18){
      const th2=34+R()*48,by=h*(0.24+R()*0.18);
      b.beginPath();b.moveTo(x-16,by+40);b.lineTo(x,by-th2);b.lineTo(x+16,by+40);b.closePath();b.fill();
    }
  }else if(tn==="sand"){
    b.beginPath();b.moveTo(0,h*0.36);b.quadraticCurveTo(w*0.25,h*0.22,w*0.52,h*0.34);b.quadraticCurveTo(w*0.8,h*0.44,w,h*0.28);b.lineTo(w,h);b.lineTo(0,h);b.closePath();b.fill();
    b.fillStyle=th.b1;b.globalAlpha=0.35;
    b.beginPath();b.moveTo(w*0.12,h*0.32);b.lineTo(w*0.24,h*0.15);b.lineTo(w*0.36,h*0.32);b.closePath();b.fill();
    b.beginPath();b.moveTo(w*0.64,h*0.34);b.lineTo(w*0.75,h*0.18);b.lineTo(w*0.86,h*0.34);b.closePath();b.fill();
  }else if(tn==="snow"){
    b.beginPath();b.moveTo(0,h*0.36);
    for(let i=1;i<=6;i++)b.lineTo(w*(i/6),h*(i%2?0.14+R()*0.08:0.32+R()*0.06));
    b.lineTo(w,h);b.lineTo(0,h);b.closePath();b.fill();
  }else if(tn==="lava"){
    b.beginPath();b.moveTo(w*0.15,h*0.42);b.lineTo(w*0.42,h*0.14);b.lineTo(w*0.58,h*0.14);b.lineTo(w*0.85,h*0.42);b.closePath();b.fill();
    b.strokeStyle="#ff6a2b66";b.lineWidth=3;
    for(let i=0;i<5;i++){b.beginPath();b.moveTo(w*(0.44+i*0.03),h*0.15);b.quadraticCurveTo(w*(0.3+R()*0.4),h*0.45,w*(0.15+R()*0.7),h);b.stroke()}
  }else{
    for(let i=0;i<7;i++){const sx=w*(0.06+i*0.145),sh=40+R()*55;b.beginPath();b.moveTo(sx-10,h*0.38);b.lineTo(sx,h*0.38-sh);b.lineTo(sx+10,h*0.38);b.closePath();b.fill()}
  }
  // manchas de terreno e partículas do tema
  b.globalAlpha=0.22;
  for(let i=0;i<24;i++){b.fillStyle=R()<0.5?th.b1:th.b2;b.beginPath();b.ellipse(R()*w,h*0.2+R()*h*0.8,18+R()*34,8+R()*14,0,0,7);b.fill()}
  b.globalAlpha=0.55;b.fillStyle=th.amb[0];
  for(let i=0;i<26;i++){b.beginPath();b.arc(R()*w,R()*h,1.2+R()*2,0,7);b.fill()}
  // marca d'água sutil do chefe no topo
  const bim=IMG[BOSS[tn][0]];
  if(bim){b.globalAlpha=0.2;const bh=h*0.34,bw=bim.width*(bh/bim.height);b.drawImage(bim,w*0.5-bw/2,h*0.01,bw,bh)}
  b.globalAlpha=1;
  if(curHard){const hg=b.createRadialGradient(w/2,h/2,h*0.15,w/2,h/2,w*0.75);hg.addColorStop(0,"#0000");hg.addColorStop(1,"#7a0e1d77");b.fillStyle=hg;b.fillRect(0,0,w,h)}
  const vg=b.createLinearGradient(0,0,0,h);vg.addColorStop(0,"#0005");vg.addColorStop(0.5,"#0000");vg.addColorStop(1,"#0007");b.fillStyle=vg;b.fillRect(0,0,w,h);
}
function switchRealm(next,dir){
  if(next<0||next>REALMS.length||next===curRealm)return;
  curRealm=next;if(curHard&&(curRealm>=REALMS.length||!realmDone(curRealm)))curHard=false;
  const st=$("isleStage"),map=$("rMap");
  if(st){st.classList.remove("slideL","slideR");void st.offsetWidth;if(dir)st.classList.add(dir>0?"slideL":"slideR")}
  if(map){map.classList.remove("slideL","slideR");void map.offsetWidth;if(dir)map.classList.add(dir>0?"slideL":"slideR")}
  sfx("summon");renderRealmMap();
}
function openRealmMap(){
  if(curRealm>=REALMS.length)return;
  if(!isStageOpen(curRealm,1,false)){
    sfx("no");hToast("Libera ao vencer a fase 10 de "+REALMS[curRealm-1].n);return;
  }
  const ov=$("rMapOv");if(!ov)return;
  ov.classList.add("on");
  renderRealmMap();
}
function closeRealmMap(){
  const ov=$("rMapOv");if(ov)ov.classList.remove("on");
}
function renderRealmMap(){
  initRealm();
  const isFenda=curRealm>=REALMS.length;
  if(curHard&&(isFenda||!realmDone(curRealm)))curHard=false;
  const rm=isFenda?null:REALMS[curRealm];
  const thKey=isFenda?"endless":rm.th;
  const done=!isFenda&&realmDone(curRealm);
  const rOpen=isFenda?realmDone(5):isStageOpen(curRealm,1,false);
  const titleTxt=isFenda?"∞ Fenda Sem Fim":((curRealm+1)+". "+rm.n);
  if($("rTitle"))$("rTitle").textContent=titleTxt;
  if($("rMapTitle"))$("rMapTitle").textContent=titleTxt;
  if($("rPrev"))$("rPrev").disabled=curRealm<=0;if($("rNext"))$("rNext").disabled=curRealm>=REALMS.length;

  const syncHardBtn=hb=>{
    if(!hb)return;
    hb.hidden=isFenda;
    hb.disabled=!done;hb.classList.toggle("on",curHard);hb.setAttribute("aria-pressed",curHard);
    hb.textContent=curHard?"Difícil":done?"Normal":"Difícil 🔒";
  };
  syncHardBtn($("rHard"));syncHardBtn($("rMapHard"));

  const dots=$("rDots");
  if(dots){
    dots.textContent="";
    for(let i=0;i<=REALMS.length;i++){
      const d=document.createElement("button");
      const openI=i<REALMS.length?isStageOpen(i,1,false):realmDone(5);
      d.className=(i===curRealm?"on":"")+(openI?"":" lk")+(i===REALMS.length?" fenda":"");
      d.setAttribute("aria-label",i<REALMS.length?REALMS[i].n:"Fenda Sem Fim");
      d.onclick=()=>switchRealm(i,i>curRealm?1:-1);
      dots.appendChild(d);
    }
  }

  // Ilha flutuante na home (7B)
  const iCard=$("isleCard"),iImg=$("isleImg"),iFb=$("isleFb"),iLock=$("isleLock"),iLockTxt=$("isleLockTxt"),iHint=$("isleHint");
  if(iCard&&iImg&&iFb){
    iCard.classList.toggle("locked",!rOpen);
    iCard.classList.toggle("fenda",isFenda);
    iCard.setAttribute("aria-label",titleTxt+(rOpen?" (toque para abrir)":" (bloqueado)"));
    const isleKey=(typeof ISLE!=="undefined"&&ISLE[thKey])||("ilha_"+thKey);
    const showFb=()=>{
      iImg.hidden=true;iFb.hidden=false;
      const fbUrl=(!isFenda&&MAPBG[rm.th])?MAPBG[rm.th]:"img/b_abyss.png";
      iFb.style.backgroundImage=`url("${fbUrl}")`;
    };
    // Tenta a imagem mesmo fora de UIART_FILES (lista pode estar velha no cache); a reserva só entra se falhar de verdade
    if(UIART[isleKey]&&UIART[isleKey].src&&!(typeof UIIMG_MISS!=="undefined"&&UIIMG_MISS[isleKey])){
      iFb.hidden=true;iImg.hidden=false;
      iImg.onerror=()=>{if(typeof _uiArtMarkMissing==="function")_uiArtMarkMissing(isleKey);showFb()};
      iImg.src=UIART[isleKey].src;
      iImg.alt=titleTxt;
    }else{
      if(typeof _uiArtMarkMissing==="function")_uiArtMarkMissing(isleKey);
      showFb();
    }
    if(iLock&&iLockTxt){
      iLock.hidden=rOpen;
      if(!rOpen){
        const prevNm=isFenda?REALMS[5].n:(curRealm>0?REALMS[curRealm-1].n:REALMS[0].n);
        iLockTxt.textContent="Libera ao vencer a fase 10 de "+prevNm;
      }
    }
    if(iHint){
      if(!rOpen)iHint.textContent="Deslize para ver outros reinos";
      else if(isFenda)iHint.textContent="Ondas sem fim"+(P.best?" · recorde: onda "+P.best:" · toque para jogar");
      else iHint.textContent="Toque na ilha para abrir as 10 fases";
    }
    iCard.onclick=()=>{
      if(mapSwiped)return;
      if(!rOpen){
        const prevNm=isFenda?REALMS[5].n:REALMS[curRealm-1].n;
        sfx("no");hToast("Libera ao vencer a fase 10 de "+prevNm);return;
      }
      if(isFenda){if(typeof pvpOn==="function"&&pvpOn()){openPvpMenu();return}startPhase({endless:true});return}
      openRealmMap();
    };
  }
  if(window.MENUFX&&window.MENUFX.on&&typeof window.MENUFX.isle==="function")window.MENUFX.isle(thKey);

  const rBar=$("rBar");
  if(rBar)rBar.hidden=isFenda;
  if(isFenda){
    closeRealmMap();
    return;
  }

  const map=$("rMap");map.classList.toggle("hard",curHard);
  const tag=$("rTag");tag.className="rTag"+(curHard?" hard":"");
  tag.textContent=curHard?"Modo Difícil · Vida ×1,8 · Recomp. ×2 · +1 gema":rOpen?("Reino "+(curRealm+1)+"/6 · escolha uma fase"):"Conclua o reino anterior";
  drawRealmBg();
  const stage=$("rStage"),useMapImg=stage&&stage.classList.contains("hasImg");
  const pts=useMapImg?(MAPNODES[rm.th]||MAPNODES.forest).map(([x,y])=>[x*100,y*100]):NODES;
  // caminho sinuoso SVG ligando os 10 medalhões
  const svg=$("rPath");svg.textContent="";
  let dPath="M "+pts[0][0]+" "+pts[0][1];
  for(let i=0;i<pts.length-1;i++){
    const a=pts[i],c=pts[i+1],mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;
    const cx1=(a[0]+mx)/2,cy1=a[1],cx2=(mx+c[0])/2,cy2=c[1];
    dPath+=` C ${cx1} ${cy1}, ${cx2} ${cy2}, ${c[0]} ${c[1]}`;
  }
  const ns="http://www.w3.org/2000/svg";
  const pOut=document.createElementNS(ns,"path");pOut.setAttribute("d",dPath);pOut.setAttribute("fill","none");pOut.setAttribute("stroke","#000000aa");pOut.setAttribute("stroke-width","6");pOut.setAttribute("vector-effect","non-scaling-stroke");pOut.setAttribute("stroke-linecap","round");
  const pIn=document.createElementNS(ns,"path");pIn.setAttribute("d",dPath);pIn.setAttribute("fill","none");pIn.setAttribute("stroke",curHard?"#ff7a5cbb":"#e4b548bb");pIn.setAttribute("stroke-width","3");pIn.setAttribute("vector-effect","non-scaling-stroke");pIn.setAttribute("stroke-dasharray","8 7");pIn.setAttribute("stroke-linecap","round");
  svg.append(pOut,pIn);
  // 10 medalhões
  const nodes=$("rNodes");nodes.textContent="";
  let nextS=0;for(let s=1;s<=10;s++)if(isStageOpen(curRealm,s,curHard)&&stageStars(curRealm,s,curHard)===0){nextS=s;break}
  for(let s=1;s<=10;s++){
    const open=isStageOpen(curRealm,s,curHard),st2=stageStars(curRealm,s,curHard),tp=stageType(s),info=ST_INFO[tp],[nx,ny]=pts[s-1];
    const btn=document.createElement("button");
    btn.className="mnode "+tp+(st2>0?" done":"")+(open?"":" lock")+(s===nextS?" next":"");
    btn.style.left=nx+"%";btn.style.top=ny+"%";
    btn.setAttribute("aria-label",rm.n+" fase "+s+" ("+info.n+")");
    const med=document.createElement("div");med.className="med";
    if(tp==="boss"){med.innerHTML="<span>☠</span><small>10</small>"}
    else if(info.ico){med.innerHTML="<span>"+s+"</span><small>"+info.ico+"</small>"}
    else med.textContent=String(s);
    const ms=document.createElement("div");ms.className="ms";
    for(let k=0;k<3;k++){const sp=document.createElement(k<st2?"span":"s");sp.textContent="★";ms.appendChild(sp)}
    btn.append(med,ms);
    btn.onclick=()=>{if(mapSwiped)return;if(!open){sfx("no");hToast("Conclua a fase anterior primeiro");return}openPre(curRealm,s,curHard)};
    nodes.appendChild(btn);
  }
  // rola suavemente para centralizar o próximo nó no mapa rolável
  if(useMapImg&&!DEBUG_NODES){
    const focusS=nextS||1,fy=pts[focusS-1][1]/100;
    requestAnimationFrame(()=>{const sh=stage.clientHeight,vh=map.clientHeight;if(sh>vh)map.scrollTop=Math.max(0,Math.min(sh-vh,fy*sh-vh*0.55))});
  }
  if(DEBUG_NODES){const dbg=$("rDbg");dbg.classList.add("on");if(!dbg.textContent)dbg.textContent="DEBUG ?nodes=1 ("+rm.th+"): toque no mapa para ver [x, y]"}
  // barra de estrelas do reino e baús 10/20/30
  const tot=realmStars(curRealm);
  $("rStars").textContent="★ "+tot+"/30";
  $("rProg").style.width=Math.min(100,Math.round(tot/30*100))+"%";
  const rc=$("rChests");rc.textContent="";
  for(const[needSt,ct]of REALM_CHESTS){
    const ck=curRealm+"_"+needSt,got=!!P.rChests[ck],ready=!got&&tot>=needSt;
    const b=document.createElement("button");
    b.className="rCh"+(ready?" ready":got?" got":"");
    b.append(drawChest(ct,18),got?"✓":needSt+"★");
    b.title=CHESTS[ct].n+" ("+needSt+" estrelas)";
    b.onclick=()=>{
      if(got){hToast("Baú já resgatado");return}
      if(!ready){sfx("no");hToast("Alcance "+needSt+" estrelas neste reino ("+tot+"/"+needSt+")");return}
      P.rChests[ck]=1;const rr=grantChest(ct);persist();sfx("discover");
      hToast(chestToast(ct,rr));renderHome();
    };
    rc.appendChild(b);
  }
}
function openPre(r,s,hard){
  preSpec={r,s,hard:!!hard,endless:false};
  const ph=makeStage(r,s,hard),info=ST_INFO[ph.type],prevSt=stageStars(r,s,hard);
  $("preTitle").textContent=ph.rn+" · Fase "+s;
  const tg=$("preTags");tg.textContent="";
  const addChip=(txt,col)=>{const sp=document.createElement("span");sp.className="chip";sp.textContent=txt;if(col)sp.style.borderColor=col;tg.appendChild(sp)};
  addChip((info.ico?info.ico+" ":"")+info.n,info.c);
  if(hard)addChip("Modo Difícil (vida ×1,8)","#ff7a5c");
  addChip("Dificuldade ×"+ph.hpFactor.toFixed(2));
  const pm=$("preMod");
  if(ph.affix){pm.hidden=false;pm.innerHTML="<b>Elite · "+ph.affix.n+":</b> "+ph.affix.desc+". Recompensas em moedas e XP dobradas (×2)."}
  else if(ph.chal){pm.hidden=false;pm.innerHTML="<b>Desafio · "+ph.chal.n+":</b> "+ph.chal.d}
  else if(ph.type==="treasure"){pm.hidden=false;pm.innerHTML="<b>Tesouro:</b> ondas curtas com inimigos valiosos e o <b>triplo de moedas (×3)</b>."}
  else if(ph.type==="boss"){pm.hidden=false;pm.innerHTML="<b>Chefe do Reino:</b> "+BOSS[ph.th][1]+" aparece na onda 10"+(!P.bosses[ph.th]?" · +15 gemas na 1ª vitória!":".")}
  else if(hard){pm.hidden=false;pm.innerHTML="<b>Modo Difícil:</b> inimigos com vida ×1,8 · recompensas ×2 e +1 gema por vitória."}
  else pm.hidden=true;
  $("preWaves").textContent=ph.waves+" ondas";
  const pf=$("preFoes");
  const drawPreFoes=()=>{
    pf.textContent="";
    for(const k of predictedFoes(ph)){
      const el=document.createElement("div");el.className="pFoe"+(k==="boss"?" boss":"");
      const nm=k==="boss"?BOSS[ph.th][1]:enemyName(k,ph.th);
      el.append(foeIcon(k,ph.th,24),nm);pf.appendChild(el);
    }
  };
  drawPreFoes();
  loadRealmEnemies(ph.th,()=>{if(preSpec&&!preSpec.endless&&preSpec.r===r&&preSpec.s===s&&preSpec.hard===!!hard&&$("pre").classList.contains("on"))drawPreFoes()});
  const po=$("preObjs");po.textContent="";
  const objs=["Vencer a fase","Manter a muralha acima de 70%",ph.star3.t];
  objs.forEach((txt,idx)=>{
    const row=document.createElement("div");const doneObj=prevSt>idx;
    row.className="pObj"+(doneObj?" ok":"");
    const ic=document.createElement("span");ic.className="stI"+(doneObj?"":" off");ic.textContent=doneObj?"★":"☆";
    row.append(ic,txt);po.appendChild(row);
  });
  const pr=$("preRew");pr.textContent="";
  const eMult=ph.type==="elite"?2:1,hMult=hard?2:1,cMult=ph.type==="treasure"?3:eMult,first=!prevSt;
  const estCoins=Math.round((10*ph.waves+90)*cMult*hMult);
  const estXp=Math.round(((5+2*r)*ph.waves+(40+20*r+30)*(first?1:0.5))*eMult*hMult);
  const addRew=(txt,col)=>{const sp=document.createElement("span");sp.className="chip";sp.textContent=txt;if(col)sp.style.borderColor=col;pr.appendChild(sp)};
  addRew("Até "+estCoins+" moedas","#e4b548");
  addRew("~"+estXp+" XP");
  {const nO=bagUntil("o");addRew(first&&ph.type==="boss"?(r>=5?"Baú Lendário garantido":"Baú de Ouro garantido"):"1 baú"+(nO===1?" (próximo é Ouro!)":""),"#e4b548");
   altarTick();if(altarList().length>=ALTAR_SLOTS)addRew("Altar cheio","#d0604a")}
  if(prevSt<3)addRew("3★: +5 gemas","#c07bff");
  if(ph.type==="boss"&&!P.bosses[ph.th])addRew("1ª vez chefe: +15 gemas","#c07bff");
  if(hard)addRew("Vitória Difícil: +1 gema","#ff7a5c");
  const renderPreDeck=()=>{
    syncActiveDeck();
    const tabs=$("preDeckTabs");tabs.textContent="";
    for(let i=0;i<3;i++){
      const d=P.decks[i],b=document.createElement("button");b.className="dkTab";
      b.setAttribute("aria-selected",i===P.activeDeck);
      const sp=document.createElement("span");sp.textContent=d.name;
      const sm=document.createElement("small");sm.textContent=d.cards.length+"/6";
      b.append(sp,sm);
      b.onclick=()=>{if(P.activeDeck===i)return;setActiveDeck(i);persist();sfx("summon");renderPreDeck();renderHeroes()};
      tabs.appendChild(b);
    }
    const dk=$("preDeck");dk.textContent="";
    for(let i=0;i<6;i++){
      const id=P.deck[i],sl=document.createElement("div");sl.className="pSlot";
      if(id){sl.style.borderColor=SCH[C[id].s].c;sl.appendChild(icon(C[id],36))}
      dk.appendChild(sl);
    }
    const nSch=deckSchools();
    $("preSch").textContent=P.deck.length+"/6 · "+nSch+(nSch===1?" escola":" escolas");
    const emptyDeck=!P.deck.length;
    const badDeck=!!(ph.chal&&ph.chal.k==="twoSch"&&nSch>2);
    const warn=$("preWarn");
    if(emptyDeck){warn.hidden=false;warn.textContent="Este deck está vazio. Selecione outro deck acima ou toque em Editar deck."}
    else if(badDeck){warn.hidden=false;warn.textContent="Seu deck tem "+nSch+" escolas. Reduza para no máximo 2 escolas ou troque de deck para jogar."}
    else warn.hidden=true;
    $("prePlay").disabled=emptyDeck||badDeck;
  };
  renderPreDeck();
  const pb=$("prePlay");
  pb.onclick=()=>{if(pb.disabled)return;$("pre").classList.remove("on");startPhase(preSpec)};
  $("pre").classList.add("on");
}
$("preClose").onclick=()=>$("pre").classList.remove("on");
$("pre").onclick=e=>{if(e.target===$("pre"))$("pre").classList.remove("on")};
$("preEdit").onclick=()=>{$("pre").classList.remove("on");setTab("H")};
if($("rPrev"))$("rPrev").onclick=()=>switchRealm(curRealm-1,-1);
if($("rNext"))$("rNext").onclick=()=>switchRealm(curRealm+1,1);
const _toggleHard=()=>{if(curRealm>=REALMS.length||!realmDone(curRealm))return;curHard=!curHard;sfx("summon");renderRealmMap()};
if($("rHard"))$("rHard").onclick=_toggleHard;
if($("rMapHard"))$("rMapHard").onclick=_toggleHard;
if($("rMapBack"))$("rMapBack").onclick=closeRealmMap;
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeRealmMap()});
(()=>{
  const bindSwipe=el=>{
    if(!el)return;
    let sx=0,sy=0,down=false;
    el.addEventListener("pointerdown",e=>{sx=e.clientX;sy=e.clientY;down=true;mapSwiped=false});
    el.addEventListener("pointermove",e=>{if(!down)return;if(Math.abs(e.clientX-sx)>18&&Math.abs(e.clientX-sx)>Math.abs(e.clientY-sy))mapSwiped=true});
    el.addEventListener("pointerup",e=>{
      if(!down)return;down=false;
      const dx=e.clientX-sx,dy=e.clientY-sy;
      if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4){
        mapSwiped=true;
        if(dx<0)switchRealm(curRealm+1,1);else switchRealm(curRealm-1,-1);
        setTimeout(()=>{mapSwiped=false},80);
      }else setTimeout(()=>{mapSwiped=false},20);
    });
    el.addEventListener("pointercancel",()=>{down=false;mapSwiped=false});
  };
  bindSwipe($("isleStage"));
  bindSwipe($("rMap"));
  const stage=$("rStage");
  if(DEBUG_NODES&&stage){
    stage.addEventListener("click",e=>{
      if(mapSwiped)return;
      const r=stage.getBoundingClientRect();
      const rx=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
      const ry=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
      const txt=`[${rx.toFixed(3)}, ${ry.toFixed(3)}]`;
      const dbg=$("rDbg");dbg.classList.add("on");dbg.textContent=REALMS[curRealm].th+" → "+txt;
      const old=stage.querySelector(".dbgPin");if(old)old.remove();
      const pin=document.createElement("div");pin.className="dbgPin";pin.style.left=(rx*100)+"%";pin.style.top=(ry*100)+"%";stage.appendChild(pin);
      console.log("MAPNODES."+REALMS[curRealm].th,txt);
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).catch(()=>{});
      hToast("Coordenada copiada: "+txt);
    });
  }
})();
window.addEventListener("resize",()=>{if(document.body.classList.contains("home")&&$("home").dataset.tab==="F")drawRealmBg()});
document.addEventListener("keydown",e=>{
  if(!document.body.classList.contains("home")||$("home").dataset.tab!=="F")return;
  if(document.querySelector(".sheet.on"))return;
  if(e.key==="ArrowLeft")switchRealm(curRealm-1,-1);
  else if(e.key==="ArrowRight")switchRealm(curRealm+1,1);
});
