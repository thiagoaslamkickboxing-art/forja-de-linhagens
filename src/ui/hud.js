/* ================= interface ================= */
let toastT=0;
function toast(a,b,ms){const t=$("toast");t.textContent=a;if(b){const s=document.createElement("span");s.textContent=b;t.appendChild(s)}t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),ms||2600)}
function chips(el,c,u){
  if(!el||!c)return;
  el.textContent="";
  const add=(t,col)=>{const s=document.createElement("span");s.className="chip";s.textContent=t;if(col)s.style.borderColor=col;el.appendChild(s)};
  const sch=safeEntry(SCH,c.s,"SCH",{n:"?",c:"#fff"});
  add("Nível "+c.tier,"#e4b548");add(sch.n,sch.c);const r=u?u.rar:c.rar;if(r){const ri=safeEntry(RAR,r,"RAR",{n:"?",c:"#fff"});add(ri.n,ri.c)}
  for(const[t,p]of (u?unitFx(u):c.fx)){const fi=safeEntry(FX,t,"FX",{n:"?"});add(fi.n+" "+p)}
  if(u){const s=st(u);add("Dano "+s.dmg.toFixed(1));add(s.rate.toFixed(2)+" atq/s");add("Alcance "+s.range.toFixed(1));add("Poder ×"+u.pw.toFixed(2))}
}
function tick(){
  try{
    if(!G)return;
    $("vGold").textContent=Math.floor(G.gold);$("vLives").textContent=Math.ceil(G.lives);
    const c=cost();$("vCost").textContent=G.noSummon?"Bloq.":c;
    const bSum=$("bSummon");bSum.disabled=!!G.noSummon;bSum.classList.toggle("poor",!G.noSummon&&G.gold<c);
    if(G.ph.timed)$("vWave").textContent=(G.ph.waves===1?"Chefe":"Onda "+G.wave+"/"+G.ph.waves)+" · "+fmtTime(G.speedT);
    runeTimerTick();
    $("wProg").firstElementChild.style.width=(G.inWave?Math.round((1-(G.queue.length+G.enemies.length)/Math.max(1,G.waveN+G.enemies.length*0))*100):0)+"%";
    const bw=$("bWave");bw.disabled=G.inWave;bw.classList.toggle("call",!G.inWave);
    const savedSec=Math.ceil(Math.max(0,G.nextT)),prepBonus=Math.round(savedSec*PREP_GOLD_PER_SEC);
    const isTutM=!!(G.ph&&G.ph.mode==="tutorial");
    if(!G.inWave&&!G.over&&!isTutM&&savedSec>0&&savedSec<=3&&G.lastTick!==savedSec){G.lastTick=savedSec;sfx("prep_tick")}
    {const t=isTutM?"▶":(savedSec+"s");if(typeof hudWaveBtn==="function")hudWaveBtn($("vWaveBtn"),G.inWave,t);else $("vWaveBtn").textContent=G.inWave?"⚔":t}
    $("vWaveSub").textContent=G.inWave?"Combate":isTutM?"Iniciar":("+"+prepBonus+" ess.");
    const pb=$("prepBar");
    if(pb){
      const showPrep=!G.inWave&&!G.over;
      pb.classList.toggle("on",showPrep);
      if(showPrep){
        $("prepTime").textContent=isTutM?"—":(savedSec+"s");
        $("prepStart").textContent=isTutM?"Iniciar onda ▸":("Iniciar onda ▸"+(prepBonus>0?" (+"+prepBonus+" ess.)":""));
      }
    }
    const sp=$("bSpell");archHudSync(sp);sp.disabled=!!G.noArch;sp.classList.toggle("ready",!G.noArch&&G.mana>=100);sp.setAttribute("aria-pressed",!G.noArch&&G.aim);
    sp.querySelector("em").style.background=G.noArch?"none":`conic-gradient(${archHudCol()} ${G.mana*3.6}deg,transparent 0)`;sp.querySelector("em").style.webkitMask=sp.querySelector("em").style.mask="radial-gradient(circle,transparent 62%,#000 64%)";
    placeTip();
  }catch(err){warnOnce("tick:"+(err&&err.message||err),"Erro em tick: "+err)}
}
/* Timer de combate em dígitos rúnicos (traços retos, como entalhes). Mostra G.battleT, o mesmo
   tempo da 3ª estrela "Vencer antes de N minutos": só corre durante as ondas, para na preparação. */
