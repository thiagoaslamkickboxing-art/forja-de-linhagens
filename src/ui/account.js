/* ================= fluxo inicial, intro, login e conta ================= */
function waitCloudReady(timeoutMs){
  return new Promise(res=>{
    let done=false;
    const finish=val=>{if(done)return;done=true;res(val)};
    const tm=setTimeout(()=>finish(null),timeoutMs||3500);
    const attach=cl=>{
      if(!cl||!cl.ready){clearTimeout(tm);finish(null);return}
      cl.ready.then(v=>{clearTimeout(tm);finish(v)}).catch(()=>{clearTimeout(tm);finish(null)});
    };
    if(window.CLOUD)attach(window.CLOUD);
    else window.addEventListener("forja-cloud-ready",e=>attach(e.detail),{once:true});
  });
}
function renderAvatar(el,user){
  if(!el)return;
  el.textContent="";
  if(user&&user.photoURL){
    const img=document.createElement("img");img.src=user.photoURL;img.alt="";img.referrerPolicy="no-referrer";
    img.onerror=()=>{el.textContent="⚔"};
    el.appendChild(img);
  }else{
    el.textContent=user&&!user.isAnonymous?(user.displayName||"J").charAt(0).toUpperCase():"⚔";
  }
}
function updateTitleUserUI(){
  const u=window.CLOUD?window.CLOUD.getUser():null;
  const nm=u?(u.displayName||(u.isAnonymous?"Convidado":"Jogador")):"Convidado (offline)";
  const elNm=$("tmName");if(elNm)elNm.textContent=nm;
  const elSub=$("tmSub");if(elSub)elSub.textContent="Nível "+plvl()+" · ★ "+totalStarsOf(P);
  renderAvatar($("tmAvatar"),u);
  const aNm=$("acctName");if(aNm)aNm.textContent=nm;
  renderAvatar($("acctAv"),u);
  const aSt=$("acctStatus");
  if(aSt){
    if(!u)aSt.textContent="Modo offline local (sem sessão na nuvem)";
    else if(u.isAnonymous)aSt.textContent="Convidado (anônimo) · uid "+u.uid.slice(0,8)+"…";
    else aSt.textContent="Conta Google conectada · uid "+u.uid.slice(0,8)+"…";
  }
  const gw=$("acctGuestWarn"),bl=$("bLinkGoogle");
  const isGuest=!u||u.isAnonymous;
  if(gw)gw.hidden=!isGuest;
  if(bl)bl.hidden=!isGuest;
}
function openTitleMenu(){
  G=null;sel=null;
  document.body.className="title";
  applyMenuTabBg("");
  showMenuBg(true);
  updateTitleUserUI();
  setCloudBadge(cloudState);
  if(window.AUDIO)window.AUDIO.playMusic("m_titulo",1.2);
  if(typeof maybeShowDlSuggest==="function")maybeShowDlSuggest();
}
function openLoginScreen(msg){
  G=null;sel=null;
  document.body.className="login";
  applyMenuTabBg("");
  showMenuBg(true);
  if(window.AUDIO)window.AUDIO.playMusic("m_titulo",1.2);
  if($("loginMsg"))$("loginMsg").textContent=msg||"";
}
function openSaveConflict(localObj,localMs,cloudObj,cloudMs){
  return new Promise(resolve=>{
    const ls=saveSummary(localObj,localMs),cs=saveSummary(cloudObj,cloudMs);
    $("cfLocalStats").textContent="Nível "+ls.lv+" · ★ "+ls.st+" estrelas · "+ls.hs+" heróis";
    $("cfLocalDate").textContent="Atualizado em: "+ls.date;
    $("cfCloudStats").textContent="Nível "+cs.lv+" · ★ "+cs.st+" estrelas · "+cs.hs+" heróis";
    $("cfCloudDate").textContent="Atualizado em: "+cs.date;
    const ov=$("saveConflict");
    const choose=pick=>{
      ov.classList.remove("on");
      $("cfPickLocal").onclick=null;$("cfPickCloud").onclick=null;
      resolve(pick);
    };
    $("cfPickLocal").onclick=()=>choose("local");
    $("cfPickCloud").onclick=()=>choose("cloud");
    ov.classList.add("on");
  });
}
function hasRealProgress(sv){
  if(!sv)return false;
  return (Number(sv.xp)||0)>0||totalStarsOf(sv)>0||(sv.st&&(sv.st.wins||0)>0)||Object.keys(sv.heroes||{}).length>4;
}
async function syncAfterAuth(user,askConflict){
  if(!user||!window.CLOUD||!navigator.onLine){setCloudBadge("off");updateTitleUserUI();return}
  setCloudBadge("sync");
  try{
    const remote=await window.CLOUD.loadSave(user.uid);
    if(remote&&remote.exists&&remote.data){
      if(askConflict&&hasRealProgress(P)){
        const choice=await openSaveConflict(P,localUpdatedAtMs,remote.data,remote.updatedAtMs);
        if(choice==="cloud"){
          replaceLocalSave(remote.data,remote.updatedAtMs,"conflito-google");
          lastCloudSyncMs=Date.now();cloudDirty=false;setCloudBadge("ok");
        }else{
          saveBackup(remote.data,"conflito-google-nuvem");
          cloudDirty=true;await syncCloudNow(true);
        }
      }else if(remote.updatedAtMs>(localUpdatedAtMs||0)+1500||(!hasRealProgress(P)&&hasRealProgress(remote.data))){
        replaceLocalSave(remote.data,remote.updatedAtMs,"sync-nuvem-mais-nova");
        lastCloudSyncMs=Date.now();cloudDirty=false;setCloudBadge("ok");
      }else{
        if(remote.data&&JSON.stringify(remote.data)!==JSON.stringify(P))saveBackup(remote.data,"sync-local-mais-novo");
        cloudDirty=true;await syncCloudNow(true);
      }
    }else{
      if(askConflict&&hasExistingDeviceSave()){
        const choice=await openGuestChoice();
        if(choice==="reset")resetToFreshSave("google-novo-comecar-do-zero");
      }
      cloudDirty=true;await syncCloudNow(true);
    }
  }catch(e){
    setCloudBadge("off");
  }
  updateTitleUserUI();
}
function shouldPlayIntro(){
  const mode=getCfg().introVid||"first";
  if(mode==="off")return false;
  if(mode==="always")return true;
  try{return !localStorage.getItem(LS_INTRO)}catch(e){return true}
}
function playIntroVideo(onDone){
  if(!shouldPlayIntro()){onDone();return}
  const ov=$("introVidOv"),ve=$("introVidEl"),skip=$("introVidSkip");
  if(!ov||!ve){onDone();return}
  let finished=false,skipT=0,loadT=0,started=false;
  const done=()=>{
    if(finished)return;
    finished=true;
    clearTimeout(skipT);clearTimeout(loadT);
    ve.onended=null;ve.onerror=null;ve.onplaying=null;skip.onclick=null;
    try{ve.pause();ve.removeAttribute("src");ve.load()}catch(e){}
    skip.classList.remove("show");ov.classList.remove("on");
    try{localStorage.setItem(LS_INTRO,"1")}catch(e){}
    onDone();
  };
  skip.classList.remove("show");
  ov.classList.add("on");
  ve.muted=!!muted;
  ve.volume=muted?0:Math.max(0,Math.min(1,getCfg().sfxVol));
  ve.currentTime=0;
  ve.src="videos/intro.mp4";
  ve.onplaying=()=>{started=true;clearTimeout(loadT)};
  ve.onended=done;
  ve.onerror=done;
  skip.onclick=e=>{e.stopPropagation();done()};
  skipT=setTimeout(()=>{if(!finished)skip.classList.add("show")},1000);
  loadT=setTimeout(()=>{if(!finished&&!started)done()},3500);
  try{
    const pr=ve.play();
    if(pr&&typeof pr.catch==="function")pr.catch(done);
  }catch(e){done()}
}
async function proceedAfterIntro(){
  const res=await waitCloudReady(3500);
  const cl=window.CLOUD;
  const redir=cl&&cl.consumeRedirectEvent?cl.consumeRedirectEvent():null;
  let user=cl?cl.getUser():null;
  if(redir&&redir.type==="credential-in-use"&&redir.user){
    await syncAfterAuth(redir.user,true);
    openTitleMenu();return;
  }
  if(redir&&redir.type==="redirect-ok"&&redir.user){
    await syncAfterAuth(redir.user,true);
    openTitleMenu();return;
  }
  if(user){
    try{localStorage.removeItem(LS_LOGOUT)}catch(e){}
    await syncAfterAuth(user,false);
    openTitleMenu();return;
  }
  // Migração: quem já joga (save local existente) entra automaticamente como convidado sem perder nada
  let explicitLogout=false;
  try{explicitLogout=!!localStorage.getItem(LS_LOGOUT)}catch(e){}
  if(hadExistingLocalSave&&!explicitLogout){
    if(cl&&navigator.onLine){
      try{
        user=await cl.signInGuest();
        await syncAfterAuth(user,false);
      }catch(e){setCloudBadge("off")}
    }else{
      setCloudBadge("off");
    }
    openTitleMenu();return;
  }
  openLoginScreen("");
}
let splashTriggered=false;
function onSplashTap(){
  if(splashTriggered||!document.body.classList.contains("splash"))return;
  splashTriggered=true;
  audioOn();
  sfx("summon");
  playIntroVideo(()=>{
    ensureEssentialAssets().then(()=>proceedAfterIntro());
  });
}
$("splashScr").addEventListener("click",onSplashTap);
$("splashScr").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSplashTap()}});

