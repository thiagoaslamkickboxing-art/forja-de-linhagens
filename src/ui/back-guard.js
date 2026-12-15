/* ================= trava do "voltar" (08/12/2026) ================= */
// No Android, o gesto de arrastar da borda (ou o botão voltar) fechava o jogo sem querer.
// Uma entrada extra no histórico absorve o 1º "voltar" e mostra um aviso; um 2º "voltar" em até
// BACK_EXIT_MS sai de verdade. Passado esse tempo, a trava é rearmada.
// A entrada só é criada depois do 1º toque do jogador: o Chrome ignora entradas de histórico de páginas
// que ainda não tiveram interação.
const BACK_EXIT_MS=2000;
let backArmed=false,backReT=0;
function backGuardArm(){
  if(backArmed)return;
  try{history.pushState({forjaGuard:1},"");backArmed=true}catch(e){}
}
function backGuardMsg(){
  const msg="Aperte voltar de novo para sair";
  try{
    if(G&&typeof toast==="function")toast(msg,"",BACK_EXIT_MS);
    else if(typeof hToast==="function")hToast(msg);
  }catch(e){}
}
(function(){
  if(!window.history||!history.pushState)return;
  const first=()=>{window.removeEventListener("pointerdown",first,true);backGuardArm()};
  window.addEventListener("pointerdown",first,true);
  window.addEventListener("popstate",()=>{
    if(!backArmed)return;
    // Fecha painel da Cidadela ou volta de uma sub-tela para a Cidadela antes de avisar saída
    try{
      const cm=document.getElementById("cidModal");
      if(cm&&cm.classList.contains("on")){if(typeof closeCidPanel==="function")closeCidPanel();else cm.classList.remove("on");backArmed=false;backGuardArm();return}
      const rm=document.getElementById("rMapOv");
      if(rm&&rm.classList.contains("on")&&typeof closeRealmMap==="function"){closeRealmMap();backArmed=false;backGuardArm();return}
      const hm=document.getElementById("home");
      if(document.body.classList.contains("home")&&hm&&hm.dataset.tab&&hm.dataset.tab!=="F"&&typeof setTab==="function"){
        setTab("F");backArmed=false;backGuardArm();return;
      }
    }catch(e){}
    backArmed=false;backGuardMsg(); // 1º "voltar": fica no jogo; o próximo, dentro do prazo, sai
    clearTimeout(backReT);backReT=setTimeout(backGuardArm,BACK_EXIT_MS);
  });
})();
