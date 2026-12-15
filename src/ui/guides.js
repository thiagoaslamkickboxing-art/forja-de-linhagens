/* ================= Fila dos guias do menu e dicas de batalha =================
   Tabelas em src/data/guides.js. Só interface: não chama rnd(), não muda G e não entra no replay.
   - Guia de entrada: no máximo 1 por volta à tela inicial (goHome → guideArm). Guia de visita: 1ª vez na aba.
   - Nunca começa por cima de painel, revelação, vídeo ou tela de resultado.
   - Visto = terminou ou foi pulado (P.gd[id]=1). Grava só no aparelho; a nuvem leva no próximo persist() normal
     (nenhuma escrita a mais no Firestore).
   - localStorage "forja-guias-off"="1" desliga tudo (testes automáticos). */
const GUIDE_BLOCK='.sheet.on,#rMapOv.on,#schUnlock.on,#essLoadOv.on';
const GUIDE_POP='#prOv,#grimPack,#cardView.on,#godReveal.on,#godVidOv.on,#introVidOv.on';
let guideCur=null,guideArmed=false,guideCalm=0,guideTipAt=0,guideTipT=0;
function guideSeen(){if(!P.gd||typeof P.gd!=="object"||Array.isArray(P.gd))P.gd={};return P.gd}
function guideMark(id){const gs=guideSeen();gs[id]=1;const gg=typeof GUIDES!=="undefined"&&GUIDES.find(x=>x.id===id);if(gg&&gg.marks)for(const k of gg.marks)gs[k]=1;try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}}
function guideOff(){try{return localStorage.getItem("forja-guias-off")==="1"}catch(e){return false}}
function guideArm(){guideArmed=true;guideCalm=0}
function guideWarn(id,e){warnOnce("guide:"+id,"[guias] "+id+": "+e)}
const guideEl=t=>{try{return typeof t==="function"?t():document.querySelector(t)}catch(e){return null}};

function guideStart(g){
  if(typeof COACH==="undefined")return;
  guideCur={g,i:-1,lost:0,hidden:false,fallback:false};guideArmed=false;
  guideNext();
}
function guideNext(){
  const c=guideCur;if(!c)return;
  for(c.i++;c.i<c.g.steps.length;c.i++){
    const s=c.g.steps[c.i];
    try{if(s.iff&&!s.iff())continue;if(s.go)s.go()}catch(e){guideWarn(c.g.id,e);continue}
    c.lost=0;c.fallback=false;guideShow();return;
  }
  guideEnd();
}
function guideShow(){
  const c=guideCur,s=c.g.steps[c.i],tap=!!s.tap&&!c.fallback,last=c.i===c.g.steps.length-1;
  const e=guideEl(s.target);
  if(e&&e.getBoundingClientRect){const r=e.getBoundingClientRect();if(r.top<70||r.bottom>window.innerHeight-70)try{e.scrollIntoView({block:"center",inline:"nearest"})}catch(err){}}
  c.hidden=false;if(!s.voice)COACH.stopVoice(); // a fala do passo anterior não invade o novo
  COACH.show({title:s.title,text:typeof s.text==="function"?s.text():s.text,target:s.target,gesture:tap?"tap":"none",
    hole:tap,block:!tap,pose:s.pose,voice:s.voice,next:tap?null:last?"Pronto ▸":"Entendi ▸",onNext:guideNext,
    skip:last&&!tap?null:guideSkip,dots:{i:c.i,n:c.g.steps.length}});
}
function guideEnd(){
  const c=guideCur;if(!c)return;guideCur=null;
  COACH.hide();COACH.stopVoice();guideMark(c.g.id);
  if(c.g.end&&document.body.classList.contains("home"))try{c.g.end()}catch(e){guideWarn(c.g.id,e)}
}
function guideSkip(){guideEnd()}

