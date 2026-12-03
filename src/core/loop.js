/* ================= laço ================= */
let last=0,uiT=0;
function frame(t){
  try{
    const dt=Math.min(0.05,(t-last)/1000||0);last=t;
    if(G){
      for(let i=0;i<G.speed&&G;i++){
        try{step(dt)}catch(err){warnOnce("step:"+(err&&err.message||err),"Erro em step: "+err)}
      }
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
