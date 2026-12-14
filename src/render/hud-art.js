/* ================= HUD de batalha "dourado heroico" (06/12/2026) =================
   Artes em public/img/hud/ (recortadas por tools/hud/cut_hud.py). Tudo aqui é SÓ VISUAL:
   - muralha em 5 trechos (um por coluna); cada trecho mostra o dano que entrou pela sua coluna (G.wallSeg),
     com 4 estados, lascas ao levar golpe, fumaça (danificado) e fogo (ruína). A vida total continua em G.lives.
   - molduras das barras de cima/baixo (3 fatias: pontas e ornamento fixos, trecho liso estica),
     botões redondos, botão INVOCAR em pílula e ícones no lugar dos emojis.
   Se alguma arte não carregar, fica o visual anterior (<html> sem a classe "hudArt", muralha desenhada no fundo). */
const HUDA={base:"img/hud/",ok:false,wall:[],wallMat:{},fx:{},ico:{},bars:{},round:null,pill:null,n:0,fail:0};
function hudLoadWallMat(stage){
  const mat=(typeof WALL_STAGE!=="undefined"&&WALL_STAGE[stage])||"atual";
  if(mat==="atual"||HUDA.wallMat[mat])return;
  const arr=HUDA.wallMat[mat]=[null,null,null,null];
  for(let i=0;i<4;i++){
    const im=new Image();
    im.onload=()=>{arr[i]=im};
    im.onerror=()=>{}; // fallback silencioso: usa HUDA.wall[i] (muralha atual)
    im.src=HUDA.base+"wall_"+mat+"_"+i+".webp";
  }
}
(function hudLoad(){
  const want=[];
  const L=(src,set)=>{const im=new Image();want.push(im);im.onload=()=>{set(im);HUDA.n++;hudCheck()};im.onerror=()=>{HUDA.fail++;warnOnce("hudimg","HUD: arte não carregou ("+src+"); usando o visual antigo")};im.src=HUDA.base+src};
  for(let i=0;i<4;i++)L("wall_"+i+".webp",im=>HUDA.wall[i]=im);
  for(const k of["fire","smoke","chips","sparkle"])L("fx_"+k+".webp",im=>HUDA.fx[k]=im);
  for(const k of["shield","bolt","heal","meteor","heart","swords","pause","hourglass"])L("ico_"+k+".webp",im=>HUDA.ico[k]=im);
  // Essência (Etapa 3, 09/12/2026): opcional até public/img/hud/ico_essencia.webp existir; sem ele, vale o provisório CSS em #pGold.
  const essIm=new Image();essIm.onload=()=>{HUDA.ico.essencia=essIm;if(HUDA.ok)hudIcons()};essIm.onerror=()=>{warnOnce("hudEss","HUD: img/hud/ico_essencia.webp ausente; usando ícone CSS provisório de Essência")};essIm.src=HUDA.base+"ico_essencia.webp";
  for(const b of["bar_top","bar_bot"])for(const k of["L","M","C","R"])L(b+"_"+k+".webp",im=>{(HUDA.bars[b]=HUDA.bars[b]||{})[k]=im});
  L("round.webp",im=>HUDA.round=im);L("pill.webp",im=>HUDA.pill=im);
  HUDA.total=want.length;
})();
function hudCheck(){
  if(HUDA.ok||HUDA.n<HUDA.total)return;
  HUDA.ok=true;
  try{document.documentElement.classList.add("hudArt");hudIcons();hudBars();if(typeof resize==="function")resize()}catch(e){warnOnce("hudArt","HUD: falha ao aplicar artes: "+e)}
}
// Barras de cima/baixo: compõe a moldura na largura real (pontas e ornamento central sem esticar).
function hudBarBg(el,key){
  const B=HUDA.bars[key];if(!el||!B||!B.L||!B.M||!B.C||!B.R)return;
  const w=el.offsetWidth,h=el.offsetHeight;if(w<20||h<10)return;
  const dp=Math.min(2,window.devicePixelRatio||1),c=document.createElement("canvas");c.width=Math.round(w*dp);c.height=Math.round(h*dp);
  const x=c.getContext("2d");x.scale(dp,dp);
  const s=h/B.L.height,lw=B.L.width*s,cw2=Math.min(B.C.width*s,w*0.5),rw=B.R.width*s,cx=(w-cw2)/2;
  x.drawImage(B.M,lw-1,0,cx-lw+2,h);x.drawImage(B.M,cx+cw2-1,0,w-rw-(cx+cw2)+2,h);
  x.drawImage(B.L,0,0,lw,h);x.drawImage(B.R,w-rw,0,rw,h);x.drawImage(B.C,cx,0,cw2,h);
  el.style.backgroundImage="url("+c.toDataURL("image/png")+")";el.style.backgroundSize="100% 100%";
}
function hudBars(){hudBarBg($("hud"),"bar_top");hudBarBg($("bar"),"bar_bot")}
if(typeof ResizeObserver!=="undefined"){const ro=new ResizeObserver(()=>{if(HUDA.ok)hudBars()});for(const id of["hud","bar"]){const e=$(id);if(e)ro.observe(e)}}
// Ícones no lugar dos emojis (o texto antigo volta se a imagem falhar).
function hudIco(k,cls){const im=document.createElement("img");im.className="hIco"+(cls?" "+cls:"");im.alt="";im.src=HUDA.base+"ico_"+k+".webp";im.draggable=false;return im}
function hudSwapText(el,k,cls){if(!el)return;for(const n of[...el.childNodes])if(n.nodeType===3&&n.textContent.trim()){n.replaceWith(hudIco(k,cls));return}}
function hudIcons(){
  const sp=$("bSpell");if(sp)delete sp.dataset.arch; // o ícone do Arquiteto é refeito por archHudSync (ui/hud.js)
  const pc=$("pCastle")&&$("pCastle").querySelector("i"),pg=$("pGold")&&$("pGold").querySelector("i");
  if(pc){pc.textContent="";pc.appendChild(hudIco("heart","sm"))}
  if(pg){if(HUDA.ico.essencia){pg.classList.remove("essCss");pg.textContent="";pg.appendChild(hudIco("essencia","sm"))}else{pg.classList.add("essCss");pg.textContent=""}}
  const bm=$("bMap");if(bm){bm.textContent="";bm.appendChild(hudIco("pause"))}
}
// Botão da onda: espadas durante a onda (chamado por ui/hud.js no lugar do "⚔").
function hudWaveBtn(el,inWave,txt){
  if(!el)return;const mode=inWave&&HUDA.ok?"ico":"t:"+txt;if(el.dataset.m===mode)return;el.dataset.m=mode;
  if(mode==="ico"){el.textContent="";el.appendChild(hudIco("swords"))}else el.textContent=inWave?"⚔":txt;
}

