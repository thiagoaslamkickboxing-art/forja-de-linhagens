/* ================= cartas do Grimório (molduras TCG por raridade) ================= */
// Zonas de cada moldura em % da carta [x0,y0,x1,y1]; medidas nas artes de public/img/cards/.
// Ao trocar uma moldura, refaça as medidas (art = janela verde detectada; demais zonas à mão).
const CARD_Z={
  C:{art:[11.07,8.61,88.68,55.27],name:[20.27,3.09,79.98,12.29],lvl:[6.72,4.01,17.16,11.04],sch:[82.84,4.01,93.28,11.04],rib:[2.24,55.77,97.39,59.7],txt:[11.94,66.39,88.31,91.14],sl:[4.35,87.96,18.03,97.16],sr:[81.84,87.96,95.52,97.16]},
  R:{art:[7.83,13.55,91.91,55.05],name:[17.97,4.88,82.16,10.35],lvl:[4.11,2.1,13.86,8.5],sch:[86.26,2.1,96.02,8.5],rib:[7.7,57.07,91.78,61.87],txt:[10.65,67.17,89.86,92.42],sl:[3.34,88.47,16.69,97.22],sr:[83.18,88.47,96.53,97.22]},
  E:{art:[16.48,11.94,83.27,52.97],name:[23.39,3.05,76.73,12.52],lvl:[7.03,3.71,17.21,10.63],sch:[83.15,3.71,93.33,10.63],rib:[10.06,54.12,90.06,60.3],txt:[14.3,63.59,85.82,89.13],sl:[5.82,89.29,17.45,97.2],sr:[82.42,89.29,94.06,97.2]},
  L:{art:[14.3,20.44,85.7,60.02],name:[22.48,11.07,77.76,18.81],lvl:[13.46,18.4,23.56,25.24],sch:[76.56,18.4,86.66,25.24],rib:[11.06,60.59,89.18,65.64],txt:[15.62,68.08,84.62,90.88],sl:[6.73,89.74,17.79,97.23],sr:[81.85,89.74,92.91,97.23]},
  S:{art:[13.54,21.53,86.34,59.65],name:[21.49,13.89,78.63,20.62],lvl:[10.81,12.16,19.75,18.08],sch:[80.37,12.16,89.32,18.08],rib:[9.69,60.56,91.06,65.65],txt:[14.41,69.93,85.71,91.78],sl:[6.46,88.74,17.39,95.97],sr:[82.24,88.74,93.17,95.97]}
};
CARD_Z.D={art:[22.14,22.66,77.74,61.49],name:[21.55,15.84,78.69,21.53],lvl:[6.31,16.0,15.83,22.5],sch:[84.17,16.0,93.69,22.5],rib:[23.33,62.96,76.9,66.86],txt:[23.1,69.78,77.14,91.71],sl:[6.67,89.11,18.57,97.24],sr:[81.67,89.11,93.57,97.24]};
const CARD_FR={C:"img/cards/card_C.webp",R:"img/cards/card_R.webp",E:"img/cards/card_E.webp",L:"img/cards/card_L.webp",S:"img/cards/card_S.webp",D:"img/cards/card_D.webp",back:"img/cards/card_back.webp"};
const SCH_ICO={F:"🔥",G:"❄️",L:"☀️",N:"🌿",R:"⚡",S:"🌑",T:"⛰️",W:"🌪️"};
let grimMode="cards";
try{grimMode=localStorage.getItem("grimMode")||"cards"}catch(e){}

