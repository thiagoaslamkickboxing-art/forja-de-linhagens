/* ================= download de pacotes de recursos (Essencial / Completo) ================= */
function currentRealmTheme(){
  let idx=0;
  for(let r=REALMS.length-1;r>=0;r--)if(isStageOpen(r,1,false)){idx=r;break}
  return (REALMS[idx]&&REALMS[idx].th)||"forest";
}
async function ensureEssentialAssets(){
  const A=window.ASSETS;
  if(!A||!navigator.onLine)return;
  const chk=A.canDownloadNow();
  if(!chk.ok)return; // Em dados móveis sem permissão ou offline, não trava a abertura
  const st=await A.inspectStatus(currentRealmTheme());
  if(!st.ready||!st.essMissing.length)return;
  const ov=$("essLoadOv"),bar=$("essLoadBar"),mb=$("essLoadMb"),pct=$("essLoadPct"),skip=$("essLoadSkip"),sub=$("essLoadSub");
  if(!ov)return;
  ov.classList.add("on");
  sub.textContent="Baixando "+st.essMissing.length+" arquivos essenciais ("+A.fmtMB(st.essTotal-st.essDone)+")...";
  let skipped=false;
  skip.onclick=()=>{
    skipped=true;
    const j=A.getActiveJob();if(j)j.cancel();
    ov.classList.remove("on");
  };
  await A.downloadPack("essential",{
    currentRealmTheme:currentRealmTheme(),
    onProgress:p=>{
      if(skipped)return;
      if(bar)bar.style.width=p.pct+"%";
      if(mb)mb.textContent=A.fmtMB(p.doneBytes)+" / "+A.fmtMB(p.totalBytes);
      if(pct)pct.textContent=p.pct+"%";
    }
  });
  ov.classList.remove("on");
}
async function refreshCfgAssetsInfo(){
  const A=window.ASSETS;if(!A)return;
  const verEl=$("cfgAssetVer"),infEl=$("cfgAssetInfo");
  const[st,stor]=await Promise.all([A.inspectStatus(currentRealmTheme()),A.getStorageInfo()]);
  if(verEl)verEl.textContent="v"+st.version;
  if(infEl){
    const pct=st.allTotal>0?Math.round(st.allDone/st.allTotal*100):0;
    const used=stor.usage?A.fmtMB(stor.usage):A.fmtMB(st.allDone);
    infEl.textContent="Baixado: "+A.fmtMB(st.allDone)+" / "+A.fmtMB(st.allTotal)+" ("+pct+"%) · Espaço usado: "+used+(stor.persisted?" · Protegido ✓":"");
  }
}
async function maybeShowDlSuggest(){
  const A=window.ASSETS,box=$("tmDlSuggest");
  if(!A||!box)return;
  let seen=false;try{seen=!!localStorage.getItem(A.LS_SUGGEST_SEEN)}catch(e){}
  if(seen){box.hidden=true;return}
  const st=await A.inspectStatus(currentRealmTheme());
  if(!st.ready||!st.allMissing.length){box.hidden=true;return}
  const rem=st.allTotal-st.allDone;
  $("tmDlSugTxt").textContent="Baixe o pacote completo (~"+A.fmtMB(rem)+") no Wi-Fi para vídeos e artes sem espera.";
  box.hidden=false;
}
async function refreshDlModal(){
  const A=window.ASSETS;if(!A)return;
  const[st,stor]=await Promise.all([A.inspectStatus(currentRealmTheme()),A.getStorageInfo()]);
  $("dlAllowMobile").checked=A.getAllowMobile();
  const pct=st.allTotal>0?Math.round(st.allDone/st.allTotal*100):0;
  $("dlSummary").textContent="Baixado: "+A.fmtMB(st.allDone)+" de "+A.fmtMB(st.allTotal)+" ("+pct+"%) · Essencial: "+A.fmtMB(st.essDone)+"/"+A.fmtMB(st.essTotal);
  const qTxt=stor.quota?(" de "+A.fmtMB(stor.quota)):"";
  $("dlStorage").textContent="Espaço usado no aparelho: "+A.fmtMB(stor.usage||st.allDone)+qTxt+(stor.persisted?" · Armazenamento persistente ✓":"");
  $("dlVersion").textContent="Versão dos recursos: v"+st.version;
  $("dlProgBar").style.width=pct+"%";
  $("dlProgMb").textContent=A.fmtMB(st.allDone)+" / "+A.fmtMB(st.allTotal);
  $("dlProgPct").textContent=pct+"%";
  const rem=Math.max(0,st.allTotal-st.allDone);
  const startBtn=$("dlStartAll");
  if(rem<=0){startBtn.textContent="Tudo baixado ✓";startBtn.disabled=true}
  else{startBtn.textContent="Baixar tudo (~"+A.fmtMB(rem)+")";startBtn.disabled=false}
}
function openDlModal(){
  if($("dlMsg"))$("dlMsg").textContent="";
  $("dlModal").classList.add("on");
  refreshDlModal();
}
$("cfgOpenDl").onclick=()=>{$("cfg").classList.remove("on");openDlModal()};
$("tmDlSugGo").onclick=()=>{
  try{localStorage.setItem(window.ASSETS.LS_SUGGEST_SEEN,"1")}catch(e){}
  $("tmDlSuggest").hidden=true;openDlModal();
};
$("tmDlSugNo").onclick=()=>{
  try{localStorage.setItem(window.ASSETS.LS_SUGGEST_SEEN,"1")}catch(e){}
  $("tmDlSuggest").hidden=true;
};
$("dlClose").onclick=()=>$("dlModal").classList.remove("on");
$("dlModal").onclick=e=>{if(e.target===$("dlModal"))$("dlModal").classList.remove("on")};
$("dlAllowMobile").onchange=e=>{if(window.ASSETS)window.ASSETS.setAllowMobile(!!e.target.checked)};
$("dlStartAll").onclick=async()=>{
  const A=window.ASSETS;if(!A)return;
  const msg=$("dlMsg"),startBtn=$("dlStartAll"),pauseBtn=$("dlPause"),cancelBtn=$("dlCancel");
  const chk=A.canDownloadNow();
  if(!chk.ok){
    msg.textContent=chk.reason==="cellular"?"Você está em dados móveis. Conecte ao Wi-Fi ou marque 'Permitir download em dados móveis'.":"Sem conexão com a internet.";
    sfx("no");return;
  }
  msg.textContent="Baixando recursos em lotes de 4...";
  startBtn.disabled=true;pauseBtn.hidden=false;pauseBtn.textContent="Pausar";cancelBtn.hidden=false;
  const res=await A.downloadPack("all",{
    forceManifest:true,
    currentRealmTheme:currentRealmTheme(),
    onProgress:p=>{
      $("dlProgBar").style.width=p.pct+"%";
      $("dlProgMb").textContent=A.fmtMB(p.doneBytes)+" / "+A.fmtMB(p.totalBytes);
      $("dlProgPct").textContent=p.pct+"%";
      if(p.status==="paused")msg.textContent="Download pausado.";
      else if(p.status==="running")msg.textContent="Baixando ("+p.doneFiles+"/"+p.totalFiles+")...";
    }
  });
  pauseBtn.hidden=true;cancelBtn.hidden=true;
  if(res.ok){msg.textContent="Todos os recursos foram baixados! Pronto para jogar offline.";sfx("win")}
  else if(res.reason==="cancelled"){msg.textContent="Download cancelado."}
  else if(res.reason==="partial"){msg.textContent="Concluído com "+res.failed+" falha(s). Toque em Baixar tudo para tentar novamente."}
  else{msg.textContent="Não foi possível concluir o download."}
  await refreshDlModal();
  refreshCfgAssetsInfo();
};
$("dlPause").onclick=()=>{
  const j=window.ASSETS&&window.ASSETS.getActiveJob();if(!j)return;
  if(j.isPaused()){j.resume();$("dlPause").textContent="Pausar"}
  else{j.pause();$("dlPause").textContent="Retomar"}
};
$("dlCancel").onclick=()=>{
  const j=window.ASSETS&&window.ASSETS.getActiveJob();if(j)j.cancel();
};
async function doClearAssets(){
  if(!window.ASSETS)return;
  if(!confirm("Limpar todos os recursos baixados (imagens em cache e vídeos)? Seu progresso (save) será mantido intacto."))return;
  await window.ASSETS.clearDownloadedAssets();
  sfx("no");
  if($("dlMsg"))$("dlMsg").textContent="Recursos baixados removidos. Seu save foi mantido.";
  hToast("Recursos baixados limpos (save mantido).");
  await refreshDlModal();
  refreshCfgAssetsInfo();
}
$("dlClear").onclick=doClearAssets;
$("cfgClearAssets").onclick=doClearAssets;
