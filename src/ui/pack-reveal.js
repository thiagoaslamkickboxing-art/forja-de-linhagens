/* ================= Revelação em vídeo: baú → pacotinho → cartas uma a uma (08/12/2026) ================= */
// Só interface: não toca em P nem na batalha. Usada pelo baú (ui/chest-reveal.js) e pelo Grimório (ui/grim-reveal.js).
// Animações: atlas recortados de vídeo (tools/ui_anim.py → public/img/anim/ui/<chave>.webp + window.UI_ANIM_META em
// img/anim/ui/manifest.js). Objeto (baú, pacote, verso) = sobre magenta, recortado. Luz (fx_*) = sobre preto, desenhada
// em "screen" e tingida na cor da raridade. Sem o atlas, cai na arte parada + CSS (nada quebra).
const PR_RORD="CRELSD";
const PR_FX_CARD={C:"fx_carta_comum",R:"fx_carta_rara",E:"fx_carta_epica",L:"fx_carta_lendaria",S:"fx_carta_lendaria",D:"fx_carta_lendaria"};
const PR_HINGE={m:43,p:45,o:45,l:45,e:43}; // altura (%) da junta tampa/corpo na imagem do baú fechado
const PR_TINT={C:"#d9dde3",R:"#58a8ff",E:"#c27bff",L:"#ffc23d",S:"#fff4d6",D:"#ffe9a8"};
let prWarned=false;
function prWarn(e){if(!prWarned){prWarned=true;console.warn("[revelação] efeito pulado:",e)}}
function prRarC(r){return PR_TINT[r]||"#fff"}

