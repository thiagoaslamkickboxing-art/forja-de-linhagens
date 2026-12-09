/* ================= Grimório: cartas novas + pacotinho de cartas (08/12/2026) ================= */
// Só interface: não toca em P nem na batalha. O que já foi visto fica no aparelho (localStorage GRIM_SEEN_KEY),
// fora do save. Na primeira vez, tudo o que o jogador já tem conta como visto (sem pacotinho gigante).
// Ao abrir o Grimório pela aba Heróis com cartas novas: pacotinho treme na cor da melhor raridade → toque rasga →
// cartas viradas em leque (a mais rara por último) → cada toque vira uma → progresso das escolas → Grimório.
// Com "Efeitos: Baixo" pula a animação (aviso curto e abre direto).
const GRIM_SEEN_KEY="forja-grim-seen-v1",GRIM_FAN_MAX=12,GRIM_RORD="CRELSD";
let grimSeenCache=null,grimPackOpen=false;

function grimKnownKeys(){
  const out=[];
  for(const id of ORDER){const c=C[id];
    if(c.tier===1){if(P.heroes[id])out.push(id+":"+c.rar)}
    else{const fr=P.foundR[id]||{};for(const r of RAR_ORD)if(fr[r])out.push(id+":"+r)}}
  for(const id of GODS)if(P.found[id])out.push(id+":D");
  return out;
}
function grimSeenLoad(){
  if(grimSeenCache)return grimSeenCache;
  let arr=null;try{const raw=localStorage.getItem(GRIM_SEEN_KEY);if(raw){const v=JSON.parse(raw);if(Array.isArray(v))arr=v}}catch(e){}
  if(!arr){arr=grimKnownKeys();grimSeenSave(new Set(arr))} // primeira vez: tudo visto
  grimSeenCache=new Set(arr);return grimSeenCache;
}
function grimSeenSave(set){grimSeenCache=set;try{localStorage.setItem(GRIM_SEEN_KEY,JSON.stringify([...set]))}catch(e){}}
function grimNewKeys(){const seen=grimSeenLoad();return grimKnownKeys().filter(k=>!seen.has(k))}
function grimMarkSeen(keys){const s=grimSeenLoad();for(const k of keys)s.add(k);grimSeenSave(s)}

/* ---------- botão-livro da aba Heróis ---------- */
let grimBtnN=-1;
function grimBtnRefresh(){
  try{
    const art=$("hGrimArt");
    if(art&&!art.firstChild){
      if(typeof uiArtHas==="function"&&uiArtHas("grim_livro")){const im=new Image();im.src=UIART.grim_livro.src;im.alt="";im.draggable=false;im.className="gBookImg";art.appendChild(im)}
      else art.textContent="📖";
    }
    const n=grimNewKeys().length;if(n===grimBtnN)return;grimBtnN=n;
    const b=$("hGrim"),nw=$("hGrimNew"),sub=$("hGrimSub");if(!b)return;
    b.classList.toggle("hasNew",n>0);
    if(nw){nw.hidden=!(n>0);nw.textContent="+"+n}
    if(sub)sub.textContent=n>0?(n===1?"1 carta nova para revelar!":n+" cartas novas para revelar!"):(typeof foundVerCount==="function"?"Versões descobertas: "+foundVerCount()+"/"+(FUSED.length*RAR_ORD.length):"Suas fusões e versões");
    // brilho: troca para a arte acesa se existir
    const im=art&&art.querySelector(".gBookImg");
    if(im&&typeof uiArtHas==="function")im.src=(n>0&&uiArtHas("grim_livro_brilho")?UIART.grim_livro_brilho:UIART.grim_livro).src;
  }catch(e){if(typeof juiceWarn==="function")juiceWarn(e)}
}
setInterval(()=>{if(typeof P!=="undefined"&&P&&!document.hidden)grimBtnRefresh()},1500);

