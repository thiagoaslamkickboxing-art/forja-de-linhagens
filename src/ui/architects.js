/* ================= Aba Arquitetos (dentro de Heróis) + selo do Arquiteto no deck =================
   docs/ARTE_ARQUITETOS.md §6. Dados em src/data/architects.js; posse/XP/evolução em src/meta/progress.js
   (ensureArch, archAddXp, archLevelUp, deckArch). Arte com reserva: retrato img/arch_<k>.png → emoji;
   peças img/ui/arc_*.png e ico_arch_*.png → só cor/borda/emoji. */
var hView="H",archView=null; // var: renderHeroes (arquivo anterior) lê sem risco de TDZ
function archImg(src,cls,emo){
  const im=document.createElement("img");im.className=cls;im.alt="";im.draggable=false;im.src=src;
  im.onerror=()=>{const s=document.createElement("span");s.className=cls+" archEmo";s.textContent=emo||"?";im.replaceWith(s)};
  return im;
}
const archPortrait=(k,cls)=>archImg("img/arch_"+k+".png",cls||"archPor",ARCH[k].emo);
function archEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function setHView(v){
  hView=v==="A"?"A":"H";
  const t=$("tabH");if(t)t.classList.toggle("archView",hView==="A");
  // As abas dos 3 decks sobem para cima do cartão (equipar vale para o deck ativo) e voltam ao lugar em "Heróis"
  const dt=$("dkTabs"),pane=$("archPane"),bar=document.querySelector("#tabH .dkBar");
  if(dt&&pane&&bar){if(hView==="A")pane.before(dt);else bar.before(dt)}
  for(const b of document.querySelectorAll("#hSeg [data-hv]"))b.setAttribute("aria-pressed",b.dataset.hv===hView);
  if(hView==="A")renderArchPane();
}
{const s=$("hSeg");if(s)s.onclick=e=>{const b=e.target.closest("[data-hv]");if(!b)return;sfx("click");setHView(b.dataset.hv)}}

// Selo à esquerda das 6 vagas: mostra o Arquiteto do deck ativo; tocar abre a aba Arquitetos.
function archDeckSeal(){
  try{
    const b=$("dkArch");if(!b)return;const k=deckArch(),A=ARCH[k],o=P.arch.own[k]||{lv:1};
    b.textContent="";b.style.setProperty("--ac",A.col);
    b.style.backgroundImage='url("img/ui/arc_selo.png")';
    b.append(archPortrait(k,"dkArchPor"),archEl("span","dkArchLv","Nv "+o.lv),archEl("span","dkArchT","Arquiteto"));
    b.setAttribute("aria-label",A.n+", nível "+o.lv+" (toque para trocar o Arquiteto)");
    b.onclick=()=>{sfx("click");archView=k;setHView("A");$("tabH").scrollIntoView({behavior:"smooth",block:"start"})};
  }catch(e){warnOnce("archDeckSeal","Selo do Arquiteto: "+e)}
}