function cardZone(el,z){el.style.left=z[0]+"%";el.style.top=z[1]+"%";el.style.width=(z[2]-z[0])+"%";el.style.height=(z[3]-z[1])+"%";return el}
function cardDiv(cls,txt){const d=document.createElement("div");d.className=cls;if(txt!=null)d.textContent=txt;return d}
function cardArtSrcs(c,rar){
  const ar=rar==="S"?"L":rar,out=[];
  if(typeof PAIR_OF!=="undefined"&&PAIR_OF[c.id]&&!(ar&&typeof ART!=="undefined"&&ART[c.id+"_"+ar])&&!(typeof ART!=="undefined"&&ART[c.id])){
    return cardArtSrcs(C[PAIR_OF[c.id]],rar);
  }
  if(c.tier>=2&&c.tier<5&&ar)out.push("img/"+c.id+"_"+ar+".webp","img/"+c.id+"_"+ar+".png"); // WebP primeiro (build/spirits-webp.mjs)
  out.push("img/"+c.id+".webp","img/"+c.id+".png");
  const fb=typeof artSrc==="function"?artSrc(c,rar):null;if(fb&&fb.src)out.push(fb.src);
  return out;
}
function cardStats(c,rar){
  const R=safeEntry(ROLE,c.role,"ROLE",ROLE.V),m=(RAR[rar]&&RAR[rar].m)||1;
  return{dmg:c.dmg*R.dmg*m,rate:c.rate,range:R.rng};
}
// Monta a frente da carta. rar: C/R/E/L/S (S = arte L + moldura Suprema) ou D (deuses).
function makeCard(id,rar,big){
  const c=C[id],fk=CARD_Z[rar]?rar:"C",Z=CARD_Z[fk];
  const card=cardDiv("tcg r-"+fk+(big?" big":" mini"));
  card.style.setProperty("--sc",SCH[c.s].c);card.style.setProperty("--fr","url("+CARD_FR[fk]+")");
  const bg=cardZone(cardDiv("tcgBg"),[Z.art[0]-0.6,Z.art[1]-0.6,Z.art[2]+0.6,Z.art[3]+0.6]);
  const artBox=cardZone(cardDiv("tcgArt"),Z.art);
  const srcs=cardArtSrcs(c,rar);let si=0;
  const im=new Image();im.alt=c.n;im.decoding="async";im.loading="lazy";
  im.onerror=()=>{si++;if(si<srcs.length)im.src=srcs[si];else{im.remove();artBox.appendChild(icon(c,big?160:64,false,rar==="D"?"D":rar))}};
  im.src=srcs[0];artBox.appendChild(im);
  if(typeof PAIR_OF!=="undefined"&&PAIR_OF[id]&&typeof hasOwnArt==="function"&&!hasOwnArt(c,rar)){
    const fb=cardDiv("tcgFamB",typeof FAMILY!=="undefined"&&FAMILY[id]==="fr"?"🛡":"🏹");
    fb.style.cssText="position:absolute;right:4%;bottom:4%;z-index:2;font-size:"+(big?"9cqw":"12cqw")+";background:#0b120fcc;border:1px solid #ffe9a388;border-radius:99px;padding:2% 5%;line-height:1";
    artBox.appendChild(fb);
  }
  const fr=new Image();fr.className="tcgFrame";fr.alt="";fr.src=CARD_FR[fk];fr.draggable=false;
  const shine=cardDiv("tcgShine");
  const nm=cardZone(cardDiv("tcgName"),Z.name);const ns=document.createElement("span");ns.textContent=c.n;
  let nfs=Math.max(big?4.6:5,Math.min(big?6.6:7.4,(big?104:92)/Math.max(8,c.n.length)));
  const nw=(Z.name[2]-Z.name[0])*0.94,nh=(Z.name[3]-Z.name[1])*1.5; // 1.5 = altura/largura da carta (2:3), em cqw
  if(c.n.length*nfs*0.62>nw)nfs=Math.min(nfs,nh/2.15);else nfs=Math.min(nfs,nh/1.15);
  ns.style.fontSize=nfs.toFixed(2)+"cqw";nm.appendChild(ns);
  const lv=cardZone(cardDiv("tcgLvl tcgSock",c.tier===5?"✦":String(c.tier)),Z.lvl);lv.title="Nível "+c.tier;
  const sc=cardZone(cardDiv("tcgSch tcgSock"),Z.sch);sc.title=SCH[c.s].n;
  if(typeof uiIcoEl==="function")sc.appendChild(uiIcoEl("ico_sch_"+c.s,"tcgSchIco"));else sc.textContent=SCH_ICO[c.s]||"?";
  const s=cardStats(c,rar);
  const sl=cardZone(cardDiv("tcgStat"),Z.sl);const dv=Math.round(s.dmg);sl.innerHTML="<i>⚔</i>"+dv;sl.title="Dano-base";if(dv>=100)sl.style.fontSize=(dv>=1000?4.2:5.2)+"cqw";
  const sr=cardZone(cardDiv("tcgStat"),Z.sr);sr.innerHTML="<i>⚡</i>"+s.rate.toFixed(1);sr.title="Ataques por segundo";
  card.append(bg,artBox,fr,shine,nm,lv,sc,sl,sr);
  if(big){
    const tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});
    const rib=cardZone(cardDiv("tcgRib"),Z.rib);
    rib.textContent=tr.n+" · "+(rar==="D"?"Divino":rar==="S"?"Supremo":RAR[rar].n);
    const tx=cardZone(cardDiv("tcgTxt"),Z.txt),ab=ABIL[id];
    if(ab){const h=document.createElement("b");h.textContent=ab.trigs.map(k=>safeEntry(TRIG,k,"TRIG",{ico:"?"}).ico).join(" ")+" ";tx.append(h,document.createTextNode(ab.desc))}
    {const frd=heroFroleDesc(id);if(frd){const ln=document.createElement("span"),b=document.createElement("b");b.textContent="◆ ";ln.append(b,document.createTextNode(frd));tx.appendChild(ln)}} // função da fusão (FROLE)
    if(!ab)for(const[t,pv]of c.fx){const fi=safeEntry(FX,t,"FX",{n:"?",d:""}),ln=document.createElement("span");const b=document.createElement("b");b.textContent=fi.n+" "+pv+" ";ln.append(b,document.createTextNode(fi.d));tx.appendChild(ln)}
    const fl=document.createElement("em");fl.textContent=c.desc;tx.appendChild(fl);
    const tl=tx.textContent.length;const tk=170*((Z.txt[2]-Z.txt[0])/70)*Math.sqrt((Z.txt[3]-Z.txt[1])/25);tx.style.fontSize=(3.9*Math.min(1,Math.sqrt(tk/Math.max(1,tl)))).toFixed(2)+"cqw";
    card.append(rib,tx);
  }else{
    const tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});
    const tx=cardZone(cardDiv("tcgTxt tcgMiniTxt"),Z.txt);
    const rl=document.createElement("b");rl.textContent=tr.n;tx.appendChild(rl);
    const lg=heroTags(id).map(k=>safeEntry(LINEAGE_META,k,"LINEAGE_META",{ico:""}).ico).join(" ");
    if(lg){const sp=document.createElement("span");sp.textContent=lg;tx.appendChild(sp)}
    card.appendChild(tx);
  }
  if(fk==="S"||fk==="D"){for(let i=0;i<(big?10:4);i++){const p=cardDiv("tcgSpark");p.style.left=(8+Math.random()*84)+"%";p.style.top=(8+Math.random()*84)+"%";p.style.animationDelay=(-Math.random()*3).toFixed(2)+"s";card.appendChild(p)}}
  return card;
}
function makeCardBack(label){
  const card=cardDiv("tcg back mini");
  const fr=new Image();fr.className="tcgFrame";fr.alt="";
  const useT1=!!(P.cos&&P.cos.back==="t1"&&typeof uiArtHas==="function"&&uiArtHas("pas_verso_t1"));
  fr.src=useT1?"img/ui/pas_verso_t1.png":CARD_FR.back;
  fr.draggable=false;card.appendChild(fr);
  if(label)card.appendChild(cardDiv("tcgBackLb",label));
  return card;
}
let _cardGyroUnsub=null;
function _clearCardGyro(){if(_cardGyroUnsub){_cardGyroUnsub();_cardGyroUnsub=null}}
function cardTilt(el){
  let touchOn=false;
  const mv=e=>{touchOn=true;const r=el.getBoundingClientRect(),x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));
    el.style.setProperty("--rx",((0.5-y)*20).toFixed(1)+"deg");el.style.setProperty("--ry",((x-0.5)*24).toFixed(1)+"deg");
    el.style.setProperty("--mx",(x*100).toFixed(0)+"%");el.style.setProperty("--my",(y*100).toFixed(0)+"%");el.classList.add("tilt")};
  const applyGyro=(gx,gy)=>{
    if(touchOn)return;
    if(Math.abs(gx)>0.01||Math.abs(gy)>0.01){
      el.style.setProperty("--rx",(-gy*12).toFixed(1)+"deg");
      el.style.setProperty("--ry",(gx*14).toFixed(1)+"deg");
      el.style.setProperty("--mx",(50+gx*42).toFixed(0)+"%");
      el.style.setProperty("--my",(50+gy*42).toFixed(0)+"%");
      el.classList.add("tilt");
    }else{
      el.classList.remove("tilt");el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg");
    }
  };
  const lv=()=>{touchOn=false;const v=typeof gyroVal==="function"?gyroVal():{x:0,y:0};applyGyro(v.x,v.y)};
  el.addEventListener("pointermove",mv);el.addEventListener("pointerdown",mv);
  el.addEventListener("pointerleave",lv);el.addEventListener("pointerup",lv);el.addEventListener("pointercancel",lv);
  _clearCardGyro();
  if(typeof gyroSub==="function"){
    _cardGyroUnsub=gyroSub(applyGyro);
    const v=typeof gyroVal==="function"?gyroVal():{x:0,y:0};
    applyGyro(v.x,v.y);
  }
}
function cardKnown(id){
  const c=C[id];
  if(c.tier===1)return!!P.heroes[id];
  if(c.tier===5)return!!P.found[id];
  const fr=P.foundR[id]||{};return!!P.found[id]||RAR_ORD.some(r=>fr[r]);
}
function cardBestRar(id){
  const c=C[id];if(c.tier===1)return c.rar;if(c.tier===5)return"D";
  const b=P.bestRar[id];if(b&&RAR[b])return b;
  const fr=P.foundR[id]||{};let best="C";for(const r of RAR_ORD)if(fr[r])best=r;return best;
}

