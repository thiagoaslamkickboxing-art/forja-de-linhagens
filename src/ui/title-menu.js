$("tmAcct").onclick=()=>{sfx("summon");openAccount()};
$("tmUserBtn").onclick=()=>{sfx("summon");openAccount()};
$("tmCloud").onclick=()=>{sfx("summon");openAccount()};
$("hCloud").onclick=()=>{sfx("summon");openAccount()};
$("hMenuBtn").onclick=()=>{sfx("summon");openTitleMenu()};
$("tmCfg").onclick=()=>{sfx("summon");openCfg()};
$("tmCred").onclick=()=>{sfx("summon");$("credits").classList.add("on")};
$("acctClose").onclick=()=>$("acct").classList.remove("on");
$("acct").onclick=e=>{if(e.target===$("acct"))$("acct").classList.remove("on")};
$("credClose").onclick=()=>$("credits").classList.remove("on");
$("credits").onclick=e=>{if(e.target===$("credits"))$("credits").classList.remove("on")};
$("bSyncNow").onclick=async()=>{
  const msg=$("acctMsg");
  msg.textContent="Sincronizando...";
  const ok=await syncCloudNow(true);
  msg.textContent=ok?"Salvo na nuvem com sucesso!":"Sem conexão ou sem sessão ativa.";
};
$("bLinkGoogle").onclick=async()=>{
  const btn=$("bLinkGoogle"),msg=$("acctMsg");
  if(!window.CLOUD){msg.textContent="Indisponível offline.";return}
  btn.disabled=true;msg.textContent="Vinculando conta Google...";
  try{
    const out=await window.CLOUD.linkGoogle();
    if(out.redirected)return;
    if(out.alreadyInUse){
      await syncAfterAuth(out.user,true);
      msg.textContent="Conta Google conectada!";
    }else{
      cloudDirty=true;
      await syncCloudNow(true);
      updateTitleUserUI();
      msg.textContent="Conta Google vinculada mantendo seu progresso!";
      sfx("win");
    }
  }catch(err){
    const code=err&&err.code?err.code:"";
    msg.textContent=code==="auth/popup-closed-by-user"?"Operação cancelada.":("Não foi possível vincular ("+(code||"erro")+").");
  }finally{btn.disabled=false}
};
$("bLogout").onclick=async()=>{
  const u=window.CLOUD?window.CLOUD.getUser():null;
  const isGuest=!u||u.isAnonymous;
  const txt=isGuest
    ?"Atenção: você está jogando como convidado não vinculado. Ao sair, perderá o acesso ao save na nuvem desta sessão! Deseja realmente sair?"
    :"Deseja sair da sua conta Google? Seu progresso continuará salvo na nuvem.";
  if(!confirm(txt))return;
  if(window.CLOUD){try{await window.CLOUD.logout()}catch(e){}}
  try{localStorage.setItem(LS_LOGOUT,"1")}catch(e){}
  setCloudBadge("off");
  $("acct").classList.remove("on");
  openLoginScreen("Sessão encerrada.");
};