/* ---------- livro aberto como fundo do Grimório ---------- */
function grimBookSkin(){
  try{const pn=$("grim")&&$("grim").querySelector(".panel");if(!pn)return;
    const ok=typeof uiArtHas==="function"&&uiArtHas("grim_aberto");
    pn.classList.toggle("grimBook",ok);if(ok)pn.style.setProperty("--grimBg","url("+UIART.grim_aberto.src+")")}catch(e){}
}

/* ---------- brilho aditivo pintado na cor da raridade/escola ---------- */
// Imagem branca sobre preto + camada de cor em multiply, tudo em "screen" sobre a cena.
function grimFx(key,col,cls){
  const d=document.createElement("div");d.className="gfx "+(cls||"");d.style.setProperty("--tc",col||"#fff");
  if(typeof uiArtHas==="function"&&uiArtHas(key)){const im=new Image();im.src=UIART[key].src;im.alt="";im.draggable=false;d.appendChild(im)}
  else d.classList.add("fb");
  return d;
}

/* ---------- abertura ---------- */
function grimOpenFromHome(){
  if(grimPackOpen)return;
  const keys=grimNewKeys();
  if(!keys.length){openGrim();return}
  if(typeof fxRich==="function"&&!fxRich()){
    grimMarkSeen(keys);grimBtnN=-1;grimBtnRefresh();
    try{hToast(keys.length===1?"1 carta nova no Grimório":keys.length+" cartas novas no Grimório")}catch(e){}
    openGrim();return;
  }
  grimPack(keys);
}

