function tryRarArt(rk){
  if(RIMG_TRY[rk]||IMG[rk])return;
  RIMG_TRY[rk]=1;
  const im=new Image();
  im.onload=()=>{IMG[rk]=im;ART_CACHE.clear();if(document.body.classList.contains("home"))renderHome();if($("grim").classList.contains("on"))openGrim();if($("tipc").classList.contains("on")){$("tipc").dataset.u="";placeTip()}};
  im.onerror=()=>{};
  im.src="img/"+rk+".png";
}
function hasOwnArt(c,rar){
  if(!c)return false;
  if(c.tier===1||c.tier===5)return !!IMG[c.id];
  const ar=rar==="S"?"L":rar;
  return !!((ar&&IMG[c.id+"_"+ar])||IMG[c.id]);
}
function artSrc(c,rar){
  if(!c)return null;
  if(c.tier===1||c.tier===5)return IMG[c.id]||null;
  const ar=rar==="S"?"L":rar;
  if(ar&&c.tier>=2&&c.tier<5){
    const rk=c.id+"_"+ar;
    if(IMG[rk])return IMG[rk];
    if(ART[rk])tryRarArt(rk);
  }
  if(IMG[c.id])return IMG[c.id];
  if(typeof PAIR_OF!=="undefined"&&PAIR_OF[c.id]&&C[PAIR_OF[c.id]])return artSrc(C[PAIR_OF[c.id]],rar);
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
  if(typeof PAIR_OF!=="undefined"&&PAIR_OF[c.id]&&C[PAIR_OF[c.id]])return artKey(C[PAIR_OF[c.id]],rar);
  return c.id+"b";
}
const EART={g:"e_g",r:"e_r",m:"e_r",b:"e_b",a:"e_a",boss:"e_a",l:"e_l",h:"e_h",s:"e_s",f:"e_f"};
const ENAME_TH={
  swamp:{g:"Sapo-Guerreiro",r:"Lagartixa do Brejo",b:"Troll do Lodo",a:"Tartaruga Couraçada",f:"Libélula-Vampira",h:"Acólita do Brejo",l:"Crocodilo de Carga",s:"Gosma do Pântano",split:"Gosminha do Pântano"},
  sand:{g:"Múmia Sentinela",r:"Escaravelho Corredor",b:"Golem de Arenito",a:"Guarda Chacal",f:"Abutre das Dunas",h:"Sacerdote do Sol Negro",l:"Escorpião Investidor",s:"Elemental de Areia",split:"Redemoinho de Areia"},
  snow:{g:"Kobold do Gelo",r:"Lobo da Nevasca",b:"Yeti Corrompido",a:"Troll de Gelo",f:"Harpia Glacial",h:"Xamã da Geada",l:"Carneiro das Montanhas",s:"Boneco de Neve Maldito",split:"Bola de Neve Maldita"},
  lava:{g:"Diabrete de Brasa",r:"Lagarto de Lava",b:"Gigante de Magma",a:"Cavaleiro de Obsidiana",f:"Morcego de Fogo",h:"Cultista das Cinzas",l:"Javali Flamejante",s:"Gosma de Magma",split:"Gotinha de Magma"},
  abyss:{g:"Cria do Vazio",r:"Cão do Vazio",b:"Colosso do Abismo",a:"Cavaleiro Amaldiçoado",f:"Olho Alado",h:"Sacerdote do Vazio",l:"Corcel do Pesadelo",s:"Bolha do Vazio",split:"Bolhinha do Vazio"}
};
const REALM_ENEMY_CODES=["g","r","b","a","f","h","l","s","s_split"];
const EIMG_TRY={},EIMG_WARN={};
function loadRealmEnemies(th,onLoad){
  if(!th||th==="forest")return;
  for(const cd of REALM_ENEMY_CODES){
    const key="e_"+th+"_"+cd;
    if(IMG[key]||EIMG_TRY[key])continue;
    EIMG_TRY[key]=1;
    const im=new Image();im.decoding="async";
    im.onload=()=>{IMG[key]=im;ART_CACHE.clear();if(onLoad)onLoad(key,im)};
    im.onerror=()=>{if(!EIMG_WARN[key]){EIMG_WARN[key]=1;console.warn("[forja] arte de inimigo ausente (fallback goblins): img/"+key+".png")}};
    im.src="img/"+key+".png";
  }
}
function enemyArtKey(eOrK,thOverride){
  const isObj=eOrK&&typeof eOrK==="object";
  const k=isObj?eOrK.k:eOrK;
  if(k==="boss")return thOverride?BOSS[thOverride][0]:bossFor(G.wave)[0];
  const th=thOverride||battleTheme();
  if(!th||th==="forest")return EART[k];
  const want=(isObj&&eOrK.fromSplit)?("e_"+th+"_s_split"):(k==="m"?("e_"+th+"_r"):("e_"+th+"_"+k));
  return IMG[want]?want:EART[k];
}
function enemyName(k,th,fromSplit){
  const tb=ENAME_TH[th||battleTheme()];
  if(tb){
    if(fromSplit&&tb.split)return tb.split;
    if(tb[k])return tb[k];
  }
  const base=ET[k]?ET[k].n:k;
  return base.charAt(0).toUpperCase()+base.slice(1);
}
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
// Heróis: atlas "h_<artKey>" (idle em laço + atk), gerados por tools/anim_combo.py e carregados acima.
// Só visual: o momento do disparo continua no step.js. Sem atlas, o herói usa a arte parada de sempre.
function heroAnim(k){const p=ENEMY_ANIM["h_"+k];return p&&p.idle&&p.idle.ready?p:null}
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