/* ---------- player de atlas ---------- */
const PR_IMG={};
function uiAnimHas(key){return!!(window.UI_ANIM_META&&window.UI_ANIM_META[key]&&window.UI_ANIM_META[key].frames&&window.UI_ANIM_META[key].frames.length)}
// Atlas de luz (add) vem sobre preto: ao carregar vira alfa (alfa = brilho, cor des-pré-multiplicada) uma vez só.
// Assim a luz não depende de mix-blend-mode, que não enxerga o fundo dentro de transform/3D (dava retângulo preto).
// O objeto devolvido imita a Image (complete/naturalWidth/addEventListener) para o player.
function prLightToAlpha(im){
  try{
    const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;
    const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);
    const d=x.getImageData(0,0,c.width,c.height),p=d.data;
    for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2],a=r>g?(r>b?r:b):(g>b?g:b);
      if(a<16){p[i+3]=0;continue} // resto de compressão perto do preto viraria um retângulo fraco
      const k=255/a;p[i]=r*k;p[i+1]=g*k;p[i+2]=b*k;p[i+3]=(a-16)*255/239}
    x.putImageData(d,0,0);return c;
  }catch(e){prWarn(e);return null}
}
function uiAnimImg(key){
  if(PR_IMG[key])return PR_IMG[key];
  const m=window.UI_ANIM_META[key],im=new Image();im.decoding="async";
  if(!m.add){im.src=m.image;PR_IMG[key]=im;return im}
  const ls=[],h={complete:false,naturalWidth:0,src:im,
    addEventListener(ev,fn){ls.push([ev,fn])}};
  const fire=ev=>{for(const[e,fn]of ls.splice(0))if(e===ev)try{fn()}catch(err){prWarn(err)}};
  im.onload=()=>{const c=prLightToAlpha(im);h.src=c||im;h.naturalWidth=im.naturalWidth;h.complete=true;fire("load")};
  im.onerror=()=>{h.complete=true;fire("error")};
  im.src=m.image;PR_IMG[key]=h;return h;
}
function uiAnimPreload(keys){for(const k of keys)if(uiAnimHas(k))uiAnimImg(k)}
// Devolve {el, play(onEnd), stop(), done}. tint: pinta os quadros (luz branca → cor). add: desenha em "screen".
function uiAnim(key,o){
  o=o||{};
  const m=window.UI_ANIM_META[key],cv=document.createElement("canvas");
  cv.width=m.frameW;cv.height=m.frameH;cv.className="uiAnim "+(o.cls||"")+(o.add?" add":"");
  const ctx=cv.getContext("2d"),im=uiAnimImg(key),fps=o.fps||m.fps||24,n=m.frames.length;
  let raf=0,t0=0,last=-1,ended=false,onEnd=null;
  const draw=i=>{
    if(i===last)return;last=i;const f=m.frames[i],src=im.tagName?im:im.src;
    // Atlas de luz já vem com alfa (tools/ui_anim.py): não depende de mix-blend-mode, que falha dentro de transform/3D.
    ctx.globalCompositeOperation="source-over";ctx.clearRect(0,0,cv.width,cv.height);
    try{ctx.drawImage(src,f.x,f.y,f.w,f.h,0,0,cv.width,cv.height)}catch(e){}
    if(o.tint){ // pinta só onde há luz: multiply pinta tudo, destination-in devolve o alfa do quadro
      ctx.globalCompositeOperation="multiply";ctx.fillStyle=o.tint;ctx.fillRect(0,0,cv.width,cv.height);
      ctx.globalCompositeOperation="destination-in";try{ctx.drawImage(src,f.x,f.y,f.w,f.h,0,0,cv.width,cv.height)}catch(e){}
      ctx.globalCompositeOperation="source-over"}
  };
  const step=ts=>{
    if(!t0)t0=ts;let i=Math.floor((ts-t0)/1000*fps);
    if(o.loop)i%=n;else if(i>=n){draw(n-1);ended=true;raf=0;if(o.hideEnd)cv.style.opacity="0";const cb=onEnd;onEnd=null;if(cb)try{cb()}catch(e){prWarn(e)}return}
    draw(i);raf=requestAnimationFrame(step);
  };
  const api={el:cv,get done(){return ended},
    play(cb){onEnd=cb||null;ended=false;t0=0;last=-1;cancelAnimationFrame(raf);
      const go=()=>{raf=requestAnimationFrame(step)};
      if(im.complete&&im.naturalWidth)go();else{im.addEventListener("load",go,{once:true});im.addEventListener("error",()=>{ended=true;const c=onEnd;onEnd=null;if(c)c()},{once:true})}
      return api},
    stop(){cancelAnimationFrame(raf);raf=0},
    first(){if(im.complete&&im.naturalWidth)draw(0);else im.addEventListener("load",()=>draw(0),{once:true});return api}};
  return api;
}
// Luz aditiva tingida: atlas se existir, senão o brilho estático (grimFx) com animação CSS
function prFx(key,col,cls,staticKey){
  if(uiAnimHas(key)){const a=uiAnim(key,{add:true,tint:col,cls:"prFx "+(cls||""),hideEnd:true});a.play(()=>setTimeout(()=>a.el.remove(),50));return a.el}
  const d=typeof grimFx==="function"?grimFx(staticKey||"fx_rev_raios",col,"prFx prFxStatic "+(cls||"")):document.createElement("div");
  setTimeout(()=>d.remove(),1600);return d;
}

/* ---------- palco em tela cheia ---------- */
function prStage(title,col){
  let ov=$("prOv");if(ov)ov.remove();
  ov=document.createElement("div");ov.id="prOv";ov.style.setProperty("--rc",col);ov.setAttribute("role","dialog");ov.setAttribute("aria-label",title);
  const bg=document.createElement("div");bg.className="prBg";
  const tt=document.createElement("div");tt.className="prTitle";tt.textContent=title;
  const mid=document.createElement("div");mid.className="prMid";
  const loot=document.createElement("div");loot.className="prLoot";
  const lab=document.createElement("div");lab.className="prLab";
  const hint=document.createElement("div");hint.className="prHint";
  const row=document.createElement("div");row.className="prRow";
  const bar=document.createElement("div");bar.className="prBar";
  const skip=document.createElement("button");skip.type="button";skip.className="btn prSkip";skip.textContent="Pular";
  ov.append(bg,tt,loot,mid,lab,hint,row,bar,skip);document.body.appendChild(ov);
  requestAnimationFrame(()=>ov.classList.add("on"));
  const timers=[];
  const S={ov,tt,mid,loot,lab,hint,row,bar,skip,
    later(fn,ms){timers.push(setTimeout(()=>{try{fn()}catch(e){prWarn(e)}},ms))},
    clear(){timers.forEach(clearTimeout);timers.length=0},
    close(){S.clear();ov.classList.remove("on");setTimeout(()=>ov.remove(),260)},
    shake(){ov.classList.remove("shake");void ov.offsetWidth;ov.classList.add("shake")}};
  return S;
}

