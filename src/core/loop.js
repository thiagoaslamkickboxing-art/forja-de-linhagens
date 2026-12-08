/* ================= laço ================= */
// Passo fixo (06/12/2026, PvP etapa 2a): a batalha sempre avança STEP_DT por passo, qualquer que seja a taxa de quadros.
// O tempo real acumula em stepAcc (×G.speed); no máximo STEP_MAX passos por quadro (aparelho muito lento desacelera em vez de travar).
const STEP_DT=1/60,STEP_MAX=8;
let last=0,uiT=0,stepAcc=0;
function frame(t){
  try{
    const dt=Math.min(0.05,(t-last)/1000||0);last=t;
    if(G){
      const sp=(G.inWave&&!G.over)?speedPref:1; // 2× só durante a onda; a preparação fica em 1×
      G.speed=speedPref;
      stepAcc=Math.min(stepAcc+Math.min(0.25,dt)*sp,STEP_DT*STEP_MAX*2);
      let n=0;
      while(G&&stepAcc>=STEP_DT&&n<STEP_MAX*sp){
        try{step(STEP_DT)}catch(err){warnOnce("step:"+(err&&err.message||err),"Erro em step: "+err)}
        stepAcc-=STEP_DT;n++;
      }
      if(G&&G.pvp&&typeof pvpTick==="function")try{pvpTick()}catch(err){warnOnce("pvpTick","Erro no PvP: "+err)}
      if(G){
        try{draw()}catch(err){warnOnce("draw:"+(err&&err.message||err),"Erro em draw: "+err)}
        uiT+=dt;
        if(uiT>0.15){uiT=0;try{tick()}catch(err){warnOnce("tick:"+(err&&err.message||err),"Erro em tick: "+err)}}
      }
    }else{
      if(window.__gpuMenu&&window.MENUFX&&window.MENUFX.on){
        try{window.MENUFX.frame(dt)}catch(err){warnOnce("menuFx:"+(err&&err.message||err),"Erro em MENUFX: "+err)}
      }else{
        try{stepMenuBg(dt)}catch(err){warnOnce("menuBg:"+(err&&err.message||err),"Erro em stepMenuBg: "+err)}
      }
    }
  }catch(err){
    warnOnce("frame:"+(err&&err.message||err),"Erro em frame: "+err);
  }finally{
    requestAnimationFrame(frame);
  }
}
setInterval(()=>{if(!document.body.classList.contains("home"))return;const el=$("shopTimer");if(el)el.textContent=fmtMidnight();updateChalTimers();if(P.shop&&P.shop.day!==today())renderHome()},1000);