// ---- muralha ----
// Dano por coluna (chamado no golpe na muralha em battle/step.js). Só visual.
function wallHitVis(col,amt){
  if(!G)return;const s=G.wallSeg||(G.wallSeg={d:[0,0,0,0,0],t:[0,0,0,0,0]});
  const c=Math.max(0,Math.min(LANES-1,Math.round(col)||0));s.d[c]+=amt;s.t[c]=0.45;
}
function wallState(c){
  const s=G.wallSeg;if(!s)return 0;
  const ml=G.maxLives||100,lost=Math.max(0,ml-G.lives),sum=s.d.reduce((a,b)=>a+b,0);
  if(sum>lost+1e-6){const k=sum>0?lost/sum:0;for(let i=0;i<LANES;i++)s.d[i]*=k} // muralha curada: o dano visual cai junto
  const d=s.d[c]/(ml/LANES);
  return d<0.2?0:d<0.55?1:d<1?2:3;
}
// Fundo (buildBg): com as artes, só uma faixa de chão sob a muralha; o resto é desenhado por quadro.
function wallBgArt(b,wy){
  if(!HUDA.ok||HUDA.wall.length<4)return false;
  const g=b.createLinearGradient(0,wy,0,H);g.addColorStop(0,"#3b3326");g.addColorStop(1,"#1d1912");b.fillStyle=g;b.fillRect(0,wy,W,H-wy);
  return true;
}
let wallLastT=0;
function drawWallArt(){
  if(!HUDA.ok||HUDA.wall.length<4||!G)return false;
  const now=performance.now()/1000,dt=Math.min(0.1,wallLastT?now-wallLastT:0.016);wallLastT=now;
  const wy=eH+FROWS*fh,hh=H-wy,low=document.body.classList.contains("fx-low");
  const s=G.wallSeg;
  const wMat=(typeof WALL_STAGE!=="undefined"&&WALL_STAGE[G.wallVis||3])||"atual";
  const wArr=wMat!=="atual"?HUDA.wallMat[wMat]:null;
  for(let c=0;c<LANES;c++){
    const st=wallState(c),im=(wArr&&wArr[st])||HUDA.wall[st],x=c*cw,hit=s?s.t[c]:0;
    if(s&&s.t[c]>0)s.t[c]=Math.max(0,s.t[c]-(dt||0.016));
    const jx=hit>0?Math.sin(now*70+c)*hit*3:0;
    ctx.save();ctx.translate(x+cw/2+jx,wy);if(c%2)ctx.scale(-1,1); // trechos alternados espelhados (menos repetição)
    ctx.drawImage(im,-cw/2-0.5,0,cw+1,hh);ctx.restore();
    if(hit>0&&HUDA.fx.chips){const a=Math.min(1,hit/0.45),sz=cw*0.9*(1.25-a*0.35);ctx.globalAlpha=a;ctx.drawImage(HUDA.fx.chips,x+cw/2-sz/2,wy-sz*0.45,sz,sz*HUDA.fx.chips.height/HUDA.fx.chips.width);ctx.globalAlpha=1}
    if(!low&&st>=2&&HUDA.fx.smoke){const t=(now*0.35+c*0.37)%1,sz=cw*0.55*(0.7+t*0.6);ctx.globalAlpha=(1-t)*0.55;ctx.drawImage(HUDA.fx.smoke,x+cw*0.5-sz/2+Math.sin(now+c)*4,wy-sz*0.4-t*hh*0.9,sz,sz);ctx.globalAlpha=1}
    if(st===3&&HUDA.fx.fire){const f=1+Math.sin(now*11+c*2)*0.06,sz=cw*0.42*f;ctx.drawImage(HUDA.fx.fire,x+cw*0.28-sz/2,wy+hh*0.05-sz*0.55,sz,sz*0.8);if(!low)ctx.drawImage(HUDA.fx.fire,x+cw*0.74-sz*0.4,wy+hh*0.12-sz*0.45,sz*0.8,sz*0.64)}
  }
  if(G.wallT>0){ctx.fillStyle=`rgba(255,60,40,${Math.min(0.35,G.wallT)})`;ctx.fillRect(0,wy,W,hh)}
  return true;
}