$("bLoginGoogle").onclick=async()=>{
  const btn=$("bLoginGoogle"),msg=$("loginMsg");
  if(!window.CLOUD){msg.textContent="Serviço de login indisponível offline. Entre como convidado.";return}
  btn.disabled=true;msg.textContent="Conectando com o Google...";
  try{
    const out=await window.CLOUD.signInGoogle();
    if(out.redirected)return;
    try{localStorage.removeItem(LS_LOGOUT)}catch(e){}
    await syncAfterAuth(out.user,true);
    openTitleMenu();
  }catch(err){
    const code=err&&err.code?err.code:"";
    msg.textContent=code==="auth/popup-closed-by-user"?"Login cancelado.":("Falha ao entrar com Google ("+(code||"erro")+").");
  }finally{btn.disabled=false}
};
function openGuestChoice(){
  return new Promise(resolve=>{
    const sm=saveSummary(P,localUpdatedAtMs);
    const schs=[...unlockedSchools()].map(s=>SCH[s]?SCH[s].n:s).join(", ");
    $("gcStats").textContent="Nível "+sm.lv+" · ★ "+sm.st+" estrelas · "+sm.hs+" heróis · Escolas: "+schs;
    $("gcDate").textContent="Salvo neste aparelho em: "+sm.date;
    const ov=$("guestChoice");
    const done=val=>{
      ov.classList.remove("on");
      $("gcKeep").onclick=null;$("gcReset").onclick=null;$("gcClose").onclick=null;
      resolve(val);
    };
    $("gcKeep").onclick=()=>done("keep");
    $("gcReset").onclick=()=>{
      if(!confirm("Tem certeza que deseja começar do zero no Reino 1 (escolas Natureza + Luz)? O progresso atual será guardado no backup local."))return;
      done("reset");
    };
    $("gcClose").onclick=()=>done("cancel");
    ov.classList.add("on");
  });
}
function hasExistingDeviceSave(){
  try{if(!localStorage.getItem(LS))return false}catch(e){return false}
  return hasRealProgress(P)||(Array.isArray(P.legacySchools)&&P.legacySchools.length>0)||Object.keys(P.heroes||{}).some(id=>C[id]&&!((REALM_UNLOCK[0]&&REALM_UNLOCK[0].schools)||["N","L"]).includes(C[id].s));
}
$("bLoginGuest").onclick=async()=>{
  const btn=$("bLoginGuest"),msg=$("loginMsg");
  if(hasExistingDeviceSave()){
    const choice=await openGuestChoice();
    if(choice==="cancel")return;
    if(choice==="reset")resetToFreshSave("guest-comecar-do-zero");
  }else{
    resetToFreshSave(null);
  }
  btn.disabled=true;msg.textContent="Entrando como convidado...";
  try{
    try{localStorage.removeItem(LS_LOGOUT)}catch(e){}
    if(window.CLOUD&&navigator.onLine){
      const u=await window.CLOUD.signInGuest();
      await syncAfterAuth(u,false);
    }else{
      setCloudBadge("off");
    }
    openTitleMenu();
  }catch(err){
    setCloudBadge("off");
    openTitleMenu();
  }finally{btn.disabled=false}
};

function openAccount(){
  updateTitleUserUI();
  setCloudBadge(cloudState);
  if($("acctMsg"))$("acctMsg").textContent="";
  $("acct").classList.add("on");
}
$("tmPlay").onclick=()=>{
  sfx("summon");
  if(!P.tut&&!hasRealProgress(P)&&window.TUT){startTutorial();return}
  goHome();
};
$("cfgReplayTut").onclick=()=>{$("cfg").classList.remove("on");sfx("summon");startTutorial()};
$("tutSkip").onclick=()=>{if(window.TUT)window.TUT.skip()};
$("tutEndOk").onclick=()=>{
  $("tutEnd").classList.remove("on");
  const ch=tutEndChest;tutEndChest=false;
  goHome();
  if(typeof cidCenterOn==="function"&&typeof CID_B!=="undefined")cidCenterOn(CID_B.forja.x,true);
  if(ch&&P.chests&&P.chests.m>0)openChest("m"); // fim do tutorial: o baú de recompensa abre na hora
};

