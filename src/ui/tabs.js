function applyMenuTabBg(tab){
  const tb=$("menuTabBg"),sh=$("menuTabShade");if(!tb||!sh)return;
  if(tab==="F"){tb.classList.remove("on");sh.classList.remove("on");return}
  const url=MENUBG[tab];
  if(!url){tb.classList.remove("on");sh.classList.remove("on");return}
  const show=im=>{
    if($("home").dataset.tab!==tab)return;
    tb.style.backgroundImage=`url("${url}")`;
    tb.classList.add("on");sh.classList.add("on");
  };
  const im=loadBg(url,show);
  if(im)show(im);
  else{tb.classList.remove("on");sh.classList.remove("on")}
}
function setTab(t){
  if(t==="D"&&!realmDone(0)){sfx("no");hToast("Conclua o Reino 1 (Fase 10) para liberar os Desafios!");return}
  $("home").dataset.tab=t;document.querySelectorAll(".tabs button[data-t]").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));
  applyMenuTabBg(t);
  if(window.MENUFX&&window.MENUFX.on)window.MENUFX.tab(t);
  if(t!=="F"&&typeof closeRealmMap==="function")closeRealmMap();
  if(t!=="D"&&typeof setChalFilter==="function")setChalFilter(null);
  if(t==="F"){renderRealmMap();if(typeof renderCitadel==="function")renderCitadel()}
  if(t==="P"&&typeof renderPass==="function")renderPass();
  if(t==="D")renderChallenges();
}
document.querySelectorAll(".tabs button[data-t]").forEach(b=>b.onclick=()=>{if(b.dataset.t==="F"&&$("home").dataset.tab==="F"){playNext();return}setTab(b.dataset.t)});
document.querySelectorAll("[data-cid-back]").forEach(b=>b.onclick=()=>{if(typeof sfx==="function")sfx("summon");setTab("F")});
// Botão JOGAR: na aba do mapa, abre a próxima fase ainda não vencida
function nextOpenStage(){for(let r=0;r<REALMS.length;r++)for(let s=1;s<=10;s++)if(isStageOpen(r,s,false)&&stageStars(r,s,false)===0)return{r,s};return null}
function playNext(){const nx=nextOpenStage();if(!nx){hToast("Campanha concluída! Escolha uma fase no mapa.");return}openPre(nx.r,nx.s,false)}
setInterval(()=>{try{if(document.body.classList.contains("home")&&!document.hidden){renderAltar();if(typeof cidTimerTick==="function")cidTimerTick()}}catch(e){if(!window._altarWarn){window._altarWarn=1;console.warn("altar",e)}}},1000);
{const cb=$("hCodes"),tut=$("cfgReplayTut");if(cb&&tut){tut.after(cb);cb.style.display="inline-flex"}}