function grimPack(keys){
  grimPackOpen=true;
  const items=keys.map(k=>{const i=k.lastIndexOf(":");return{id:k.slice(0,i),rar:k.slice(i+1),k}})
    .filter(it=>C[it.id])
    .sort((a,b)=>GRIM_RORD.indexOf(a.rar)-GRIM_RORD.indexOf(b.rar)||(C[a.id].tier-C[b.id].tier));
  const shown=items.slice(-GRIM_FAN_MAX),extra=items.length-shown.length;
  const best=shown.length?shown[shown.length-1].rar:"C",bc=RAR[best]?RAR[best].c:best==="D"?"#ffe9a8":"#fff";
  const bi=GRIM_RORD.indexOf(best);
  const art=k=>typeof uiArtHas==="function"&&uiArtHas(k);

  let ov=$("grimPack");if(ov)ov.remove();
  ov=document.createElement("div");ov.id="grimPack";ov.className="gpk r"+best;ov.style.setProperty("--rc",bc);
  ov.setAttribute("role","dialog");ov.setAttribute("aria-label","Cartas novas");
  const bg=document.createElement("div");bg.className="gpkBg";
  const title=document.createElement("div");title.className="gpkTitle";title.textContent=items.length===1?"1 carta nova!":items.length+" cartas novas!";
  const stage=document.createElement("div");stage.className="gpkStage";
  const pack=document.createElement("div");pack.className="gpkPack";
  pack.appendChild(grimFx("fx_rev_raios",bc,"gpkRays"));
  let packImg;
  if(art("pack_fechado")){packImg=new Image();packImg.src=UIART.pack_fechado.src;packImg.alt="Pacote de cartas";packImg.className="gpkPackImg";packImg.draggable=false;pack.appendChild(packImg)}
  else{packImg=document.createElement("div");packImg.className="gpkPackImg fb";packImg.textContent="✦";pack.appendChild(packImg)}
  let topImg=null;if(art("pack_topo")){topImg=new Image();topImg.src=UIART.pack_topo.src;topImg.alt="";topImg.className="gpkTop";topImg.draggable=false;pack.appendChild(topImg)}
  const fan=document.createElement("div");fan.className="gpkFan";fan.hidden=true;
  stage.append(pack,fan);
  const hint=document.createElement("div");hint.className="gpkHint";hint.textContent="Toque no pacote para abrir";
  const sum=document.createElement("div");sum.className="gpkSum";sum.hidden=true;
  const bar=document.createElement("div");bar.className="gpkBar";
  const bAll=document.createElement("button");bAll.type="button";bAll.className="btn";bAll.textContent="Revelar tudo";bAll.hidden=true;
  const bGo=document.createElement("button");bGo.type="button";bGo.className="btn botao";bGo.textContent="Abrir o Grimório";bGo.hidden=true;
  const bSkip=document.createElement("button");bSkip.type="button";bSkip.className="btn gpkSkip";bSkip.textContent="Pular";
  bar.append(bAll,bGo);
  ov.append(bg,title,stage,hint,sum,bar,bSkip);
  document.body.appendChild(ov);
  requestAnimationFrame(()=>ov.classList.add("on"));

  const timers=[];const later=(fn,ms)=>timers.push(setTimeout(()=>{try{fn()}catch(e){if(typeof juiceWarn==="function")juiceWarn(e)}},ms));
  const nShake=bi>=3?6:bi>=2?4:3;for(let i=0;i<nShake;i++)later(()=>{try{sfx("chest_shake");haptic(10)}catch(e){}},500+i*280);

  let opened=false,closed=false,flipped=0;const cells=[];
  const close=()=>{
    if(closed)return;closed=true;timers.forEach(clearTimeout);
    grimMarkSeen(keys);grimBtnN=-1;grimBtnRefresh();
    ov.classList.remove("on");setTimeout(()=>{ov.remove();grimPackOpen=false},260);
    openGrim();
  };
  const showSum=()=>{
    if(!sum.hidden)return;
    const schs=Object.keys(SCH).filter(s=>items.some(it=>grimInSch(it.id,s))).slice(0,6); // escolas que avançaram (fusão conta nas duas)
    sum.textContent="";
    for(const s of schs){
      const pg=grimSchProg(s),row=document.createElement("div");row.className="gpkSumRow";row.style.setProperty("--sc",SCH[s].c);
      const ic=typeof uiIcoEl==="function"?uiIcoEl("ico_sch_"+s,"gpkSumIco"):document.createTextNode(SCH_ICO[s]||"");
      const nm=document.createElement("span");nm.className="gpkSumN";nm.textContent=SCH[s].n;
      const pb=document.createElement("div");pb.className="pb";const fi=document.createElement("i");pb.appendChild(fi);
      const ct=document.createElement("span");ct.className="gpkSumC num";ct.textContent=pg.got+"/"+pg.tot;
      const before=Math.max(0,pg.got-items.filter(it=>grimInSch(it.id,s)).length);
      fi.style.width=(pg.tot?before/pg.tot*100:0)+"%";
      requestAnimationFrame(()=>requestAnimationFrame(()=>{fi.style.width=(pg.tot?pg.got/pg.tot*100:0)+"%"}));
      row.append(ic,nm,pb,ct);
      if(pg.tot&&pg.got>=pg.tot){row.classList.add("full");const f=document.createElement("b");f.className="gpkFull";f.textContent="Escola completa!";row.appendChild(f);later(()=>{try{burstAt(row,{n:40,col:[SCH[s].c,"#fff2b0"],spd:240,star:true,life:1});sfx("win")}catch(e){}},500)}
      sum.appendChild(row);
    }
    if(extra>0){const ex=document.createElement("div");ex.className="gpkExtra";ex.textContent="+"+extra+(extra===1?" outra carta":" outras cartas")+" (veja no Grimório)";sum.appendChild(ex)}
    sum.hidden=false;bAll.hidden=true;bGo.hidden=false;bSkip.hidden=true;hint.textContent="";
  };
  const flip=(cell)=>{
    if(cell.classList.contains("up"))return;
    cell.classList.add("up");flipped++;
    const it=cell._it,r=it.rar,col=RAR[r]?RAR[r].c:"#ffe9a8",ri=GRIM_RORD.indexOf(r);
    try{sfx(r==="S"?"rarity_s":r==="L"||r==="D"?"rarity_l":r==="E"?"rarity_e":r==="R"?"rarity_r":"card_flip")}catch(e){}
    if(ri>=2){
      cell.appendChild(grimFx("fx_rev_feixe",col,"gpkBeam"));
      try{burstAt(cell,{n:ri>=3?42:22,col:[col,"#ffffff"],spd:ri>=3?260:200,star:true,life:0.9})}catch(e){}
      try{haptic(ri>=3?[30,40,50]:15)}catch(e){}
    }
    if(ri>=3){
      const big=grimFx(r==="S"||r==="D"?"fx_rev_supremo":"fx_rev_lendario",col,"gpkBoom");ov.appendChild(big);setTimeout(()=>big.remove(),1300);
      ov.classList.remove("shake");void ov.offsetWidth;ov.classList.add("shake");
      try{flash(col+"66",0.45)}catch(e){}
    }
    if(flipped>=cells.length)later(showSum,ri>=3?900:450);
  };
  const flipAll=()=>{bAll.hidden=true;let d=0;for(const c of cells)if(!c.classList.contains("up")){const cc=c;later(()=>flip(cc),d);d+=GRIM_RORD.indexOf(cc._it.rar)>=3?650:200}};
  const deal=()=>{
    pack.style.display="none";fan.hidden=false;
    shown.forEach((it,i)=>{
      const cell=document.createElement("button");cell.type="button";cell.className="gpkCard r"+it.rar;cell._it=it;
      cell.style.setProperty("--rc",RAR[it.rar]?RAR[it.rar].c:"#ffe9a8");cell.style.setProperty("--i",i);
      cell.setAttribute("aria-label","Virar carta "+(i+1));
      const inner=document.createElement("div");inner.className="gpkIn";
      const back=document.createElement("div");back.className="gpkBack";
      if(art("carta_verso")){const im=new Image();im.src=UIART.carta_verso.src;im.alt="";im.draggable=false;back.appendChild(im)}
      else back.appendChild(makeCardBack(""));
      const front=document.createElement("div");front.className="gpkFront";
      front.appendChild(makeCard(it.id,it.rar,false));
      const seal=document.createElement("div");seal.className="gpkSeal";
      if(art("grim_selo_nova")){const im=new Image();im.src=UIART.grim_selo_nova.src;im.alt="";im.draggable=false;seal.appendChild(im)}
      const st=document.createElement("span");st.textContent="NOVA";seal.appendChild(st);front.appendChild(seal);
      inner.append(back,front);cell.appendChild(inner);
      cell.onclick=e=>{e.stopPropagation();if(cell.classList.contains("up")){openCardView(it.id,it.rar==="D"?"D":it.rar)}else flip(cell)};
      fan.appendChild(cell);cells.push(cell);
      later(()=>{cell.classList.add("in");try{sfx("card_flip")}catch(e){}},80+i*90);
    });
    later(()=>{hint.textContent=cells.length>1?"Toque nas cartas para revelar":"Toque na carta para revelar";bAll.hidden=cells.length<2},120+shown.length*90);
  };
  const open=()=>{
    if(opened)return;opened=true;hint.textContent="";
    pack.classList.add("torn");
    if(art("pack_aberto")&&packImg.tagName==="IMG")packImg.src=UIART.pack_aberto.src;
    const tear=grimFx("fx_rev_rasgo",bc,"gpkTear");pack.appendChild(tear);
    try{sfx("chest_open");haptic(bi>=3?[30,40,60]:25);flash(bc+"88",bi>=3?0.6:0.35);burstAt(pack,{n:bi>=3?60:35,col:[bc,"#fff2b0","#ffd66b"],spd:bi>=3?340:260,star:true,life:1})}catch(e){}
    later(()=>{pack.classList.add("gone");deal()},520);
  };
  pack.onclick=e=>{e.stopPropagation();open()};
  ov.onclick=e=>{if(e.target.closest("button"))return;if(!opened)open()};
  bAll.onclick=e=>{e.stopPropagation();flipAll()};
  bGo.onclick=e=>{e.stopPropagation();close()};
  bSkip.onclick=e=>{e.stopPropagation();close()};
  later(open,4500); // abre sozinho se ninguém tocar
}