/* ---------- pacotinho na tela → rasga → cartas uma a uma ---------- */
// items: [{id, rar, isNew, n}] em qualquer ordem (sai da menos rara para a mais rara).
// o: {stage, title, finishLabel, onSummary(S, sumBox), onDone()}
function packReveal(items,o){
  o=o||{};
  items=items.filter(it=>C[it.id]).slice().sort((a,b)=>PR_RORD.indexOf(a.rar)-PR_RORD.indexOf(b.rar));
  const best=items.length?items[items.length-1].rar:"C",bc=prRarC(best),bi=PR_RORD.indexOf(best);
  const S=o.stage||prStage(o.title||"Pacote de cartas",bc);S.ov.style.setProperty("--rc",bc);S.ov.classList.add("r"+best);
  uiAnimPreload(["pack_tremer","pack_rasgar","carta_sair","carta_girar","fx_pack_abrir","fx_aura_loop",...new Set(items.map(it=>PR_FX_CARD[it.rar]))]);
  let phase="pack",idx=-1,cur=null,finished=false;

  // 1) pacote tremendo
  const pk=document.createElement("div");pk.className="prPack";
  let pkAnim=null;
  if(uiAnimHas("pack_tremer")){pkAnim=uiAnim("pack_tremer",{loop:true,cls:"prPackA"});pk.appendChild(pkAnim.el);pkAnim.play()}
  else if(uiArtHas("pack_fechado")){const im=new Image();im.src=UIART.pack_fechado.src;im.alt="Pacote de cartas";im.className="prPackImg";im.draggable=false;pk.appendChild(im);pk.classList.add("wob")}
  else{pk.textContent="✦";pk.classList.add("fb","wob")}
  pk.classList.add("drop");
  S.mid.textContent="";S.mid.appendChild(pk);
  S.hint.textContent="Toque no pacote para abrir";
  S.lab.textContent=items.length===1?"1 carta":items.length+" cartas";
  const nShake=bi>=3?6:bi>=2?4:3;for(let i=0;i<nShake;i++)S.later(()=>{try{sfx("chest_shake");haptic(8)}catch(e){}},600+i*320);

  const openPack=()=>{
    if(phase!=="pack")return;phase="tearing";S.hint.textContent="";S.lab.textContent="";
    const after=()=>{pk.classList.add("gone");S.later(nextCard,300)};
    const boom=()=>{
      try{sfx("chest_open");haptic(bi>=3?[30,40,60]:25)}catch(e){}
      pk.appendChild(prFx("fx_pack_abrir",bc,"prFxPack","fx_rev_rasgo"));
      try{flash(bc+"66",0.35);burstAt(pk,{n:bi>=3?50:28,col:[bc,"#fff2b0"],spd:260,star:true,life:0.9})}catch(e){}
    };
    if(uiAnimHas("pack_rasgar")){boom();if(pkAnim){pkAnim.stop();pkAnim.el.remove()}pk.querySelectorAll(".prPackImg").forEach(e=>e.remove());
      const a=uiAnim("pack_rasgar",{cls:"prPackA"});pk.prepend(a.el);a.play(()=>S.later(after,120))}
    else{
      // Rasgo montado com as peças paradas: aperta → a tira de cima (pack_topo) voa, sobra o corpo aberto (pack_aberto)
      pk.classList.remove("wob");pk.classList.add("charge");
      const im=pk.querySelector(".prPackImg"),seam=document.createElement("div");seam.className="prPackSeam";pk.appendChild(seam);
      S.later(()=>{
        pk.classList.remove("charge");pk.classList.add("torn");boom();
        if(im&&uiArtHas("pack_aberto")&&uiArtHas("pack_topo")){
          im.src=UIART.pack_aberto.src;
          const top=new Image();top.src=UIART.pack_topo.src;top.alt="";top.draggable=false;top.className="prPackTop";pk.appendChild(top);
        }else if(im&&uiArtHas("pack_aberto"))im.src=UIART.pack_aberto.src;
        S.later(()=>seam.remove(),500);S.later(after,620);
      },240);
    }
  };

  // 2) uma carta por vez, grande no centro
  const nextCard=()=>{
    if(cur){const old=cur;fly(old)}
    idx++;
    if(idx>=items.length){summary();return}
    phase="back";const it=items[idx],col=prRarC(it.rar),ri=PR_RORD.indexOf(it.rar);
    const box=document.createElement("div");box.className="prCard r"+it.rar;box.style.setProperty("--rc",col);box._it=it;
    if(ri>=2)box.appendChild(uiAnimHas("fx_aura_loop")?(()=>{const a=uiAnim("fx_aura_loop",{loop:true,add:true,tint:col,cls:"prAura"});a.play();box._aura=a;return a.el})():Object.assign(document.createElement("div"),{className:"prAura css"}));
    const flipper=document.createElement("div");flipper.className="prFlip";
    const back=document.createElement("div");back.className="prBack";
    if(uiAnimHas("carta_sair")){const a=uiAnim("carta_sair",{cls:"prBackA"});back.appendChild(a.el);a.play();box._sair=a}
    else if(uiArtHas("carta_verso")){const im=new Image();im.src=UIART.carta_verso.src;im.alt="";im.draggable=false;back.appendChild(im);box.classList.add("rise")}
    else{back.appendChild(makeCardBack(""));box.classList.add("rise")}
    const front=document.createElement("div");front.className="prFront";
    front.appendChild(makeCard(it.id,it.rar,true));
    flipper.append(back,front);box.appendChild(flipper);
    S.mid.textContent="";S.mid.appendChild(box);
    S.lab.textContent="";S.hint.textContent=items.length>1?(idx+1)+" de "+items.length+" · toque para revelar":"Toque para revelar";
    try{sfx("card_flip")}catch(e){}
    if(ri>=3){try{haptic([15,30,15])}catch(e){}}
    cur=box;
  };
  const reveal=()=>{
    if(phase!=="back"||!cur)return;phase="turning";
    const box=cur,it=box._it,col=prRarC(it.rar),ri=PR_RORD.indexOf(it.rar);
    const land=()=>{
      box.classList.add("up");phase="front";
      box.appendChild(prFx(PR_FX_CARD[it.rar],col,"prFxCard "+(ri>=3?"big":""),ri>=3?"fx_rev_lendario":ri>=2?"fx_rev_feixe":"fx_rev_aro"));
      try{sfx(it.rar==="S"?"rarity_s":it.rar==="L"||it.rar==="D"?"rarity_l":it.rar==="E"?"rarity_e":it.rar==="R"?"rarity_r":"rarity_c")}catch(e){}
      if(ri>=2){try{burstAt(box,{n:ri>=3?60:30,col:[col,"#ffffff"],spd:ri>=3?320:220,star:true,life:1});haptic(ri>=3?[30,40,60]:18)}catch(e){}}
      if(ri>=3){S.shake();try{flash(col+"77",0.5)}catch(e){}}
      const c=C[it.id],rn=it.rar==="D"?"Divino":it.rar==="S"?"Supremo":(RAR[it.rar]?RAR[it.rar].n:"");
      S.lab.innerHTML="";const nm=document.createElement("b");nm.textContent=c.n;
      const sub=document.createElement("span");sub.style.color=col;sub.textContent=rn+(it.n>0?" · +"+it.n+(it.n===1?" carta":" cartas"):"");
      S.lab.append(nm,sub);
      if(it.isNew){const nw=document.createElement("i");nw.className="prNew";nw.textContent="NOVO!";S.lab.appendChild(nw)}
      S.hint.textContent=idx+1<items.length?"Toque para a próxima":"Toque para continuar";
      if(box._aura){box._aura.stop();box._aura.el.remove()}else{const a=box.querySelector(".prAura");if(a)a.remove()}
    };
    if(uiAnimHas("carta_girar")){const back=box.querySelector(".prBack");back.textContent="";const a=uiAnim("carta_girar",{cls:"prBackA"});back.appendChild(a.el);a.play(()=>{box.classList.add("half");requestAnimationFrame(land)})}
    else{box.classList.add("turn");S.later(land,260)}
  };
  // carta revelada voa para a fileira de baixo
  const fly=box=>{
    const it=box._it,mini=document.createElement("button");mini.type="button";mini.className="prMini r"+it.rar;mini.style.setProperty("--rc",prRarC(it.rar));
    mini.appendChild(makeCard(it.id,it.rar,false));if(it.isNew)mini.classList.add("new");
    mini.onclick=e=>{e.stopPropagation();openCardView(it.id,it.rar)};
    S.row.appendChild(mini);requestAnimationFrame(()=>mini.classList.add("in"));
    box.remove();
  };
  const summary=()=>{
    if(finished)return;finished=true;phase="sum";cur=null;S.clear();
    S.mid.textContent="";S.lab.textContent="";S.hint.textContent="";S.skip.hidden=true;S.row.classList.add("sum");
    const sumBox=document.createElement("div");sumBox.className="prSum";S.mid.appendChild(sumBox);
    if(o.onSummary)try{o.onSummary(S,sumBox)}catch(e){prWarn(e)}
    const ok=document.createElement("button");ok.type="button";ok.className="btn botao prOk";ok.textContent=o.finishLabel||"Continuar";
    ok.onclick=e=>{e.stopPropagation();S.close();if(o.onDone)try{o.onDone()}catch(err){prWarn(err)}};
    S.bar.textContent="";S.bar.appendChild(ok);
    if(items.some(it=>it.isNew))try{sfx("win")}catch(e){}
  };
  const skipAll=()=>{
    if(finished)return;
    if(pkAnim)pkAnim.stop();
    if(cur&&cur.parentNode){if(!cur.classList.contains("up"))cur.classList.add("up");fly(cur);cur=null}
    for(let i=idx+1;i<items.length;i++){const b=document.createElement("div");b._it=items[i];fly(b)}
    idx=items.length;summary();
  };
  S.ov.onclick=e=>{
    if(e.target.closest("button"))return;
    if(phase==="pack")openPack();else if(phase==="back")reveal();else if(phase==="front")nextCard();
  };
  S.skip.hidden=false;S.skip.onclick=e=>{e.stopPropagation();skipAll()};
  S.later(()=>{if(phase==="pack")openPack()},6000); // abre sozinho se ninguém tocar
  if(o.skipNow)skipAll();
  return S;
}

