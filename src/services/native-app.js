/* ================= app Android (Capacitor): botão voltar e segundo plano ================= */
// No site não faz nada. No app, usa a ponte nativa (Capacitor.nativeCallback), sem @capacitor/core no bundle.
// Botão voltar, nesta ordem: fecha o painel aberto → retoma a pausa → pausa a partida → Esc (carta, mapa)
// → na tela inicial, pergunta se quer sair. Sem isso o Android fecharia o app no meio da partida.
;(function(){ // ";" porque os arquivos são concatenados (build/forja-classic.mjs)
  const cap=window.Capacitor;
  if(!(cap&&cap.isNativePlatform&&cap.isNativePlatform()&&typeof cap.nativeCallback==="function"))return;
  document.documentElement.classList.add("app-nativo");
  const CLOSE_SEL='button[id$="Close"],button.x';
  const inBattle=()=>typeof G!=="undefined"&&G&&!G.over&&!document.body.classList.contains("home");
  const openCount=()=>document.querySelectorAll(".on").length;
  function onBack(){
    // 0) guia do menu aberto: o voltar pula o guia
    if(window.GUIDES_UI&&window.GUIDES_UI.isActive()){window.GUIDES_UI.skip();return}
    // 1) painel aberto com botão de fechar (o último no HTML costuma ficar por cima)
    const open=[...document.querySelectorAll(".on")].filter(el=>el.id!=="pause");
    for(let i=open.length-1;i>=0;i--){
      const b=open[i].querySelector(CLOSE_SEL);
      if(b&&!b.disabled){b.click();return}
    }
    // 2) menu de pausa aberto: volta para a partida
    const pz=$("pause");
    if(pz&&pz.classList.contains("on")){const r=$("bResume");if(r)r.click();return}
    // 3) tutorial: o menu de pausa ficaria embaixo do destaque; pergunta se quer pular
    if(window.TUT&&window.TUT.isActive()){if(confirm("Pular o tutorial?"))window.TUT.skip();return}
    // 4) partida rodando: pausa
    if(inBattle()){G.paused=true;if(pz)pz.classList.add("on");return}
    // 4) visões que fecham com Esc (carta em destaque, mapa do reino)
    const before=openCount();
    document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));
    if(openCount()<before)return;
    // 5) tela inicial: sair
    if(confirm("Sair da Forja de Linhagens?"))cap.nativePromise("App","exitApp",{}).catch(()=>{});
  }
  function onPause(){ // app foi para segundo plano: pausa a partida (a música já para pelo visibilitychange)
    if(inBattle()&&!G.paused&&!(window.TUT&&window.TUT.isActive())){G.paused=true; // no tutorial não há derrota: não abre o menu de pausa por cima do destaque
const pz=$("pause");if(pz)pz.classList.add("on")}
  }
  const safe=(fn,tag)=>()=>{try{fn()}catch(e){if(typeof warnOnce==="function")warnOnce(tag,"[forja] app: "+tag+" falhou",e);else console.warn(e)}};
  try{
    cap.nativeCallback("App","addListener",{eventName:"backButton"},safe(onBack,"backButton"));
    cap.nativeCallback("App","addListener",{eventName:"pause"},safe(onPause,"pause"));
  }catch(e){console.warn("[forja] app: ouvintes nativos indisponíveis",e)}
})();
