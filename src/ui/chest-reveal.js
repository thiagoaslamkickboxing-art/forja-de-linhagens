/* ================= abertura de baú em etapas ================= */
// openChest (meta/altar.js) decide o conteúdo; aqui só se mostra. Sequência: baú grande tremendo com o brilho da
// melhor raridade → toque (ou 1,5 s) → clarão e partículas → cartas viram uma a uma (Épico e Lendário com pausa)
// → moedas contando. Tocar durante a revelação mostra tudo. Com "Efeitos: Baixo" fica a lista simples de antes.
let lootTimers=[];
function lootClear(){lootTimers.forEach(clearTimeout);lootTimers=[]}
function lootLater(fn,ms){lootTimers.push(setTimeout(()=>{try{fn()}catch(e){juiceWarn(e)}},ms))}
function lootRow(r){
  const c=C[r.id],el=document.createElement("div");el.className="lt";el.style.borderLeftColor=RAR[c.rar].c;
  const tx=document.createElement("div"),n=document.createElement("div");n.className="n";n.textContent=c.n;
  const d=document.createElement("div");d.className="d";d.style.color=RAR[c.rar].c;d.textContent=RAR[c.rar].n+(r.n>0?" · +"+r.n+" cartas":"");
  tx.append(n,d);el.append(icon(c,48),tx);
  if(r.isNew){const nw=document.createElement("div");nw.className="new";nw.textContent="NOVO";el.appendChild(nw)}
  return el;
}
function lootCoinRow(coins){
  const cr=document.createElement("div");cr.className="lt";cr.style.borderLeftColor="#e4b548";
  const cn=document.createElement("div");cn.className="n";cn.textContent="+"+coins+" moedas";cr.appendChild(cn);return cr;
}
function showLoot(t,ch,rows,coins){
  lootClear();
  const sheet=$("loot"),list=$("lootList"),stage=$("lootStage"),ok=$("lootOk");
  $("lootName").textContent=ch.n;list.textContent="";ok.hidden=false;sheet.onclick=null;
  const anyNew=rows.some(r=>r.isNew);
  // modo simples (igual a antes)
  if(!fxRich()||!stage){
    if(stage)stage.hidden=true;
    rows.forEach((r,i)=>{const el=lootRow(r);el.style.animationDelay=(i*0.18)+"s";list.appendChild(el)});
    const cr=lootCoinRow(coins);cr.style.animationDelay=(rows.length*0.18)+"s";list.appendChild(cr);
    sfx(anyNew?"win":"discover");sheet.classList.add("on");renderHome();return;
  }
  // abertura nova (ui/pack-reveal.js): baú abre → moedas + pacotinho → cartas uma a uma. Sem a arte do baú, segue a de antes.
  if(typeof chestReveal==="function"&&typeof uiArtHas==="function"&&(uiArtHas("bau_"+t+"_fechado")||uiArtHas("bau_"+t+"_aberto"))){
    try{if(stage)stage.hidden=true;chestReveal(t,ch,rows,coins,0);renderHome();return}
    catch(e){console.warn("[baú] abertura nova falhou, usando a antiga:",e);const o=$("prOv");if(o)o.remove()}
  }
  const best=rows.reduce((m,r)=>Math.max(m,"CREL".indexOf(C[r.id].rar)),0),bR="CREL"[best],bC=RAR[bR].c;
  // 1) baú grande (com verso da temporada se equipado)
  stage.hidden=false;stage.textContent="";stage.className="lootStage r"+bR;stage.style.setProperty("--rc",bC);
  const useCosBack=!!(P.cos&&P.cos.back==="t1"&&typeof uiArtHas==="function"&&uiArtHas("pas_verso_t1"));
  if(useCosBack){const bk=new Image();bk.className="lsCosBack";bk.src="img/ui/pas_verso_t1.png";bk.alt="";stage.appendChild(bk)}
  const box=document.createElement("div");box.className="lsChest";
  // arte pintada do baú (fechado → aberto); sem a arte fechada, usa a aberta escurecida; sem nenhuma, o baú desenhado
  const hasA=k=>typeof uiArtHas==="function"&&uiArtHas(k);
  const kF="bau_"+t+"_fechado",kA="bau_"+t+"_aberto";let chestImg=null;
  if(hasA(kF)||hasA(kA)){
    box.classList.add("art");if(!hasA(kF))box.classList.add("noClosed");
    chestImg=new Image();chestImg.className="lsChestImg";chestImg.alt=ch.n;chestImg.draggable=false;
    chestImg.onload=()=>{if(chestImg.naturalWidth)box.style.aspectRatio=chestImg.naturalWidth+"/"+chestImg.naturalHeight}; // % do brasão batem com a arte
    chestImg.onerror=()=>{chestImg.remove();box.classList.remove("art","noClosed");box.appendChild(drawChest(t,150))};
    chestImg.src=UIART[hasA(kF)?kF:kA].src;box.appendChild(chestImg);
    if(t==="e"&&ch.sch&&SCH[ch.sch]&&typeof uiIcoEl==="function"){const cr=document.createElement("div");cr.className="lsCrest";cr.appendChild(uiIcoEl("ico_sch_"+ch.sch,"lsCrestIco"));box.appendChild(cr)}
    box.appendChild(grimFx("fx_rev_raios",bC,"lsRays"));
  }else box.appendChild(drawChest(t,150));
  const hint=document.createElement("div");hint.className="lsHint";hint.textContent="Toque para abrir";
  stage.append(box,hint);ok.hidden=true;sheet.classList.add("on");renderHome();
  const nShake=best>=3?6:best>=2?4:3;
  for(let i=0;i<nShake;i++)lootLater(()=>{sfx("chest_shake");haptic(10)},150+i*260);
  let opened=false,done=false;const els=[];let coinEl=null;
  const finishAll=()=>{
    if(done)return;done=true;lootClear();
    for(const el of els){el.style.visibility="";el.classList.add("go")}
    if(coinEl){coinEl.el.style.visibility="";coinEl.el.classList.add("go");coinEl.n.textContent="+"+coins+" moedas"}
    ok.hidden=false;
  };
  // 3) cartas uma a uma
  const reveal=()=>{
    stage.hidden=true;let d=0;
    rows.forEach(r=>{
      const rr=C[r.id].rar,el=lootRow(r);el.classList.add("flip","r"+rr);el.style.setProperty("--rc",RAR[rr].c);el.style.visibility="hidden";
      list.appendChild(el);els.push(el);
      d+=rr==="L"?520:rr==="E"?260:0; // pausa antes das raras
      lootLater(()=>{
        el.style.visibility="";el.classList.add("go");
        sfx(rr==="L"?"rarity_l":rr==="E"?"rarity_e":"card_flip");
        if(rr==="L"||rr==="E"){
          burstAt(el,{n:rr==="L"?40:20,col:[RAR[rr].c,"#ffffff"],spd:200,star:true,life:0.8});
          if(window.MENUFX&&window.MENUFX.on&&el.getBoundingClientRect){const rc=el.getBoundingClientRect();window.MENUFX.claim(rc.left+rc.width/2,rc.top+rc.height/2,RAR[rr].c)}
          haptic(rr==="L"?40:15);
        }
        if(rr==="L")flash(RAR.L.c+"55",0.4);
      },d);
      d+=rr==="L"?700:330;
    });
    const cr=lootCoinRow(coins),cn=cr.querySelector(".n");cr.classList.add("flip");cr.style.visibility="hidden";list.appendChild(cr);coinEl={el:cr,n:cn};
    lootLater(()=>{cr.style.visibility="";cr.classList.add("go");sfx("coin");countUp(cn,0,coins,0.7,v=>"+"+v+" moedas")},d);
    lootLater(()=>{if(anyNew)sfx("win");done=true;ok.hidden=false},d+450);
  };
  // 2) abre: clarão e partículas na cor da melhor raridade
  const open=()=>{
    if(opened)return;opened=true;lootClear();
    box.classList.add("open");hint.textContent="";
    if(chestImg&&hasA(kA)){chestImg.src=UIART[kA].src;box.classList.remove("noClosed")}
    if(chestImg){box.appendChild(grimFx("fx_rev_feixe",bC,"lsBeam"));if(best>=3)box.appendChild(grimFx("fx_rev_lendario",bC,"lsBoom"))}sfx("chest_open");haptic(best>=3?[30,40,60]:25);
    flash(bC+"aa",best>=3?0.7:0.4);
    burstAt(box,{n:best>=3?70:best>=2?45:28,col:[bC,"#fff2b0","#ffd66b"],spd:best>=3?380:280,star:true,life:1.1});
    if(window.MENUFX&&window.MENUFX.on&&box.getBoundingClientRect){const rc=box.getBoundingClientRect();window.MENUFX.claim(rc.left+rc.width/2,rc.top+rc.height/2,bC)}
    lootLater(reveal,best>=3?650:420);
  };
  sheet.onclick=e=>{if(e.target.closest("button"))return;if(!opened)open();else if(!done&&stage.hidden)finishAll()};
  lootLater(open,best>=3?2200:1500); // abre sozinho se ninguém tocar
}