/* ---------- baú: treme → abre → moedas/gemas + pacote ---------- */
function chestReveal(t,ch,rows,coins,gems){
  const items=rows.map(r=>({id:r.id,rar:C[r.id].rar,isNew:!!r.isNew,n:r.n}));
  const best=items.reduce((m,it)=>Math.max(m,PR_RORD.indexOf(it.rar)),0),bR=PR_RORD[best],bc=prRarC(bR);
  const S=prStage(ch.n,bc);S.ov.classList.add("chest");
  uiAnimPreload(["bau_"+t+"_abrir","fx_bau_explosao","fx_moedas"]);
  const kF="bau_"+t+"_fechado",kA="bau_"+t+"_aberto";
  const box=document.createElement("div");box.className="prChest shake"+(best>=3?" hard":"");
  const im=new Image();im.className="prChestImg";im.alt=ch.n;im.draggable=false;
  if(uiArtHas(kF))im.src=UIART[kF].src;else if(uiArtHas(kA)){im.src=UIART[kA].src;box.classList.add("dim")}
  box.appendChild(im);
  if(t==="e"&&ch.sch&&SCH[ch.sch]){const cr=document.createElement("div");cr.className="lsCrest";cr.appendChild(uiIcoEl("ico_sch_"+ch.sch,"lsCrestIco"));box.appendChild(cr)}
  S.mid.appendChild(box);S.hint.textContent="Toque para abrir";
  const nShake=best>=3?6:best>=2?4:3;for(let i=0;i<nShake;i++)S.later(()=>{try{sfx("chest_shake");haptic(10)}catch(e){}},200+i*280);
  let opened=false;
  const showLoot=()=>{
    S.loot.textContent="";
    const mk=(ico,val,cls)=>{const d=document.createElement("div");d.className="prLootIt "+cls;d.appendChild(uiIcoEl(ico,"prLootIco"));const n=document.createElement("b");n.className="num";n.textContent="+0";d.appendChild(n);S.loot.appendChild(d);requestAnimationFrame(()=>d.classList.add("in"));return n};
    const cn=mk("ico_moeda",coins,"coin");try{sfx("coin");countUp(cn,0,coins,0.8,v=>"+"+v)}catch(e){cn.textContent="+"+coins}
    if(gems>0)S.later(()=>{const gn=mk("ico_gema",gems,"gem");try{countUp(gn,0,gems,0.6,v=>"+"+v)}catch(e){gn.textContent="+"+gems}},350);
  };
  const open=()=>{
    if(opened)return;opened=true;S.clear();S.hint.textContent="";box.classList.remove("shake","hard","dim");
    const boom=()=>{
      try{sfx("chest_open");haptic(best>=3?[30,40,60]:25)}catch(e){}
      box.appendChild(prFx("fx_bau_explosao",bc,"prFxChest","fx_rev_lendario"));
      try{flash(bc+"88",best>=3?0.6:0.35);burstAt(box,{n:best>=3?60:35,col:[bc,"#fff2b0","#ffd66b"],spd:best>=3?360:260,star:true,life:1})}catch(e){}
    };
    const toPack=()=>{
      showLoot();
      if(uiAnimHas("fx_moedas"))S.ov.appendChild(prFx("fx_moedas","#ffe08a","prFxCoins"));
      else try{burstAt(box,{n:40,col:["#ffd66b","#e4b548","#fff2b0"],spd:300,star:false,life:1.1})}catch(e){}
      S.later(()=>{box.classList.add("away");S.later(()=>{box.remove();packReveal(items,{stage:S,skipNow:skipReq,finishLabel:"Continuar",onSummary:(S2,sb)=>{sb.classList.add("chestSum")}})},skipReq?120:380)},skipReq?250:900);
    };
    if(uiAnimHas("bau_"+t+"_abrir")){im.remove();const a=uiAnim("bau_"+t+"_abrir",{cls:"prChestA"});box.prepend(a.el);a.play(toPack);S.later(boom,850)} // ~quando a tampa abre no vídeo
    else{
      // Abertura montada com as imagens paradas: aperta → a tampa (recorte da imagem fechada) levanta e vaza luz
      // pela fresta → clarão → troca pela imagem aberta com um pulo.
      box.style.setProperty("--hy",(PR_HINGE[t]||44)+"%");
      const canLid=uiArtHas(kF)&&uiArtHas(kA);
      let lid=null,seam=null;
      if(canLid){lid=im.cloneNode();lid.className="prChestImg prLid";lid.alt="";im.classList.add("prBodyC");box.appendChild(lid);
        seam=document.createElement("div");seam.className="prSeam";box.appendChild(seam)}
      box.classList.add("charge");
      S.later(()=>box.classList.add("crack"),230);
      S.later(()=>{
        if(uiArtHas(kA))im.src=UIART[kA].src;
        im.classList.remove("prBodyC");if(lid)lid.remove();if(seam)seam.remove();
        box.classList.remove("charge","crack");box.classList.add("pop","open");boom();
        S.later(toPack,650);
      },canLid?560:260);
    }
  };
  S.ov.onclick=e=>{if(e.target.closest("button"))return;open()};
  let skipReq=false; // "Pular" no baú: abre e vai direto para o resumo das cartas
  S.skip.onclick=e=>{e.stopPropagation();skipReq=true;if(!opened)open()};
  S.later(open,5000); // abre sozinho se ninguém tocar (o toque é a graça)
  return S;
}