const RUNE_DIG={
  "0":"M2 1L8 1L9 4L9 12L8 15L2 15L1 12L1 4ZM3 12L7 4",
  "1":"M5 1L5 15M2 4L5 1M3 15L7 15",
  "2":"M1 4L4 1L8 1L9 4L1 15L9 15",
  "3":"M1 1L9 1L4 7L8 9L9 12L7 15L1 15",
  "4":"M7 15L7 1L1 10L9 10",
  "5":"M9 1L2 1L1 7L7 7L9 10L8 14L1 15",
  "6":"M8 1L3 4L1 9L2 14L5 15L8 14L9 10L6 8L1 9",
  "7":"M1 1L9 1L4 15M3 8L8 8",
  "8":"M5 8L1 4L5 1L9 4L5 8L1 12L5 15L9 12Z",
  "9":"M2 15L7 12L9 7L8 2L5 1L2 2L1 6L4 8L9 7"
};
let runeLast="";
function runeSvg(txt){
  let x=0,p="";
  for(const ch of txt){
    if(ch===":"){p+=`<path d="M${x+2} 4L${x+3} 5L${x+2} 6L${x+1} 5ZM${x+2} 10L${x+3} 11L${x+2} 12L${x+1} 11Z"/>`;x+=4.5;continue}
    const d=RUNE_DIG[ch];if(d)p+=`<path transform="translate(${x} 0)" d="${d}"/>`;x+=11.5;
  }
  return `<svg viewBox="-1 -1 ${x+1} 18" width="${(x+1)*1.05}" height="18.9" aria-hidden="true">${p}</svg>`;
}
function runeTimerTick(){
  const el=$("vTime");if(!el)return;
  if(!G||G.ph.timed||(G.ph.mode==="tutorial")){if(runeLast!==""){runeLast="";el.innerHTML="";el.className="runeTime"}return}
  const t=Math.floor(G.battleT||0),txt=Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
  const lim=G.ph.star3&&G.ph.star3.k==="time"?G.ph.star3.lim:0;
  const cls="runeTime on"+(G.inWave?"":" paused")+(lim?(t>lim?" over":t>lim-45?" warn":" goal"):"");
  const key=txt+"|"+cls;if(key===runeLast)return;runeLast=key;
  el.className=cls;
  el.innerHTML=runeSvg(txt)+(lim?`<small>/${Math.floor(lim/60)}:${String(lim%60).padStart(2,"0")}</small>`:"");
  el.title=(lim?"3ª estrela: vencer antes de "+Math.floor(lim/60)+" min. ":"")+"Conta só durante as ondas.";
}
const TIPS=["Toque em <b>INVOCAR</b>: um herói sorteado do seu deck entra na formação.","Arraste um herói sobre outro do <b>mesmo nível</b> para fundir. Sobre um de nível diferente, eles trocam de lugar.","Vanguarda (machado, espada) segura a frente; arqueiros e magos atacam de trás. Toque em <b>▶</b> para chamar a onda."];
function ui(){
  try{
    if(!G)return;
    $("vWave").textContent=G.ph.endless?"Onda "+G.wave:"Onda "+G.wave+"/"+G.ph.waves;
    $("hName").textContent=G.ph.n+(G.aff.length?" · "+G.aff.join(", "):"");
    const h=$("hint");if(h)h.style.display="none";
    tick();
  }catch(err){warnOnce("ui:"+(err&&err.message||err),"Erro em ui: "+err)}
}
let openLinTip=null;
function showLinTip(tg){
  try{
    const tip=$("linTip");if(!tip||!G)return;
    if(!tg||openLinTip===tg){openLinTip=null;tip.classList.remove("on");return}
    openLinTip=tg;
    const m=safeEntry(LINEAGE_META,tg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff",th:[2,3,4],v:[0,0,0]}),n=(G.lin&&G.lin[tg])||0,tr=linTier(tg);
    const rows=m.th.map((need,i)=>{
      const act=tr>=need;
      const pct=tg==="CELESTIAL"?(m.v[i]*100)+"% HP/s":Math.round(m.v[i]*100)+"%";
      const txt=tg==="ARCANO"?("+"+pct+" dano mágico"+(i===2?" · ataques encadeiam +1 alvo":""))
        :tg==="GUERREIRO"?("+"+pct+" HP"+(i===2?" · 15% chance de bloquear golpe":""))
        :tg==="FERA"?("+"+pct+" vel. ataque"+(i===2?" · golpes aplicam sangramento":""))
        :tg==="CELESTIAL"?("Cura aliados "+pct+(i===2?" · 1 reviver por onda":""))
        :tg==="SOMBRIO"?("Morte explode "+pct+" HP máx."+(i===2?" · executa <12% HP":""))
        :("Status duram +"+pct+(i===2?" · reações +50% dano":""));
      return `<div class="ltR${act?" act":""}"><b>(${need})</b> ${txt}</div>`;
    }).join("");
    tip.innerHTML=`<div class="ltH"><span style="color:${m.c}">${m.ico} ${m.n.toUpperCase()}</span><span>${n}/4</span></div>${rows}`;
    tip.classList.add("on");
  }catch(err){warnOnce("showLinTip:"+(err&&err.message||err),"Erro em showLinTip: "+err)}
}
function renderLinBar(){
  try{
    const bar=$("linBar");if(!bar||!G)return;
    const list=LINEAGE_ORD.filter(tg=>(G.lin&&G.lin[tg]>0)).sort((a,b)=>(G.linTier[b]-G.linTier[a])||(G.lin[b]-G.lin[a]));
    bar.textContent="";
    for(const tg of list){
      const m=safeEntry(LINEAGE_META,tg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff"}),n=G.lin[tg],tr=G.linTier[tg]||0,nxt=n<2?2:n<3?3:4;
      const b=document.createElement("button");
      b.className="linPill"+(tr>=2?" on":"")+(tr>=4?" t4":"")+(G.linFlash&&G.linFlash[tg]>0?" glow":"");
      if(tr>=2){b.style.borderColor=m.c;b.style.color=m.c}
      b.textContent=m.ico+" "+tg+" "+n+"/"+nxt;
      b.onclick=e=>{e.stopPropagation();showLinTip(tg)};
      bar.appendChild(b);
    }
    if(G.linFlash)for(const k in G.linFlash)G.linFlash[k]=0;
  }catch(err){warnOnce("renderLinBar:"+(err&&err.message||err),"Erro em renderLinBar: "+err)}
}
function placeTip(){try{placeTip0()}catch(err){warnOnce("placeTip:"+(err&&err.message||err),"Erro em placeTip: "+err);const t=$("tipc");if(t)t.classList.remove("on")}}
function placeTip0(){
  const t=$("tipc");if(!t)return;
  if(!G||!sel||!G.units.includes(sel)||(drag&&drag.moved)||G.over){t.classList.remove("on");return}
  const c=C[sel.cls];
  if(!c){warnOnce("C:"+sel.cls,"Herói ausente em C: "+sel.cls);t.classList.remove("on");return}
  const[x,y]=cellC(sel.col,sel.r),w=210,hh=t.offsetHeight||130;
  let left=Math.max(6,Math.min(W-w-6,x-w/2)),top=y-fh*0.95-hh;if(top<4)top=y+fh*0.55;
  t.style.left=left+"px";t.style.top=Math.max(4,Math.min(H-hh-4,top))+"px";
  const tk=sel.cls+(sel.rar||"C")+(sel.minion?"M":"")+sel.col+sel.r+Math.round(sel.hp);
  if(t.dataset.u!==tk){t.dataset.u=tk;const s=st(sel),r=sel.rar||"C",ab=sel.minion?null:ABIL[sel.cls];
    $("tIco").replaceChildren(icon(c,40,false,r));
    if(sel.minion){
      if(MIMG[sel.mKind]){const mEl=document.createElement("img");mEl.src=MIMG[sel.mKind].src;mEl.alt=sel.mKind;mEl.style.width="40px";mEl.style.height="40px";mEl.style.objectFit="contain";$("tIco").replaceChildren(mEl)}
      t.classList.remove("sup","divine");$("tName").classList.remove("supName");
      $("tName").textContent=sel.mKind==="lobo"?"Lobo Espiritual":sel.mKind==="esqueleto"?"Esqueleto Sombrio":sel.mKind==="broto"?"Broto Guardião":sel.mKind==="golem"?"Golem de Gelo":sel.mKind==="salamandra"?"Salamandra de Lava":sel.mKind==="querubim"?"Querubim":"Torreta Elétrica";
      $("tName").style.color="#9fd3ff";
      $("tSub").textContent="Lacaio temporário · dura até o fim da onda";
      $("tStat").textContent="Vida "+Math.ceil(sel.hp)+"/"+Math.ceil(sel.mhp)+" · Dano "+s.dmg.toFixed(0)+" · "+s.rate.toFixed(2)+"/s. Não pode ser fundido, movido nem vendido; cede a casa se invocar sem espaço.";
      $("bSell").hidden=true;
    }else{
      const tr=safeEntry(TROLE,heroTRole(sel.cls),"TROLE",{n:"?",c:"#fff"});
      const ri=safeEntry(RAR,r,"RAR",{n:"?",c:"#fff"});
      const si=safeEntry(SCH,c.s,"SCH",{n:"?",c:"#fff"});
      const tgs=heroTags(sel.cls).map(k=>safeEntry(LINEAGE_META,k,"LINEAGE_META",{ico:"?",n:"?"}).ico+k).join(" ");
      const isSup=c.tier>=2&&r==="S",isDiv=c.tier===5||r==="D";
      t.classList.toggle("sup",isSup);
      t.classList.toggle("divine",isDiv);
      $("tName").classList.toggle("supName",isSup||isDiv);
      $("tName").textContent=unitName(c,r);$("tName").style.color=(isSup||isDiv)?"":((c.tier>=2&&r==="L")?"#ffb83d":"");
      $("tSub").textContent="Nível "+c.tier+" · "+(isDiv?"✦ DIVINO":isSup?"✦ SUPREMO":ri.n)+" · "+tr.n+" · "+si.n+(tgs?" · "+tgs:"");
      $("tStat").textContent="Vida "+Math.ceil(sel.hp)+"/"+Math.ceil(sel.mhp)+" · Dano "+s.dmg.toFixed(0)+" · "+s.rate.toFixed(2)+"/s."+(ab?" "+ab.trigs.map(k=>safeEntry(TRIG,k,"TRIG",{ico:"?"}).ico).join("")+" "+ab.desc:" "+unitFx(sel).map(f=>safeEntry(FX,f[0],"FX",{n:"?"}).n+" "+f[1]).join(", ")+".")+(!sel.minion&&heroFroleDesc(sel.cls)?" ◆ "+heroFroleDesc(sel.cls):"")+(sel.sprout?" (broto: a fusão dele conta normalmente)":"");
      $("bSell").hidden=!!G.noSummon;$("bSell").textContent="Vender +"+refund(sel);
    }
  }
  t.classList.add("on");
}
$("bSell").onclick=()=>{if(!G||!sel||!G.units.includes(sel)||G.noSummon||sel.minion)return;act({t:"sell",c:sel.col,r:sel.r})};
$("bSummon").onclick=()=>act({t:"sum"});
// Botão do Arquiteto: os de alvo (aim) esperam o toque no campo (ui/input.js); os globais disparam na hora.
$("bSpell").onclick=()=>{if(!G||G.over)return;const A=ARCH[archK()]||ARCH.F;
  if(G.noArch){sfx("no");toast("Arquiteto bloqueado","Regra especial deste desafio.");return}
  if(G.mana<100){sfx("no");toast(A.sk+" carregando","Abates enchem o anel.");return}
  if(!A.aim){act({t:"arch",x:0,y:0});tick();return}
  G.aim=!G.aim;if(G.aim&&!(G.ph&&G.ph.mode==="tutorial"))toast("Toque no campo",A.sk+": escolha onde usar.");tick()}; // no tutorial o balão já explica
// Ícone, nome e cor do botão conforme o Arquiteto da partida (ícone img/ui/ico_arch_<k>.png; sem ele, o emoji)
function archHudCol(){const A=ARCH[archK()];return A?A.col:"#ff8a3c"}
function archHudSync(sp){
  const k=archK()||"F";if(sp.dataset.arch===k)return;sp.dataset.arch=k;const A=ARCH[k];
  const b=sp.querySelector("b");if(b){b.textContent="";
    if(k==="F"&&typeof hudIco==="function"&&HUDA&&HUDA.ok)b.appendChild(hudIco("meteor"));
    else{const im=document.createElement("img");im.className="hIco";im.alt="";im.draggable=false;im.src="img/ui/ico_arch_"+k+".png";im.onerror=()=>{b.textContent=A.emo};b.appendChild(im)}}
  for(const n of[...sp.childNodes])if(n.nodeType===3)n.remove();
  sp.appendChild(document.createTextNode(A.sk));sp.setAttribute("aria-label",A.n+": "+A.sk+". "+A.d)}