/* ---------- visualizador ampliado ---------- */
function openCardView(id,rar){
  const c=C[id];let cv=$("cardView");
  if(!cv){cv=document.createElement("div");cv.id="cardView";document.body.appendChild(cv);
    cv.addEventListener("click",e=>{if(e.target===cv||e.target.classList.contains("cvStage"))closeCardView()})}
  cv.textContent="";
  const x=document.createElement("button");x.type="button";x.className="cvX";x.textContent="✕";x.setAttribute("aria-label","Fechar");x.onclick=closeCardView;
  const stage=cardDiv("cvStage"),wrap=cardDiv("cvWrap");
  const card=makeCard(id,rar,true);wrap.appendChild(card);stage.appendChild(wrap);cardTilt(wrap);
  const info=cardDiv("cvInfo");
  if(c.tier>=2&&c.tier<5){
    const tabs=cardDiv("cvTabs"),fr=P.foundR[id]||{};
    for(const r of RAR_ORD){const b=document.createElement("button");b.type="button";b.className="cvTab"+(r===rar?" on":"");
      b.textContent=r==="S"?"Supremo":RAR[r].n;b.style.setProperty("--rc",RAR[r].c);
      if(!fr[r]){b.disabled=true;b.title="Versão ainda não descoberta"}else b.onclick=()=>openCardView(id,r);
      tabs.appendChild(b)}
    info.appendChild(tabs);
    const rc=cardDiv("cvRec","Receita: "+c.rec.split(" ").map(k=>SCH[k[0]].n+" + "+SCH[k[1]].n).join("  ou  "));info.appendChild(rc);
  }
  const f=cardDiv("fx");chips(f,c);
  if(rar!==c.rar&&RAR[rar]){const ri=RAR[rar],sp=document.createElement("span");sp.className="chip";sp.style.borderColor=ri.c;sp.style.color=ri.c;sp.textContent=rar==="S"?"Supremo":ri.n;f.appendChild(sp)}
  for(const ltg of heroTags(id)){const m=safeEntry(LINEAGE_META,ltg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff",d:""}),sp=document.createElement("span");sp.className="chip";sp.style.borderColor=m.c;sp.style.color=m.c;sp.textContent=m.ico+" "+m.n;sp.title=m.d;f.appendChild(sp)}
  const s=cardStats(c,rar);
  const st2=cardDiv("cvStats","Dano-base "+s.dmg.toFixed(1)+" · "+s.rate.toFixed(2)+" atq/s · alcance "+s.range.toFixed(1)+" (sem nível nem bônus)");
  info.append(f,st2);
  if(c.tier>=2&&typeof LORE!=="undefined"){
    const isGod=c.tier===5,nv=isGod?0:mastVers(id),unlocked=isGod?!!P.found[id]:nv>=5,txt=LORE[id];
    if(unlocked&&txt){
      const lb=cardDiv("cvLore"),lh=document.createElement("b"),lp=document.createElement("span");
      lh.textContent="📜 Crônica";lp.textContent=txt;lb.append(lh,lp);info.appendChild(lb);
    }else if(!isGod){
      info.appendChild(cardDiv("cvLore lock","🔒 Lore: obtenha as 5 versões ("+nv+"/5)"));
    }
  }
  if(c.tier===5&&P.found[id]&&typeof playGodVideo==="function"){const rb=document.createElement("button");rb.type="button";rb.className="btn cvVid";rb.textContent="▶ Rever cena";rb.onclick=()=>{closeCardView();playGodVideo(c,{isFirst:false,isReplay:true})};info.appendChild(rb)}
  if(typeof gyroNeedsIosPerm==="function"&&gyroNeedsIosPerm()){
    const gb=document.createElement("button");gb.type="button";gb.className="btn cvVid";gb.textContent="Ativar movimento";
    gb.onclick=()=>{gyroRequestPerm().then(ok=>{if(ok)gb.remove()})};
    info.appendChild(gb);
  }
  cv.append(x,stage,info);
  cv.classList.remove("on");void cv.offsetWidth;cv.classList.add("on");
  try{sfx(rar==="S"?"rarity_s":rar==="L"||rar==="D"?"rarity_l":rar==="E"?"rarity_e":rar==="R"?"rarity_r":"rarity_c")}catch(e){}
}
function closeCardView(){_clearCardGyro();const cv=$("cardView");if(cv)cv.classList.remove("on")}
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCardView()});

