const CFG_VID_LBL={always:"Sempre",first:"Só na primeira vez",off:"Desativadas"};
const CFG_INTRO_LBL={always:"Sempre",first:"Só na primeira vez",off:"Nunca"};
// Qualidade de efeitos editável: trail = cópias do rastro, part = fração de partículas, shake = força do tremor, max = limite no pool
const FXQ_CFG={
  alto:{n:"Alto",trail:3,part:1,shake:1,max:120},
  medio:{n:"Médio",trail:1,part:0.75,shake:0.6,max:90},
  baixo:{n:"Baixo",trail:0,part:0.5,shake:0,max:60}
};
let FXQ=FXQ_CFG.alto;
function applyFxq(){FXQ=FXQ_CFG[getCfg().fxq]||FXQ_CFG.alto;document.body.classList.toggle("fx-low",getCfg().fxq==="baixo");if(typeof gyroSync==="function")gyroSync();if(window.PIXICORE)window.PIXICORE.sync()}
function syncCfgUI(){
  const cf=getCfg();applyFxq();
  const it=$("cfgIntroTxt");if(it)it.textContent=CFG_INTRO_LBL[cf.introVid]||"Só na primeira vez";
  document.querySelectorAll("#cfgIntroSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.iv===cf.introVid));
  const t=$("cfgVidTxt");if(t)t.textContent=CFG_VID_LBL[cf.godVid]||"Só na primeira vez";
  document.querySelectorAll("#cfgVidSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.gv===cf.godVid));
  const ft=$("cfgFxTxt");if(ft)ft.textContent=FXQ.n;
  document.querySelectorAll("#cfgFxSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.fq===cf.fxq));
  const gt=$("cfgGyroTxt");if(gt)gt.textContent=cf.gyro?"Ligado":"Desligado";
  document.querySelectorAll("#cfgGyroSeg button").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.gy==="on")===!!cf.gyro));
  const vr=$("cfgVol"),vt=$("cfgVolTxt"),mr=$("cfgMusVol"),mt=$("cfgMusVolTxt");
  if(vr)vr.value=String(Math.round(cf.sfxVol*100));
  if(vt)vt.textContent=Math.round(cf.sfxVol*100)+"%";
  if(mr)mr.value=String(Math.round(cf.musicVol*100));
  if(mt)mt.textContent=Math.round(cf.musicVol*100)+"%";
  applyAudioVol();
  const cs=$("cfgSound");if(cs){cs.setAttribute("aria-pressed",!muted);cs.textContent="";if(typeof uiIcoEl==="function")cs.appendChild(uiIcoEl(muted?"ico_mudo":"ico_som","cfgSoundIco"));cs.append(muted?" Som: Mudo":" Som: Ligado")}
  const bk=getBackup(),bki=$("cfgBkInfo"),bkb=$("cfgRestoreBk");
  if(bki&&bkb){
    if(bk){
      const sm=saveSummary(bk.data,bk.savedAt);
      bki.textContent="Backup disponível: Nível "+sm.lv+" · ★ "+sm.st+" · "+sm.date;
      bkb.disabled=false;
    }else{
      bki.textContent="Nenhum backup salvo ainda.";
      bkb.disabled=true;
    }
  }
  if(typeof refreshCfgAssetsInfo==="function")refreshCfgAssetsInfo();
}
function openCfg(){syncCfgUI();$("cfg").classList.add("on")}
$("hCfg").onclick=openCfg;
$("bCfg").onclick=()=>{$("pause").classList.remove("on");openCfg()};
$("cfgClose").onclick=()=>$("cfg").classList.remove("on");
$("cfg").onclick=e=>{if(e.target===$("cfg"))$("cfg").classList.remove("on")};
document.querySelectorAll("#cfgIntroSeg button").forEach(b=>{
  b.onclick=()=>{getCfg().introVid=b.dataset.iv;persist();syncCfgUI();sfx("summon")};
});
$("cfgRestoreBk").onclick=()=>{
  const bk=getBackup();if(!bk)return;
  const sm=saveSummary(bk.data,bk.savedAt);
  if(!confirm("Restaurar backup (Nível "+sm.lv+", ★ "+sm.st+", "+sm.date+")? Seu progresso atual será guardado como novo backup."))return;
  replaceLocalSave(bk.data,Date.now(),"restore");
  cloudDirty=true;syncCloudNow(true);
  sfx("discover");hToast("Backup restaurado!");
};
document.querySelectorAll("#cfgVidSeg button").forEach(b=>{
  b.onclick=()=>{getCfg().godVid=b.dataset.gv;persist();syncCfgUI();sfx("summon")};
});
document.querySelectorAll("#cfgFxSeg button").forEach(b=>{
  b.onclick=()=>{getCfg().fxq=b.dataset.fq;applyFxq();persist();syncCfgUI();sfx("summon")};
});
document.querySelectorAll("#cfgGyroSeg button").forEach(b=>{
  b.onclick=()=>{
    const on=b.dataset.gy==="on";
    getCfg().gyro=on;
    persist();syncCfgUI();sfx("summon");
    if(on&&typeof gyroNeedsIosPerm==="function"&&gyroNeedsIosPerm())gyroRequestPerm();
    else if(typeof gyroSync==="function")gyroSync();
  };
});
$("cfgVol").oninput=e=>{getCfg().sfxVol=Math.max(0,Math.min(1,Number(e.target.value)/100));applyAudioVol();persist();syncCfgUI()};
$("cfgMusVol").oninput=e=>{getCfg().musicVol=Math.max(0,Math.min(1,Number(e.target.value)/100));applyAudioVol();persist();syncCfgUI()};
$("cfgSound").onclick=toggleSound;
syncCfgUI();

