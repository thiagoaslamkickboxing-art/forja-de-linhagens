function tryRarArt(rk){
  if(RIMG_TRY[rk]||IMG[rk])return;
  RIMG_TRY[rk]=1;
  const im=new Image();
  im.onload=()=>{IMG[rk]=im;ART_CACHE.clear();if(document.body.classList.contains("home"))renderHome();if($("grim").classList.contains("on"))openGrim();if($("tipc").classList.contains("on")){$("tipc").dataset.u="";placeTip()}};
  im.onerror=()=>{};
  im.src="img/"+rk+".png";
}
function artSrc(c,rar){
  if(!c)return null;
  if(c.tier===1||c.tier===5)return IMG[c.id]||null;
  const ar=rar==="S"?"L":rar;
  if(ar&&c.tier>=2&&c.tier<5){const rk=c.id+"_"+ar;if(IMG[rk])return IMG[rk];tryRarArt(rk)}
  if(IMG[c.id])return IMG[c.id];
  let best=null,score=-1;
  for(const id of BASES){if(!IMG[id])continue;const b=C[id];const sc2=(b.s===c.s?2:0)+(b.role===c.role?1:0);if(sc2>score){score=sc2;best=id}}
  return best?IMG[best]:null;
}
function artKey(c,rar){
  if(!c)return"";
  if(c.tier===1)return IMG[c.id]?c.id:c.id+"b";
  if(c.tier===5)return IMG[c.id]?c.id:c.id+"d";
  const ar=rar==="S"?"L":rar;
  if(ar&&c.tier>=2&&IMG[c.id+"_"+ar])return c.id+"_"+ar;
  if(IMG[c.id])return c.id;
  return c.id+"b";
}
const EART={g:"e_g",r:"e_r",m:"e_r",b:"e_b",a:"e_a",boss:"e_a",l:"e_l",h:"e_h",s:"e_s",f:"e_f"};
// Atlas de animação quadro a quadro dos inimigos (carregados 1x; funciona em file:// e HTTP/PWA)
const ENEMY_ANIM={};
(function loadEnemyAnims(){
  const registerMeta=(eid,st,meta)=>{
    if(!meta||!meta.image||!Array.isArray(meta.frames)||!meta.frames.length)return;
    const im=new Image();
    const entry={img:im,meta,ready:false};
    (ENEMY_ANIM[eid]||(ENEMY_ANIM[eid]={}))[st]=entry;
    im.onload=()=>{entry.ready=true};
    im.src=meta.image;
  };
  if(window.ENEMY_ANIM_META&&typeof window.ENEMY_ANIM_META==="object"){
    for(const eid in window.ENEMY_ANIM_META){
      for(const st in window.ENEMY_ANIM_META[eid])registerMeta(eid,st,window.ENEMY_ANIM_META[eid][st]);
    }
    return;
  }
  const loadPack=(eid,st,jsonUrl)=>{
    fetch(jsonUrl).then(r=>r.ok?r.json():null).then(meta=>registerMeta(eid,st,meta)).catch(()=>{});
  };
  fetch("img/anim/index.json").then(r=>r.ok?r.json():null).catch(()=>null).then(idx=>{
    const map=idx||{e_g:{walk:"img/anim/e_g_walk.json",atk:"img/anim/e_g_atk.json"}};
    for(const eid in map){
      for(const st in map[eid])loadPack(eid,st,map[eid][st]);
    }
  });
})();
const BOSS={forest:["b_forest","Rei Goblin"],swamp:["b_swamp","Bruxa do Pântano"],sand:["b_sand","Faraó Esquecido"],snow:["b_snow","Wyrm de Gelo"],lava:["b_lava","Senhor do Magma"],abyss:["b_abyss","Devorador do Abismo"]};
const BOSS_ORDER=["forest","swamp","sand","snow","lava","abyss"];
function bossFor(n){return BOSS[G.ph.endless?BOSS_ORDER[Math.floor((n-1)/5)%6]:G.ph.th]}
// Fundos em img/fundos/*.jpg com carregamento preguiçoso e fallback procedural
const BG={
  forest:"img/fundos/bg_forest.jpg",
  swamp:"img/fundos/bg_swamp.jpg",
  sand:"img/fundos/bg_sand.jpg",
  snow:"img/fundos/bg_snow.jpg",
  lava:"img/fundos/bg_lava.jpg",
  abyss:"img/fundos/bg_abyss.jpg"
};
const MAPBG={
  forest:"img/fundos/map_forest.jpg",
  swamp:"img/fundos/map_swamp.jpg",
  sand:"img/fundos/map_sand.jpg",
  snow:"img/fundos/map_snow.jpg",
  lava:"img/fundos/map_lava.jpg",
  abyss:"img/fundos/map_abyss.jpg"
};
const MENUBG={
  B:"img/fundos/menu_forja.jpg",
  H:"img/fundos/menu_herois.jpg",
  L:"img/fundos/menu_loja.jpg",
  M:"img/fundos/menu_missoes.jpg",
  D:"img/fundos/menu_desafios.jpg"
};
const BG_OVERLAY_ALPHA=0.35; // Opacidade do gradiente escuro na batalha (0 no topo -> 0.35 embaixo)
const BG_CACHE=new Map();
function loadBg(url,onLoad){
  if(!url)return null;
  let ent=BG_CACHE.get(url);
  if(ent){
    if(ent.st==="ok")return ent.im;
    if(ent.st==="loading"&&onLoad)ent.cbs.push(onLoad);
    return null;
  }
  const im=new Image();im.decoding="async";
  ent={st:"loading",im,cbs:onLoad?[onLoad]:[]};
  BG_CACHE.set(url,ent);
  im.onload=()=>{ent.st="ok";const cbs=ent.cbs;ent.cbs=[];for(const fn of cbs)fn(im)};
  im.onerror=()=>{ent.st="err";ent.cbs=[]};
  im.src=url;
  return null;
}
function battleTheme(){return G&&G.ph.endless?BOSS_ORDER[Math.floor(((G.wave||1)-1)/5)%6]:(G?G.ph.th:"forest")}
// imagem pronta no tamanho exato (com brilho de nível), em cache
function artCanvas(key,img,hpx,glow,tint){
  const k=key+"|"+Math.round(hpx)+"|"+(glow||"")+"|"+(tint||"");let cv2=ART_CACHE.get(k);if(cv2)return cv2;
  if(ART_CACHE.size>300)ART_CACHE.clear();
  const sc3=hpx/img.height,w=Math.max(1,Math.round(img.width*sc3)),h=Math.max(1,Math.round(hpx)),pad=glow?Math.round(h*0.08):0;
  cv2=document.createElement("canvas");cv2.width=w+pad*2;cv2.height=h+pad*2;const c=cv2.getContext("2d");
  if(tint)c.filter=tint;
  if(glow){c.shadowColor=glow;c.shadowBlur=pad*0.9;c.drawImage(img,pad,pad,w,h);c.shadowBlur=0}
  c.drawImage(img,pad,pad,w,h);c.filter="none";cv2.pad=pad;ART_CACHE.set(k,cv2);return cv2;
}

