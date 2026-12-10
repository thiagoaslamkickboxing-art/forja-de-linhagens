// ventosD/terraD (Fase B) ainda sem vídeo: sem entrada aqui, a fusão divina cai direto na revelação animada (sem 404)
const GOD_VID={solD:"videos/v_solD.mp4",infernoD:"videos/v_infernoD.mp4",invernoD:"videos/v_invernoD.mp4",gaiaD:"videos/v_gaiaD.mp4",trovaoD:"videos/v_trovaoD.mp4",abismoD:"videos/v_abismoD.mp4",ventosD:"videos/v_ventosD.mp4",terraD:"videos/v_terraD.mp4"};
const GOD_VID_CACHE="forja-de-linhagens-videos-v1";
const vidPreloaded=new Set();
function preloadGodVid(id){
  const url=GOD_VID[id];
  if(!url||vidPreloaded.has(id)||getCfg().godVid==="off")return;
  vidPreloaded.add(id);
  try{const lk=document.createElement("link");lk.rel="preload";lk.as="video";lk.href=url;document.head.appendChild(lk)}catch(e){}
}
function cacheWatchedVideo(url){
  if(!url||!("caches" in window))return;
  if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())return; // app: o vídeo já fica no disco (ForjaWebViewClient)
  caches.open(GOD_VID_CACHE).then(c=>c.match(url).then(hit=>{if(!hit)return c.add(url)})).catch(()=>{});
}
function shouldPlayGodVid(isFirst){
  const mode=getCfg().godVid;
  if(mode==="off")return false;
  if(mode==="always")return true;
  return !!isFirst;
}
let godVidCancel=null;
function playGodVideo(c,opts){
  opts=opts||{};
  const isFirst=!!opts.isFirst,isReplay=!!opts.isReplay,unit=opts.unit||null;
  const ov=$("godVidOv"),ve=$("godVidEl"),skip=$("godVidSkip");
  const url=c&&GOD_VID[c.id];
  const prevPaused=G?!!G.paused:false;
  const runAfter=(failed)=>{
    if(isReplay){
      if(failed){toast("Cena em vídeo indisponível","Exibindo revelação animada.");showGodReveal(c,{replay:true})}
      return;
    }
    if(isFirst){
      if(G)G.banner={txt:"NOVO DEUS DESPERTOU!",t:2.4,max:2.4,col:"#fff4b8"};
      sfx("divine");
      showGodReveal(c);
    }else{
      if(G&&!G.over){
        G.paused=prevPaused;
        const bx=unit?unit.x:2,by=unit?unit.y:uy(0);
        G.godFx={x:bx,y:by,t:1.5,max:1.5,col:SCH[c.s].c,n:c.n};
        G.banner={txt:"✦ "+c.n.toUpperCase()+" ✦",t:1.5,max:1.5,col:"#fff4b8"};
        G.shake=Math.max(G.shake,0.35);
      }
      sfx("divine");
      toast("DESPERTAR DIVINO!",c.n);
    }
  };
  if(!ov||!ve||!url){runAfter(true);return}
  if(godVidCancel)godVidCancel();
  if(G&&!isReplay)G.paused=true;
  drag=null;
  duckMusic(true);
  let finished=false,skipTimer=0,safeTimer=0;
  const cleanup=(reason)=>{
    if(finished)return;
    finished=true;
    godVidCancel=null;
    clearTimeout(skipTimer);clearTimeout(safeTimer);
    ve.onended=null;ve.onerror=null;
    skip.onclick=null;
    const watched=reason==="ended"||(reason==="skip"&&(ve.currentTime||0)>=1);
    try{ve.pause();ve.removeAttribute("src");ve.load()}catch(e){}
    skip.classList.remove("show");
    ov.classList.remove("on");
    duckMusic(false);
    if(watched)cacheWatchedVideo(url);
    runAfter(reason==="error");
  };
  godVidCancel=()=>cleanup("cancel");
  skip.classList.remove("show");
  ov.classList.add("on");
  ve.muted=!!muted;
  ve.volume=muted?0:Math.max(0,Math.min(1,getCfg().sfxVol));
  ve.currentTime=0;
  ve.src=url;
  ve.onended=()=>cleanup("ended");
  ve.onerror=()=>cleanup("error");
  skip.onclick=e=>{e.stopPropagation();cleanup("skip")};
  skipTimer=setTimeout(()=>{if(!finished)skip.classList.add("show")},1000);
  safeTimer=setTimeout(()=>{if(!finished)cleanup("timeout")},12000);
  try{
    const pr=ve.play();
    if(pr&&typeof pr.catch==="function")pr.catch(()=>cleanup("error"));
  }catch(e){cleanup("error")}
}
