let pendingSwap=null,showFuses=false,hFiltersInit=false;
const hFilters={q:"",sch:"",rar:"",role:"",lin:"",sort:"lv"};
const normTxt=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const heroPower=id=>{const c=C[id],R=safeEntry(ROLE,c&&c.role,"ROLE",ROLE.V);return heroPw(id)*c.dmg*R.dmg*c.rate};
function heroHasAoE(id){
  const c=C[id],ab=ABIL[id];
  if(!c)return false;
  if(c.fxm&&c.fxm.chain)return true;
  if(ab&&(ab.rad||ab.targets||ab.trap||ab.echoEvery))return true;
  return id==="tempestade"||id==="druida"||id==="lanceira"||id==="piro"||id==="crio";
}
function normRoleFilter(id){const r=heroTRole(id);return r==="SUPP"?"SUP":r}
function initHeroControls(){
  if(hFiltersInit)return;
  hFiltersInit=true;
  const fSch=$("fSch"),fRar=$("fRar"),fRole=$("fRole"),fLin=$("fLin"),fSort=$("fSort"),hSearch=$("hSearch");
  const addOpt=(sel,v,t)=>{const o=document.createElement("option");o.value=v;o.textContent=t;sel.appendChild(o)};
  addOpt(fSch,"","Escola: Todas");
  for(const k in SCH)addOpt(fSch,k,SCH[k].n);
  addOpt(fRar,"","Raridade: Todas");
  for(const k of["C","R","E","L"])addOpt(fRar,k,RAR[k].n);
  addOpt(fRole,"","Papel: Todos");
  for(const[k,n]of[["V","Vanguarda"],["A","Atirador"],["M","Mago"],["SUP","Suporte"],["ARM","Armadilheiro"],["INV","Invocador"],["CAT","Catalisador"]])addOpt(fRole,k,n);
  addOpt(fLin,"","Linhagem: Todas");
  for(const k of LINEAGE_ORD)addOpt(fLin,k,LINEAGE_META[k].ico+" "+LINEAGE_META[k].n);
  fSch.onchange=()=>{hFilters.sch=fSch.value;renderHeroes()};
  fRar.onchange=()=>{hFilters.rar=fRar.value;renderHeroes()};
  fRole.onchange=()=>{hFilters.role=fRole.value;renderHeroes()};
  fLin.onchange=()=>{hFilters.lin=fLin.value;renderHeroes()};
  fSort.onchange=()=>{hFilters.sort=fSort.value;renderHeroes()};
  hSearch.oninput=()=>{hFilters.q=hSearch.value;renderHeroes()};
  $("hFilterReset").onclick=()=>{
    hFilters.q="";hFilters.sch="";hFilters.rar="";hFilters.role="";hFilters.lin="";hFilters.sort="lv";
    hSearch.value="";fSch.value="";fRar.value="";fRole.value="";fLin.value="";fSort.value="lv";
    renderHeroes();
  };
  const dkName=$("dkName");
  dkName.oninput=()=>{
    const d=P.decks[P.activeDeck];if(!d)return;
    d.name=dkName.value.slice(0,20)||("Deck "+(P.activeDeck+1));
    const tab=$("dkTabs").children[P.activeDeck];
    if(tab&&tab.firstElementChild)tab.firstElementChild.textContent=d.name;
    persist();
  };
  dkName.onblur=()=>{
    const d=P.decks[P.activeDeck];if(!d)return;
    d.name=dkName.value.trim().slice(0,20)||("Deck "+(P.activeDeck+1));
    dkName.value=d.name;persist();renderHeroes();
  };
  dkName.onkeydown=e=>{if(e.key==="Enter")dkName.blur()};
  $("bClearDeck").onclick=()=>{
    pendingSwap=null;
    P.decks[P.activeDeck].cards.length=0;
    syncActiveDeck();persist();sfx("no");hToast("Deck limpo");renderHeroes();
  };
  $("dkSwapCancel").onclick=()=>{pendingSwap=null;renderHeroes()};
  $("bAutoDeck").onclick=()=>{
    if(typeof openAutoDeckSheet==="function"){openAutoDeckSheet();return}
    const ab=$("autoBar");ab.hidden=!ab.hidden;
  };
  document.querySelectorAll("#autoBar button[data-auto]").forEach(b=>{
    b.onclick=()=>{
      $("autoBar").hidden=true;
      buildAutoDeck(b.dataset.auto);
    };
  });
  if(typeof initAutoDeckUI==="function")initAutoDeckUI();
}
function buildAutoDeck(mode){
  try{
    if(typeof autoDeckBuild==="function"){
      const goal=mode==="grim"?"grim":mode==="lin"?"lin":"fase";
      const res=autoDeckBuild({goal});
      if(res&&!res.err&&res.cards&&res.cards.length){
        pendingSwap=null;
        P.decks[P.activeDeck].cards=[...res.cards];
        syncActiveDeck();persist();sfx("discover");
        const lb=mode==="grim"?"Caçar versões do Grimório":mode==="lin"?"Sinergia de linhagem":"Mais forte";
        hToast("Deck automático: "+lb);
        renderHeroes();
        return;
      }
    }
  }catch(err){
    if(typeof warnOnce==="function")warnOnce("autodeck","[forja] erro no montador, usando fallback: "+(err&&err.message||err));
  }
  buildAutoDeckOld(mode);
}
function buildAutoDeckOld(mode){
  const owned=BASES.filter(id=>P.heroes[id]);
  if(!owned.length){sfx("no");hToast("Nenhum herói disponível");return}
  let pick=[],label="";
  if(mode==="strong"){
    const byPow=[...owned].sort((a,b)=>heroPower(b)-heroPower(a));
    // no máximo 1 catalisador: o poder bruto (heroPower) superestima quem existe para ser fundido
    const add=id=>{if(id&&!pick.includes(id)&&pick.length<6&&!(normRoleFilter(id)==="CAT"&&pick.some(x=>normRoleFilter(x)==="CAT")))pick.push(id)};
    add(byPow.find(id=>normRoleFilter(id)==="V"));
    add(byPow.find(id=>C[id].role!=="V"));
    add(byPow.find(id=>heroHasAoE(id)));
    add(byPow.find(id=>normRoleFilter(id)==="SUP"));
    for(const id of byPow)add(id);
    label="Mais forte";
  }else if(mode==="grim"){
    const missingMap=new Map();
    for(const idA of owned)for(const idB of owned){
      const key=[C[idA].s,C[idB].s].sort().join(""),pair=RES[2][key];
      const fam=typeof fusionFamily==="function"?fusionFamily({cls:idA},{cls:idB}):"di";
      const fid=pair?(typeof pair==="string"?pair:(pair[fam]||pair.di||pair.fr)):null;
      if(!fid)continue;
      const probs=fusionProbs(C[idA].rar,C[idB].rar),f=P.foundR[fid]||{};
      const miss=[];
      for(let i=0;i<5;i++)if(probs[i]>0&&!f[RAR_ORD[i]])miss.push(fid+":"+RAR_ORD[i]+":"+(probs[i]+(!P.found[fid]?40:0)));
      if(miss.length)missingMap.set(idA+"|"+idB,miss);
    }
    const covered=new Set();
    const scoreWith=cand=>{
      let sc=0;
      const tmp=[...pick,cand];
      const seen=new Set();
      for(const a of tmp){
        for(const b of[cand]){
          const m1=missingMap.get(a+"|"+b)||[];
          for(const item of m1){
            const[fid,r,w]=item.split(":"),k=fid+":"+r;
            if(!covered.has(k)&&!seen.has(k)){seen.add(k);sc+=Number(w)}
          }
        }
      }
      return sc*100+heroPower(cand)*0.01;
    };
    while(pick.length<Math.min(6,owned.length)){
      let best=null,bv=-1;
      for(const id of owned){
        if(pick.includes(id))continue;
        const v=scoreWith(id);
        if(v>bv){bv=v;best=id}
      }
      if(!best)break;
      pick.push(best);
      for(const a of pick){
        for(const item of(missingMap.get(a+"|"+best)||[])){
          const[fid,r]=item.split(":");covered.add(fid+":"+r);
        }
      }
    }
    label="Caçar versões do Grimório ("+covered.size+" alvos)";
  }else{
    // Sinergia de linhagem
    const evalDeck=arr=>{
      const cnt={};
      for(const id of arr)for(const tg of heroTags(id))cnt[tg]=(cnt[tg]||0)+1;
      let sc=0;
      for(const tg of LINEAGE_ORD){
        const n=cnt[tg]||0;
        if(n>=4)sc+=420;else if(n>=3)sc+=220;else if(n>=2)sc+=95;
      }
      for(const id of arr)sc+=heroPower(id)*0.05;
      return sc;
    };
    let bestArr=null,bestSc=-1,bestTag="";
    const byPow=[...owned].sort((a,b)=>heroPower(b)-heroPower(a));
    for(const tg of LINEAGE_ORD){
      const arr=[];
      for(const id of byPow)if(heroTags(id).includes(tg)&&arr.length<4)arr.push(id);
      while(arr.length<Math.min(6,owned.length)){
        let nxt=null,nv=-1;
        for(const id of byPow){
          if(arr.includes(id))continue;
          const v=evalDeck([...arr,id]);
          if(v>nv){nv=v;nxt=id}
        }
        if(!nxt)break;
        arr.push(nxt);
      }
      const sc=evalDeck(arr);
      if(sc>bestSc){bestSc=sc;bestArr=arr;bestTag=LINEAGE_META[tg].n}
    }
    pick=bestArr||byPow.slice(0,6);
    label="Sinergia de linhagem ("+bestTag+")";
  }
  pendingSwap=null;
  P.decks[P.activeDeck].cards=[...pick];
  syncActiveDeck();persist();sfx("discover");
  hToast("Deck automático: "+label);
  renderHeroes();
}
function renderDeckAnalysis(){
  const box=$("deckAnalysis");if(!box)return;
  box.textContent="";
  const dk=P.deck;
  // 1) Escolas + Fusões Nv 2
  const schCnt={};
  for(const id of dk){const s=C[id].s;schCnt[s]=(schCnt[s]||0)+1}
  const schKeys=Object.keys(schCnt);
  const fuseIds=[];
  const fuseSeen=new Set();
  for(let i=0;i<dk.length;i++)for(let j=i+1;j<dk.length;j++){
    const a=dk[i],b=dk[j],k=[C[a].s,C[b].s].sort().join(""),pair=RES[2][k];
    if(!pair)continue;
    for(const [u1,u2] of [[a,b],[b,a]]){
      const fam=typeof fusionFamily==="function"?fusionFamily({cls:u1},{cls:u2}):"di";
      const fid=typeof pair==="string"?pair:(pair[fam]||pair.di||pair.fr);
      if(fid&&!fuseSeen.has(fid)){fuseSeen.add(fid);fuseIds.push(fid)}
    }
  }
  const rSch=document.createElement("div");rSch.className="daRow";
  const lSch=document.createElement("span");lSch.className="daLbl";lSch.textContent="Escolas";rSch.appendChild(lSch);
  if(schKeys.length){
    for(const s of schKeys){
      const sp=document.createElement("span");sp.className="daChip";sp.style.borderColor=SCH[s].c;sp.style.color=SCH[s].c;
      sp.textContent=SCH[s].n+" ×"+schCnt[s];rSch.appendChild(sp);
    }
  }else{
    const sp=document.createElement("span");sp.className="daChip dim";sp.textContent="Nenhuma";rSch.appendChild(sp);
  }
  const fBtn=document.createElement("button");fBtn.className="daChip daBtn";
  fBtn.textContent="Fusões possíveis: "+fuseIds.length+"/"+(Object.keys(RES[2]).length*2)+" "+(showFuses?"▾":"▸");
  fBtn.onclick=()=>{showFuses=!showFuses;renderDeckAnalysis()};
  rSch.appendChild(fBtn);
  box.appendChild(rSch);

  const fList=document.createElement("div");fList.className="daFuses";fList.hidden=!showFuses;
  if(showFuses){
    if(!fuseIds.length){
      const emp=document.createElement("span");emp.className="daChip dim";emp.textContent="Adicione cartas ao deck para ver as fusões de nível 2.";fList.appendChild(emp);
    }else{
      for(const fid of fuseIds){
        const fc=C[fid],it=document.createElement("div");it.className="daFItem";it.style.borderLeftColor=SCH[fc.s].c;
        const cntV=P.foundR[fid]?RAR_ORD.filter(r=>P.foundR[fid][r]).length:0;
        const tx=document.createElement("div");tx.style.minWidth="0";
        const fn=document.createElement("div");fn.className="fn";fn.textContent=fc.n;
        const fm=document.createElement("div");fm.className="fm";fm.textContent=SCH[fc.s].n+" · "+cntV+"/5 ver.";
        tx.append(fn,fm);
        it.append(icon(fc,24,!P.found[fid]),tx);
        fList.appendChild(it);
      }
    }
  }
  box.appendChild(fList);

  // 2) Linhagens
  const linCnt={};
  for(const id of dk)for(const tg of heroTags(id))linCnt[tg]=(linCnt[tg]||0)+1;
  const rLin=document.createElement("div");rLin.className="daRow";
  const lLin=document.createElement("span");lLin.className="daLbl";lLin.textContent="Linhagens";rLin.appendChild(lLin);
  const activeLins=LINEAGE_ORD.filter(tg=>linCnt[tg]>0).sort((a,b)=>(linCnt[b]||0)-(linCnt[a]||0));
  if(activeLins.length){
    for(const tg of activeLins){
      const n=linCnt[tg],m=LINEAGE_META[tg],tier=n>=4?4:n>=3?3:n>=2?2:0;
      const sp=document.createElement("span");sp.className="daChip"+(tier?" act":" dim");
      if(tier){sp.style.borderColor=m.c;sp.style.color=m.c}
      sp.textContent=m.ico+" "+m.n+" "+n+(tier?" ("+tier+"/4)":"/2");
      sp.title=m.d;
      rLin.appendChild(sp);
    }
  }else{
    const sp=document.createElement("span");sp.className="daChip dim";sp.textContent="—";rLin.appendChild(sp);
  }
  box.appendChild(rLin);

  // 3) Chance de Lendário (FUSION_SAME / FUSION_SUM via fusionProbs)
  const rLeg=document.createElement("div");rLeg.className="daRow";
  const lLeg=document.createElement("span");lLeg.className="daLbl";lLeg.textContent="Lendário";rLeg.appendChild(lLeg);
  let bestLeg=-1,bestSup=0,bestPair="";
  for(let i=0;i<dk.length;i++)for(let j=i;j<dk.length;j++){
    const ra=C[dk[i]].rar,rb=C[dk[j]].rar,pr=fusionProbs(ra,rb),lp=pr[3]+pr[4];
    if(lp>bestLeg){bestLeg=lp;bestSup=pr[4];bestPair=ra+"+"+rb}
  }
  const spLeg=document.createElement("span");spLeg.className="daChip";
  if(bestLeg>=0){
    spLeg.style.borderColor="#ffb83d";spLeg.style.color="#ffe27a";
    spLeg.textContent="Máx. "+bestLeg+"%"+(bestSup>0?" (incl. "+bestSup+"% Supremo)":"")+" · par "+bestPair;
  }else{
    spLeg.className="daChip dim";spLeg.textContent="—";
  }
  rLeg.appendChild(spLeg);
  box.appendChild(rLeg);

  // 4) Avisos
  const warns=[];
  if(!dk.length)warns.push("Deck vazio");
  else{
    if(dk.length<6)warns.push("Incompleto ("+dk.length+"/6)");
    if(schKeys.length===1)warns.push("Só uma escola");
    if(!dk.some(id=>normRoleFilter(id)==="SUP"))warns.push("Sem suporte");
    if(!dk.some(id=>normRoleFilter(id)==="V"))warns.push("Sem vanguarda");
    if(!dk.some(id=>heroHasAoE(id)))warns.push("Sem dano em área");
    if(dk.every(id=>C[id].role==="V"&&!(typeof WINGED!=="undefined"&&WINGED[id])))warns.push("Sem antiaéreo");
  }
  const rW=document.createElement("div");rW.className="daRow";
  const lW=document.createElement("span");lW.className="daLbl";lW.textContent="Avisos";rW.appendChild(lW);
  if(warns.length){
    for(const w of warns){const sp=document.createElement("span");sp.className="daChip warn";sp.textContent="⚠ "+w;rW.appendChild(sp)}
  }else{
    const sp=document.createElement("span");sp.className="daChip ok";sp.textContent="✓ Deck equilibrado";rW.appendChild(sp);
  }
  box.appendChild(rW);
}
function renderHeroes(){
  initHeroControls();
  syncActiveDeck();
  const curD=P.decks[P.activeDeck];
  $("deckN").textContent=P.deck.length+"/6";
  {const wb=$("wsBanner"),wsS=weekSchool();if(wb){wb.hidden=!wsS;if(wsS){const n=weekSchoolDeckCount(P.deck);wb.style.setProperty("--wsc",SCH[wsS].c);
    wb.textContent="";const b=document.createElement("b");b.textContent="★ Escola da Semana: "+SCH[wsS].n;
    const sp=document.createElement("span");sp.textContent=weekSchoolBonusText()+" Seu deck tem "+n+" "+(n===1?"herói":"heróis")+" dela"+(n>=WEEK_SCH.minDeck?" (vale para a Missão da Escola).":"; a Missão da Escola pede "+WEEK_SCH.minDeck+".");
    wb.append(b,sp)}}}
  // Abas dos 3 decks salvos
  const tabs=$("dkTabs");tabs.textContent="";
  for(let i=0;i<3;i++){
    const d=P.decks[i],b=document.createElement("button");b.className="dkTab";
    b.setAttribute("aria-selected",i===P.activeDeck);
    const sp=document.createElement("span");sp.textContent=d.name;
    const sm=document.createElement("small");sm.textContent=d.cards.length+"/6";
    b.append(sp,sm);
    b.onclick=()=>{if(P.activeDeck===i)return;pendingSwap=null;setActiveDeck(i);archView=null;persist();sfx("summon");renderHeroes()};
    tabs.appendChild(b);
  }
  const dkName=$("dkName");
  if(document.activeElement!==dkName)dkName.value=curD.name;
  // Aviso de troca quando deck está cheio
  const sw=$("dkSwap");
  if(pendingSwap&&C[pendingSwap]){
    sw.hidden=false;
    $("dkSwapTxt").textContent="Toque em uma carta do deck para trocar por "+C[pendingSwap].n;
  }else{pendingSwap=null;sw.hidden=true}
  // 6 espaços do deck (tocar remove ou troca; arrastar reordena)
  const dk=$("deck");dk.textContent="";
  for(let i=0;i<6;i++){
    const id=P.deck[i],b=document.createElement("button");
    b.className="slot"+(id?" full":"")+(id&&pendingSwap?" swapPick":"");
    b.dataset.idx=String(i);
    if(id){
      const c=C[id],h=P.heroes[id];
      b.style.borderColor=RAR[c.rar].c;
      b.appendChild(icon(c,60));
      const dot=document.createElement("span");dot.className="sSch";dot.style.background=SCH[c.s].c;b.appendChild(dot);
      if(h){const lv=document.createElement("span");lv.className="sLv";lv.textContent="Nv "+heroShowLv(id);b.appendChild(lv)}
      b.setAttribute("aria-label",c.n+" (toque para remover ou arraste para reordenar)");
      b.onpointerdown=e=>{
        if(e.button>0)return;
        const sx=e.clientX,sy=e.clientY;let moved=false,overIdx=i;
        try{b.setPointerCapture(e.pointerId)}catch(err){}
        const slots=()=>[...dk.querySelectorAll(".slot")];
        const move=ev=>{
          if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){moved=true;b.classList.add("dragging")}
          if(!moved)return;
          overIdx=i;
          for(const sl of slots()){
            const r=sl.getBoundingClientRect();
            const hit=ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom;
            const si=Number(sl.dataset.idx);
            sl.classList.toggle("dropOver",hit&&si!==i&&si<P.deck.length);
            if(hit&&si<P.deck.length)overIdx=si;
          }
        };
        const end=()=>{
          b.removeEventListener("pointermove",move);
          b.removeEventListener("pointerup",end);
          b.removeEventListener("pointercancel",end);
          b.classList.remove("dragging");
          for(const sl of slots())sl.classList.remove("dropOver");
          if(moved){
            if(overIdx!==i&&overIdx>=0&&overIdx<P.deck.length){
              const[mv]=P.deck.splice(i,1);
              P.deck.splice(overIdx,0,mv);
              syncActiveDeck();persist();sfx("summon");renderHeroes();
            }
          }else{
            if(pendingSwap){
              P.deck[i]=pendingSwap;
              pendingSwap=null;
              syncActiveDeck();persist();sfx("summon");renderHeroes();
            }else{
              P.deck.splice(i,1);
              syncActiveDeck();persist();sfx("no");renderHeroes();
            }
          }
        };
        b.addEventListener("pointermove",move);
        b.addEventListener("pointerup",end);
        b.addEventListener("pointercancel",end);
      };
    }else{
      b.textContent="+";b.setAttribute("aria-label","Espaço vazio");b.disabled=true;
    }
    dk.appendChild(b);
  }
  renderDeckAnalysis();
  archDeckSeal();if(hView==="A")renderArchPane(); // src/ui/architects.js
  // Coleção com busca, filtros e ordenação
  const ownTotal=BASES.filter(id=>P.heroes[id]).length;
  const qNorm=normTxt(hFilters.q.trim());
  const hasFilter=!!(qNorm||hFilters.sch||hFilters.rar||hFilters.role||hFilters.lin||hFilters.sort!=="lv");
  $("hFilterReset").hidden=!hasFilter;
  let list=BASES.filter(id=>{
    const c=C[id],h=P.heroes[id];
    if(hFilters.sch&&c.s!==hFilters.sch)return false;
    if(hFilters.rar&&c.rar!==hFilters.rar)return false;
    if(hFilters.role&&normRoleFilter(id)!==hFilters.role)return false;
    if(hFilters.lin&&!heroTags(id).includes(hFilters.lin))return false;
    if(qNorm&&!normTxt(h?c.n:"").includes(qNorm))return false;
    return true;
  });
  const rIdx=id=>RAR_ORD.indexOf(C[id].rar);
  const unlSet=unlockedSchools();
  list.sort((a,b)=>{
    const oa=P.heroes[a]?2:(unlSet.has(C[a].s)?1:0),ob=P.heroes[b]?2:(unlSet.has(C[b].s)?1:0);
    if(ob!==oa)return ob-oa;
    if(oa===0&&ob===0){
      const ra2=schoolRealm(C[a].s),rb2=schoolRealm(C[b].s);
      if(ra2!==rb2)return ra2-rb2;
    }
    if(hFilters.sort==="lv"){
      const la=P.heroes[a]?heroShowLv(a):0,lb=P.heroes[b]?heroShowLv(b):0;
      return (lb-la)||(((P.heroes[b]||{}).cards||0)-((P.heroes[a]||{}).cards||0))||(rIdx(b)-rIdx(a));
    }
    if(hFilters.sort==="rar")return (rIdx(b)-rIdx(a))||(((P.heroes[b]||{}).lv||0)-((P.heroes[a]||{}).lv||0));
    if(hFilters.sort==="sch")return C[a].s.localeCompare(C[b].s)||(rIdx(b)-rIdx(a));
    if(hFilters.sort==="pow")return heroPower(b)-heroPower(a);
    return 0;
  });
  $("collN").textContent=(list.length!==BASES.length?list.length+" filtrados · ":"")+ownTotal+"/"+BASES.length;
  const co=$("coll");co.textContent="";
  for(const id of list){
    const c=C[id],h=P.heroes[id],r=RAR[c.rar],si=SCH[c.s],tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});
    const inDk=P.deck.includes(id),schOpen=unlSet.has(c.s),lockedSch=!h&&!schOpen;
    const b=document.createElement("button");
    const rKey=lockedSch?"C":c.rar;
    b.className="hc card-heroi"+(h?"":lockedSch?" lock schLock":" lock")+(inDk?" inDk":"");
    b.dataset.rar=rKey;
    b.dataset.sch=c.s;
    if(!lockedSch&&typeof uiArtHas==="function"&&uiArtHas("frm_card_"+rKey)){
      b.classList.add("has-frm");
      b.style.setProperty("--card-frm",'url("../'+UIART["frm_card_"+rKey].src+'")');
    }
    if(!lockedSch&&(c.rar==="L"||c.rar==="S"||c.rar==="D")){const sh=document.createElement("span");sh.className="hc-sheen";sh.setAttribute("aria-hidden","true");b.appendChild(sh)}
    const art=document.createElement("div");art.className="hc-art";
    art.appendChild(icon(c,60,!h));
    const gem=document.createElement("span");gem.className="hc-gem";
    if(!lockedSch&&typeof uiArtHas==="function"&&uiArtHas("ico_rar_"+rKey))gem.appendChild(uiIcoEl("ico_rar_"+rKey,"hcRarIco"));
    gem.append(h?("Nv "+heroShowLv(id)):(lockedSch?"🔒":r.n[0]));
    art.appendChild(gem);
    const nm=document.createElement("div");nm.className="nm";nm.textContent=h?c.n:"???";
    const rr2=document.createElement("div");rr2.className="rr";rr2.style.color=lockedSch?"var(--dim)":r.c;rr2.textContent=r.n+(h?" · Nv "+heroShowLv(id):"");
    const meta=document.createElement("div");meta.className="metaRow";
    const mSch=document.createElement("span");mSch.className="mBadge";mSch.style.borderColor=si.c;mSch.style.color=si.c;
    if(typeof uiIcoEl==="function")mSch.appendChild(uiIcoEl("ico_sch_"+c.s,"mSchIco"));
    mSch.append(si.n);
    const mRol=document.createElement("span");mRol.className="mBadge";mRol.style.borderColor=tr.c;mRol.style.color=tr.c;mRol.textContent=tr.n;
    meta.append(mSch,mRol);
    const lRow=document.createElement("div");lRow.className="linRow";
    for(const ltg of heroTags(id)){
      const lm=LINEAGE_META[ltg];if(!lm)continue;
      const sp=document.createElement("span");sp.className="linIco";sp.textContent=lm.ico;sp.style.color=lm.c;sp.style.borderColor=lm.c+"88";sp.title=lm.n;
      lRow.appendChild(sp);
    }
    b.append(art,nm,rr2,meta,lRow);
    if(h){
      const need=cardsNeed(id),price=upGold(h.lv),canUp=!!(need&&h.cards>=need&&P.coins>=price);
      const pb=document.createElement("div");pb.className="pb"+(need&&h.cards>=need?" ok":"");
      const bar=document.createElement("i");bar.style.width=(need?Math.min(100,h.cards/need*100):100)+"%";pb.appendChild(bar);
      const ct=document.createElement("div");ct.className="ct";ct.textContent=need?h.cards+"/"+need+" cartas":"Nível máximo";
      b.append(pb,ct);
      if(inDk){const d=document.createElement("div");d.className="dk";d.textContent="DECK";b.appendChild(d)}
      const info=document.createElement("span");info.className="hInfo"+(canUp?" up":"");info.textContent=canUp?"⬆":"i";
      info.title=canUp?"Pronto para evoluir!":"Detalhes e evolução";
      info.onclick=e=>{e.stopPropagation();openHero(id)};
      b.appendChild(info);
      if(typeof decorateCardAutoPick==="function")decorateCardAutoPick(b,id);
    }else if(lockedSch){
      const ct=document.createElement("div");ct.className="ct";ct.textContent="🔒 Libera no Reino "+schoolRealm(c.s);b.appendChild(ct);
    }else{
      const ct=document.createElement("div");ct.className="ct";ct.textContent="Em baús";b.appendChild(ct);
    }
    b.onclick=()=>{
      if(!h){openHero(id);return}
      if(inDk){openHero(id);return}
      if(P.deck.length<6){
        P.deck.push(id);pendingSwap=null;
        syncActiveDeck();persist();sfx("summon");renderHeroes();
      }else{
        pendingSwap=id;sfx("summon");renderHeroes();
        $("dkSwap").scrollIntoView({behavior:"smooth",block:"nearest"});
      }
    };
    co.appendChild(b);
  }
}
function openHero(id){
  try{
    const c=C[id];if(!c){warnOnce("openHero:"+id,"Herói ausente em C: "+id);return}
    const h=P.heroes[id],r=safeEntry(RAR,c.rar,"RAR",{n:"?",c:"#fff"}),ab=ABIL[id],si=safeEntry(SCH,c.s,"SCH",{n:"?",c:"#fff"});
    const lockedSch=!h&&!isSchoolUnlocked(c.s),reqR=schoolRealm(c.s);
    $("heroName").textContent=h?c.n:lockedSch?"🔒 Herói bloqueado":"Herói não encontrado";
    $("heroIco").replaceChildren(icon(c,96,!h));
    const tg=$("heroTags");tg.textContent="";const add=(t,col)=>{const s=document.createElement("span");s.className="chip";s.textContent=t;if(col)s.style.borderColor=col;tg.appendChild(s)};
    add(r.n,r.c);add(si.n,si.c);
    const tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});add(tr.n,tr.c);
    for(const ltg of heroTags(id)){const m=safeEntry(LINEAGE_META,ltg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff"});add(m.ico+" "+m.n,m.c)}
    if(h)add("Nível "+heroShowLv(id),"#e4b548");
    if(lockedSch)add("🔒 Libera no Reino "+reqR,"#e4b548");
    $("heroDesc").textContent=h?(ab?(c.desc+" "+ab.trigs.map(k=>{const ti=safeEntry(TRIG,k,"TRIG",{ico:"?",n:"?"});return ti.ico+" "+ti.n}).join(" + ")+": "+ab.desc):c.desc):lockedSch?("Libera no Reino "+reqR+" ("+(REALMS[reqR-1]?REALMS[reqR-1].n:"Reino "+reqR)+"). Vença o chefe do Reino "+(reqR-1)+" para liberar a escola "+si.n+"."):"Sai em baús. Quanto mais raro, melhor o baú precisa ser.";
    const fx=$("heroFx");fx.textContent="";
    if(h){for(const[t,p]of c.fx){const s=document.createElement("span");s.className="chip";s.textContent=safeEntry(FX,t,"FX",{n:"?"}).n+" "+p;fx.appendChild(s)}
      for(const t of["Dano "+(c.dmg*heroPw(id)).toFixed(1),c.rate.toFixed(2)+" atq/s","Alcance "+c.range.toFixed(1)]){const s=document.createElement("span");s.className="chip";s.textContent=t;fx.appendChild(s)}}
    const up=$("heroUp"),dk=$("heroDeck");up.hidden=dk.hidden=!h;
    if(h){
      const need=cardsNeed(id),price=upGold(h.lv),inDeck=P.deck.includes(id);
      const off=RAR_LV_OFF[c.rar]||0,offTx=off?" "+RAR[c.rar].n+" já começa no nível "+(1+off)+".":"";
      const gainTx=h.lv<LV_SOFT?"Cada nível soma +12% de dano e de vida":"Acima do nível "+(LV_SOFT+off)+", cada nível soma +"+Math.round(LV_TAIL.gain*100-100)+"% de dano e de vida";
      $("heroProg").textContent=(need?"Cartas: "+h.cards+"/"+need+". "+gainTx+", sem limite de nível; as fusões herdam a média dos dois pais.":"Nível máximo alcançado.")+offTx;
      up.textContent=need?"Evoluir · "+price+" moedas":"Nível máximo";up.disabled=!need||h.cards<need||P.coins<price;
      up.onclick=()=>{if(up.disabled)return;h.cards-=need;P.coins-=price;h.lv++;track("upgrades");persist();renderHome();openHero(id);lvUpFx()};
      dk.textContent=inDeck?"Tirar do deck":P.deck.length>=6?"Deck cheio (6)":"Pôr no deck";dk.disabled=(!inDeck&&P.deck.length>=6);
      dk.onclick=()=>{if(dk.disabled)return;if(inDeck)P.decks[P.activeDeck].cards=P.deck.filter(x=>x!==id);else P.decks[P.activeDeck].cards.push(id);syncActiveDeck();persist();sfx("summon");renderHome();openHero(id)};
    }else $("heroProg").textContent="";
    $("hero").classList.add("on");
  }catch(err){warnOnce("openHero:"+(err&&err.message||err),"Erro em openHero: "+err)}
}
$("heroClose").onclick=()=>$("hero").classList.remove("on");
$("hero").onclick=e=>{if(e.target===$("hero"))$("hero").classList.remove("on")};
function curIco(cur){
  if(cur==="g"){const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","gico");s.setAttribute("aria-hidden","true");s.innerHTML='<polygon points="12,2 21,9 12,22 3,9" fill="#9b4dff" stroke="#2d0c57" stroke-width="1.8" stroke-linejoin="round"/><polygon points="12,2 16,9 12,22 8,9" fill="#c78bff" opacity=".7"/><polygon points="12,2 8,9 3,9" fill="#e9c8ff" opacity=".8"/><polygon points="12,2 21,9 16,9" fill="#6d22c9" opacity=".75"/>';return s}
  const i=document.createElement("i");i.className="cico";return i;
}