function renderArchPane(){
  const pane=$("archPane");if(!pane)return;
  try{
    ensureArch();
    if(!ARCH[archView])archView=deckArch();
    const k=archView,A=ARCH[k],own=archOwned(k)&&P.arch.own[k],o=own||{lv:1,xp:0},eq=deckArch()===k;
    pane.textContent="";
    // ---- cartão grande
    const card=archEl("div","archCard"+(own?"":" locked"));card.style.setProperty("--ac",A.col);
    card.style.borderImageSource='url("img/ui/arc_mesa.png")';
    const left=archEl("div","archLeft");
    const ped=archEl("div","archPed");ped.style.backgroundImage='url("img/ui/arc_pedestal.png")';
    left.append(archPortrait(k,"archPor"),ped);
    const right=archEl("div","archRight");
    right.appendChild(archEl("div","archName",A.n));
    const sch=archEl("div","archSch");
    if(typeof uiIcoEl==="function")sch.appendChild(uiIcoEl("ico_sch_"+k,"archSchIco"));
    sch.append((SCH[k]?SCH[k].n:k)+" · "+(own?"Nível "+o.lv+"/"+ARCH_LV.max:"Bloqueado"));
    right.appendChild(sch);
    if(own){
      const need=archNeed(o.lv),bar=archEl("div","archXp"),fill=archEl("i");
      fill.style.width=(need?Math.min(100,o.xp/need*100):100)+"%";bar.appendChild(fill);
      right.append(bar,archEl("div","archXpT",need?o.xp+"/"+need+" XP":"Nível máximo"));
    }else right.appendChild(archEl("div","archXpT","🔒 Libera no Reino "+schoolRealm(k)+" ("+(REALMS[schoolRealm(k)-1]?REALMS[schoolRealm(k)-1].n:"")+")"));
    const top=archEl("div","archTop");top.append(left,right);card.appendChild(top);
    // ativa e passiva
    const boxes=archEl("div","archBoxes");
    const act=archEl("div","archBox");const ah=archEl("div","archBoxH");
    ah.append(archImg("img/ui/ico_arch_"+k+".png","archBoxIco",A.emo),archEl("b",null,"Ativa · "+A.sk));
    act.append(ah,archEl("div","archBoxD",A.d+(A.aim?" Toque no campo para mirar.":"")));
    const pas=archEl("div","archBox");const ph=archEl("div","archBoxH");
    ph.append(archEl("span","archBoxIco archEmo","◈"),archEl("b",null,"Passiva"));
    pas.append(ph,archEl("div","archBoxD",A.p));
    boxes.append(act,pas);card.appendChild(boxes);
    // trilha de marcos 4/7/10
    const tr=archEl("div","archMarks");
    ARCH_LV.marks.forEach((m,i)=>{
      const on=own&&o.lv>=m,n=archEl("div","archMark"+(on?" on":""));
      const nd=archEl("div","archNode");nd.style.backgroundImage='url("img/ui/'+(on?"arc_marco_on":"arc_marco")+'.png")';nd.textContent=m;
      n.append(nd,archEl("div","archMarkT",A.m[i]||""));
      n.setAttribute("aria-label","Nível "+m+": "+(A.m[i]||"")+(on?" (liberado)":""));
      tr.appendChild(n);
    });
    card.appendChild(tr);
    // botões
    const bt=archEl("div","archBtns");
    if(own){
      const need=archNeed(o.lv),price=archCost(o.lv),up=archEl("button","btn botao go archUp");up.type="button";
      if(!need){up.textContent="Nível máximo";up.disabled=true}
      else{
        const lackXp=Math.max(0,need-o.xp),lackC=Math.max(0,price-P.coins);
        up.textContent="Evoluir · "+price+" moedas"+(lackXp?" (faltam "+lackXp+" XP)":lackC?" (faltam "+lackC+" moedas)":"");
        up.disabled=lackXp>0||lackC>0;
        up.onclick=()=>{if(up.disabled)return;if(archLevelUp(k)){if(typeof lvUpFx==="function")lvUpFx();renderHome();renderArchPane()}};
      }
      const eb=archEl("button","btn botao secundario archEq",eq?"Equipado no deck ✓":"Equipar no deck “"+P.decks[P.activeDeck].name+"”");eb.type="button";eb.disabled=eq;
      eb.onclick=()=>{if(eq)return;P.decks[P.activeDeck].arch=k;P.arch.sel=k;persist();sfx("summon");archDeckSeal();renderArchPane()};
      bt.append(up,eb);
    }
    card.appendChild(bt);
    pane.appendChild(card);
    // ---- grade dos 8
    const grid=archEl("div","archGrid");
    for(const g of ARCH_ORD){
      const G2=ARCH[g],ow=archOwned(g)&&P.arch.own[g],b=archEl("button","archTh"+(g===k?" sel":"")+(ow?"":" locked")+(deckArch()===g?" eq":""));b.type="button";
      b.style.setProperty("--ac",G2.col);
      b.appendChild(archPortrait(g,"archThPor"));
      b.appendChild(archEl("span","archThLv",ow?"Nv "+ow.lv:"🔒"));
      if(deckArch()===g){const s=archEl("span","archThEq");s.style.backgroundImage='url("img/ui/arc_selo.png")';s.title="Equipado no deck atual";b.appendChild(s)}
      if(ow&&ow.lv<ARCH_LV.max&&ow.xp>=archNeed(ow.lv))b.appendChild(archEl("span","archThUp","⬆"));
      b.setAttribute("aria-label",G2.n+(ow?", nível "+ow.lv:", bloqueado: libera no Reino "+schoolRealm(g)));
      b.onclick=()=>{archView=g;sfx("click");renderArchPane()};
      grid.appendChild(b);
    }
    pane.appendChild(grid);
    pane.appendChild(archEl("div","archFoot","O Arquiteto não entra em campo e não ocupa vaga: a habilidade carrega com os abates. Ganha XP nas partidas em que está equipado."));
  }catch(e){warnOnce("renderArchPane","Aba Arquitetos: "+e);pane.textContent="Não foi possível abrir os Arquitetos."}
}