function guideTick(){
  const home=document.body.classList.contains("home"),c=guideCur;
  if(c){
    if(!home||G){guideEnd();return} // entrou na batalha ou saiu do menu: guia concluído
    if(document.querySelector(GUIDE_POP)){if(!c.hidden){c.hidden=true;COACH.hide()}return} // pacotinho/carta por cima: espera
    const s=c.g.steps[c.i];
    if(s.tap&&!c.fallback&&s.done()){guideNext();return}
    if(c.hidden){guideShow();return}
    // alvo sumiu (painel fechado, tela mudou): depois de ~1,5 s troca para o botão, para nunca travar o jogador
    const e=guideEl(s.target),ok=e&&e.getClientRects().length>0;
    c.lost=ok?0:c.lost+1;
    if(c.lost===8&&s.tap&&!c.fallback){c.fallback=true;guideShow()}
    return;
  }
  if(!home||G||!P.tut||document.hidden||guideOff()||(window.TUT&&window.TUT.isActive())||document.querySelector(GUIDE_BLOCK)||document.querySelector(GUIDE_POP)){guideCalm=0;return}
  if(++guideCalm<3)return; // tela parada por ~0,6 s antes de começar
  const seen=guideSeen(),tab=$("home").dataset.tab;
  const can=g=>{if(seen[g.id])return false;try{return !!g.when()}catch(e){guideWarn(g.id,e);return false}};
  const v=GUIDES.find(g=>g.visit===tab&&can(g));if(v){guideStart(v);return}
  if(!guideArmed)return;
  guideArmed=false; // avaliado uma vez por entrada: nada aparece no meio da navegação
  const g=GUIDES.find(x=>!x.visit&&can(x));if(g)guideStart(g);
}

/* ---------- dicas de batalha (faixa no topo) ---------- */
function battleTipHide(){clearTimeout(guideTipT);guideTipT=0;const b=$("bTip");if(b)b.classList.remove("on")}
function battleTipShow(t){
  let b=$("bTip");
  if(!b){b=document.createElement("div");b.id="bTip";b.setAttribute("role","status");
    b.innerHTML='<img alt="" decoding="async"><div><b></b><span></span></div>';
    b.firstChild.onerror=e=>{e.target.hidden=true};$("stage").appendChild(b)}
  const im=b.querySelector("img");im.hidden=false;im.src="img/narr/narr_brasa_"+(t.pose||"neutro")+".webp";
  b.querySelector("b").textContent=t.title;b.querySelector("span").textContent=t.text;
  let top=6;for(const id of["linBar","prepBar"]){const e=$(id);if(e&&e.offsetHeight)top=Math.max(top,e.offsetTop+e.offsetHeight+6)}
  b.style.top=top+"px";b.classList.add("on");
  if(t.voice&&typeof COACH!=="undefined")COACH.say(t.voice);
  guideTipAt=performance.now();clearTimeout(guideTipT);guideTipT=setTimeout(battleTipHide,BATTLE_TIP_MS);
}
function battleTipTick(){
  if(!G||G.over){if(guideTipT){battleTipHide();if(typeof COACH!=="undefined")COACH.stopVoice()}return}
  const ph=G.ph;
  if(!ph||ph.mode||ph.endless||G.pvp||G.testGod||G.paused||!P.tut||guideOff()||document.querySelector(".sheet.on,#godReveal.on,#godVidOv.on"))return;
  if(guideTipAt&&performance.now()-guideTipAt<BATTLE_TIP_MS+BATTLE_TIP_GAP_MS)return;
  const seen=guideSeen();
  for(const t of BATTLE_TIPS){
    if(seen[t.id])continue;
    let ok=false;try{ok=!!t.when(G)}catch(e){guideWarn(t.id,e)}
    if(ok){guideMark(t.id);battleTipShow(t);return}
  }
}
setInterval(()=>{try{guideTick();battleTipTick()}catch(e){warnOnce("guideTick","[guias] "+e)}},200);
$("cfgReplayTips").onclick=()=>{P.gd={};guideMark("_");delete P.gd._;persist();$("cfg").classList.remove("on");sfx("summon");hToast("Dicas reativadas: elas voltam aos poucos.");if(!G)guideArm()};
window.GUIDES_UI={isActive:()=>!!guideCur,skip:guideSkip}; // botão voltar do app (services/native-app.js)