/* ---------- grade no Grimório ---------- */
function grimModeBar(list){
  const bar=cardDiv("gMode");
  for(const[k,t]of[["cards","🃏 Cartas"],["list","☰ Lista"]]){const b=document.createElement("button");b.type="button";b.className="btn"+(grimMode===k?" on":"");b.textContent=t;
    b.onclick=()=>{grimMode=k;try{localStorage.setItem("grimMode",k)}catch(e){}openGrim()};bar.appendChild(b)}
  list.appendChild(bar);
}
/* ---------- fitas das escolas (filtro do Grimório, vale para Cartas e Lista) ---------- */
let grimSch="all";
try{const v=localStorage.getItem("grimSch");if(v&&(v==="all"||SCH[v]))grimSch=v}catch(e){}
// A carta entra na fita da sua escola e, se for fusão, também nas escolas da receita (Luz+Fogo aparece nas duas)
function grimInSch(id,s){
  const c=C[id];if(!c)return false;if(s==="all"||c.s===s)return true;
  return c.tier>=2&&c.tier<5&&typeof c.rec==="string"&&c.rec.split(" ").some(k=>k.indexOf(s)>=0);
}
function grimSchOk(id){return grimInSch(id,grimSch)}
// Progresso da escola: heróis de nível 1 + cada versão (C/R/E/L/S) das fusões + Deuses
function grimSchProg(s){
  let got=0,tot=0;
  for(const id of ORDER){const c=C[id];if(!grimInSch(id,s))continue;
    if(c.tier===1){tot++;if(P.heroes[id])got++}
    else{const fr=P.foundR[id]||{};tot+=RAR_ORD.length;for(const r of RAR_ORD)if(fr[r])got++}}
  for(const id of GODS){if(!grimInSch(id,s))continue;tot++;if(P.found[id])got++}
  return{got,tot};
}
function grimSchBar(list){
  const bar=cardDiv("gSchBar"),hasFita=typeof uiArtHas==="function"&&uiArtHas("grim_fita");
  const mk=(s)=>{
    const on=grimSch===s,pg=grimSchProg(s),b=document.createElement("button");b.type="button";
    b.className="gFita"+(on?" on":"")+(hasFita?" art":"")+(s!=="all"&&typeof isSchoolUnlocked==="function"&&!isSchoolUnlocked(s)?" lock":"");
    b.style.setProperty("--sc",s==="all"?"#ffb83d":SCH[s].c);
    b.setAttribute("aria-pressed",on?"true":"false");
    b.setAttribute("aria-label",(s==="all"?"Todas as escolas":SCH[s].n)+": "+pg.got+" de "+pg.tot);
    if(hasFita){const im=new Image();im.className="gFitaImg";im.src=UIART.grim_fita.src;im.alt="";im.draggable=false;b.appendChild(im);b.appendChild(cardDiv("gFitaTint"))}
    const crest=cardDiv("gFitaCrest");
    if(s==="all")crest.textContent="✦";else crest.appendChild(typeof uiIcoEl==="function"?uiIcoEl("ico_sch_"+s,"gFitaIco"):document.createTextNode(SCH_ICO[s]||"?"));
    const nm=cardDiv("gFitaN",s==="all"?"Todas":SCH[s].n);
    const ct=cardDiv("gFitaC",pg.got+"/"+pg.tot);
    if(pg.tot&&pg.got>=pg.tot)b.classList.add("full");
    b.append(crest,nm,ct);
    b.onclick=()=>{grimSch=s;try{localStorage.setItem("grimSch",s)}catch(e){}try{sfx("card_flip")}catch(e){}openGrim()};
    return b;
  };
  bar.appendChild(mk("all"));
  for(const s in SCH){if(FUSED_BY_SCH[s]||ORDER.some(id=>C[id].s===s))bar.appendChild(mk(s))}
  list.appendChild(bar);
  // mantém a fita escolhida visível na rolagem horizontal
  const on=bar.querySelector(".gFita.on");if(on)requestAnimationFrame(()=>{try{on.scrollIntoView({block:"nearest",inline:"center"})}catch(e){}});
}
function renderGrimCards(list){
  for(let t=1;t<=5;t++){
    const ids=(t===5?GODS:ORDER.filter(id=>C[id].tier===t)).filter(grimSchOk);
    if(!ids.length)continue;
    const h=document.createElement("h3");
    if(t===5){const got=ids.filter(id=>!!P.found[id]).length;h.textContent="✦ Panteão · Deuses · "+got+"/"+ids.length+(areGodsUnlocked()?"":" · 🔒 Reino 6")}
    else{const got=ids.filter(cardKnown).length;h.textContent="Nível "+t+" · "+got+"/"+ids.length+(t>1&&plvl()<FUSE_LV[t]?" (abre no nível "+FUSE_LV[t]+" de jogador)":"")}
    list.appendChild(h);
    const grid=cardDiv("tcgGrid");
    for(const id of ids){
      const c=C[id],known=cardKnown(id),cell=cardDiv("tcgCell");
      if(!known){
        const unl=t===5?areGodsUnlocked():isFusionUnlocked(c);
        const req=t===1?schoolRealm(c.s):t===5?6:fusionUnlockRealm(c);
        if(unl&&typeof uiArtHas==="function"&&uiArtHas("grim_silhueta")){const sc=cardDiv("tcg back mini gSil"),im=new Image();im.className="tcgFrame";im.alt="Ainda não descoberto";im.src=UIART.grim_silhueta.src;im.draggable=false;sc.appendChild(im);cell.appendChild(sc)}
        else cell.appendChild(makeCardBack(unl?"?":"🔒 Reino "+req));
        cell.classList.add("lock");grid.appendChild(cell);continue;
      }
      const r=cardBestRar(id),card=makeCard(id,r,false);
      cell.appendChild(card);
      if(t>=2&&t<5){const fr=P.foundR[id]||{},dots=cardDiv("tcgDots");
        for(const rr of RAR_ORD){const d=document.createElement("i");if(fr[rr]){d.style.background=RAR[rr].c;d.title=rr==="S"?"Supremo":RAR[rr].n}dots.appendChild(d)}
        cell.appendChild(dots)}
      cell.onclick=()=>openCardView(id,r);
      grid.appendChild(cell);
    }
    list.appendChild(grid);
  }
}
