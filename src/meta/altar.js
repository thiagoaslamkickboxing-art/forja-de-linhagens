// ===== Altar de baús (GDD 7.1) =====
function altarList(){if(!Array.isArray(P.altar))P.altar=[];return P.altar}
function altarSt(c,now){return !c.end?"lock":c.end>now?"open":"ready"}
// Avança o altar: a vaga de espera entra quando há espaço; se nada está abrindo, o mais antigo trancado começa
// (a partir do fim do anterior, então a fila anda mesmo com o jogo fechado)
function altarTick(now){
  now=now||Date.now();const A=altarList();
  for(let g=0;g<12;g++){
    if(P.altarWait&&A.length<ALTAR_SLOTS){A.push({t:P.altarWait,at:now,end:0});P.altarWait=null}
    // relógio voltou no tempo: nenhum baú espera mais que o próprio tempo de abertura
    for(const c of A)if(c.end&&c.end>now+CHEST_TIME[c.t]*60000){c.end=now+CHEST_TIME[c.t]*60000;P.altarLast=c.end}
    if(A.some(c=>c.end&&c.end>now))break;
    const nx=A.find(c=>!c.end);if(!nx)break;
    nx.end=Math.max(Math.min(nx.at||now,now),Math.min(P.altarLast||0,now))+CHEST_TIME[nx.t]*60000;P.altarLast=nx.end;
  }
}
function altarSpeedup(min){altarTick();const op=altarList().find(c=>c.end&&c.end>Date.now());if(op){op.end=Math.max(Date.now(),op.end-min*60000);P.altarLast=op.end;altarTick()}}
// Entrega um baú: Madeira (e o que não tem tempo) fica pronto para abrir; o resto vai para o altar
function grantChest(t){
  if(!CHESTS[t])return{where:"none"};
  if(!CHEST_TIME[t]){P.chests[t]=(P.chests[t]||0)+1;return{where:"stock"}}
  altarTick();const A=altarList();
  if(A.length<ALTAR_SLOTS){A.push({t,at:Date.now(),end:0});altarTick();return{where:"altar"}}
  if((t==="o"||t==="l")&&!P.altarWait){P.altarWait=t;return{where:"wait"}}
  const c=chestConvert(t);P.coins+=c;return{where:"coins",coins:c};
}
function chestToast(t,r){
  const n=CHESTS[t]?CHESTS[t].n:"Baú";
  if(!r)return"";
  if(r.where==="stock")return"+1 "+n+"! Pronto para abrir.";
  if(r.where==="altar")return"+1 "+n+"! Foi para o altar.";
  if(r.where==="wait")return"+1 "+n+"! Altar cheio: ficou na vaga de espera.";
  if(r.where==="coins")return"Altar cheio: "+n+" virou +"+r.coins+" moedas.";
  return"";
}
function bagNext(){
  let b=P.bag;
  if(!b||!Array.isArray(b.seq)||!b.seq.length||b.i>=b.seq.length){
    const seq=[];for(const k in CHEST_BAG)for(let n=0;n<CHEST_BAG[k];n++)seq.push(k);
    for(let i=seq.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[seq[i],seq[j]]=[seq[j],seq[i]]}
    b=P.bag={seq,i:0};
  }
  return b.seq[b.i++];
}
function bagUntil(t){const b=P.bag;if(!b||!Array.isArray(b.seq))return null;for(let k=b.i;k<b.seq.length;k++)if(b.seq[k]===t)return k-b.i+1;return null}
function fmtLeft(ms){
  const sec=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s2=sec%60;
  return h?h+"h "+String(m).padStart(2,"0")+"m":m+":"+String(s2).padStart(2,"0");
}
const fmtDurMin=min=>min>=60?(min/60%1?(min/60).toFixed(1).replace(".",","):min/60)+" h":min+" min";
const skipCost=c=>Math.max(1,Math.ceil((c.end-Date.now())/60000*GEM_PER_MIN));
function altarOpen(i){
  altarTick();const A=altarList(),c=A[i];if(!c||altarSt(c,Date.now())!=="ready")return;
  A.splice(i,1);altarTick();P.chests[c.t]=(P.chests[c.t]||0)+1;openChest(c.t);
}
function altarSkip(i){
  altarTick();const A=altarList(),c=A[i];if(!c||altarSt(c,Date.now())!=="open")return;
  const cost=skipCost(c);
  if(P.gems<cost){sfx("no");hToast("Faltam gemas: abrir agora custa "+cost+".");return}
  P.gems-=cost;c.end=Date.now();P.altarLast=c.end;track("chestSkips");altarOpen(i);
}
function altarTap(i){
  const A=altarList(),c=A[i];
  if(!c){setTab("B");return}
  const st=altarSt(c,Date.now());
  if(st==="ready")altarOpen(i);else setTab("B");
}
let altarSig="";
function renderAltar(){
  altarTick();const now=Date.now(),A=altarList(),box=$("altar");if(!box)return;
  const sig=A.map(c=>c.t+altarSt(c,now)).join(",")+"|"+(P.altarWait||"");
  if(sig!==altarSig){
    altarSig=sig;box.textContent="";
    for(let i=0;i<ALTAR_SLOTS;i++){
      const c=A[i],el=document.createElement("button");el.type="button";
      if(!c){el.className="aSlot empty";el.textContent="vazio";el.onclick=()=>setTab("B")}
      else{const st=altarSt(c,now);el.className="aSlot "+st;el.append(drawChest(c.t,26));const tx=document.createElement("span");tx.className="aTx";tx.dataset.i=i;el.appendChild(tx);el.onclick=()=>altarTap(i);el.setAttribute("aria-label",CHESTS[c.t].n)}
      if(i===ALTAR_SLOTS-1&&P.altarWait){const w=document.createElement("span");w.className="aw";w.textContent="+1";w.title=CHESTS[P.altarWait].n+" na vaga de espera";el.appendChild(w)}
      box.appendChild(el);
    }
    if($("home").dataset.tab==="B")renderChestPanel();
  }
  box.querySelectorAll(".aTx").forEach(tx=>{const c=A[+tx.dataset.i];if(!c)return;const st=altarSt(c,now);tx.textContent=st==="ready"?"ABRIR":st==="open"?fmtLeft(c.end-now):fmtDurMin(CHEST_TIME[c.t])});
  document.querySelectorAll(".aCd").forEach(el=>{const c=A[+el.dataset.i];if(c&&c.end>now)el.textContent=fmtLeft(c.end-now)+" · abrir agora: "+skipCost(c)+" gemas"});
}
function renderChestPanel(){
  const box=$("chests");box.textContent="";box.className="altarPanel";
  const now=Date.now(),A=altarList();
  const hd=document.createElement("div");hd.className="aHead";
  const nO=bagUntil("o");
  // retrofit 30/11/2026: texto curto aqui; tempos e regras completas ficam no bloco "Chances e tempos" (recolhível)
  hd.textContent="Vitórias dão baús. Eles abrem no altar, um por vez, mesmo com o jogo fechado."+(nO?" Próximo Baú de Ouro em "+nO+(nO===1?" vitória.":" vitórias."):"");
  box.appendChild(hd);
  const secT=(a,b2)=>{const d=document.createElement("div");d.className="secT";const x=document.createElement("span");x.textContent=a;const y=document.createElement("span");y.textContent=b2||"";d.append(x,y);box.appendChild(d)};
  const row=(t,title,meta,btns)=>{const r=document.createElement("div");r.className="ch";const tx=document.createElement("div");tx.className="tx";const nm=document.createElement("div");nm.className="nm";nm.textContent=title;if(t==="l")nm.style.color="#ffb83d";const mt=document.createElement("div");mt.className="mt";if(meta instanceof Node)mt.appendChild(meta);else mt.textContent=meta;tx.append(nm,mt);const bt=document.createElement("div");bt.className="bt";for(const b2 of btns)bt.appendChild(b2);r.append(drawChest(t,56),tx,bt);box.appendChild(r)};
  const mkBtn=(txt,go,fn,dis)=>{const b2=document.createElement("button");b2.className="btn"+(go?" go":"");b2.append(...[].concat(txt));b2.disabled=!!dis;b2.onclick=fn;return b2};
  secT("Altar",A.length+"/"+ALTAR_SLOTS);
  if(!A.length&&!P.altarWait){const e=document.createElement("div");e.className="aHead";e.textContent="Altar vazio. Vença fases para ganhar baús.";box.appendChild(e)}
  A.forEach((c,i)=>{
    const st=altarSt(c,now),ch=CHESTS[c.t];
    if(st==="ready")row(c.t,ch.n,"Pronto!",[mkBtn("Abrir",true,()=>altarOpen(i))]);
    else if(st==="open"){const sp=document.createElement("span");sp.className="aCd";sp.dataset.i=i;sp.textContent=fmtLeft(c.end-now);const cost=skipCost(c);row(c.t,ch.n,sp,[mkBtn([curIco("g"),String(cost)],true,()=>altarSkip(i),P.gems<cost)])}
    else row(c.t,ch.n,"Na fila · "+fmtDurMin(CHEST_TIME[c.t])+" para abrir",[]);
  });
  if(P.altarWait)row(P.altarWait,CHESTS[P.altarWait].n,"Vaga de espera: entra no altar quando abrir espaço.",[]);
  const stock=CHEST_ORD.filter(t=>(P.chests[t]||0)>0);
  if(stock.length){secT("Prontos para abrir","abrem na hora");for(const t of stock)row(t,CHESTS[t].n+" ×"+P.chests[t],"Abre na hora.",[mkBtn("Abrir",true,()=>openChest(t))])}
  const infoMark=box.children.length; // o que vier daqui em diante vai para o bloco recolhível
  const rule=document.createElement("div");rule.className="aHead";
  rule.textContent="Madeira abre na hora; Prata ("+fmtDurMin(CHEST_TIME.p)+"), Ouro ("+fmtDurMin(CHEST_TIME.o)+") e Lendário ("+fmtDurMin(CHEST_TIME.l)+") esperam no altar de "+ALTAR_SLOTS+" espaços. Cada vitória tira "+WIN_SPEEDUP_MIN+" min do baú que está abrindo.";
  box.appendChild(rule);
  for(const t of CHEST_ORD){
    const ch=CHESTS[t],tw=ch.w.C+ch.w.R+ch.w.E+ch.w.L,pc=k=>{const v=ch.w[k]/tw*100;return(v%1?v.toFixed(1).replace(".",","):v)+"%"};
    const probs=t==="l"?"Épico "+pc("E")+", lendário "+pc("L"):"Comum "+pc("C")+", raro "+pc("R")+", épico "+pc("E")+", lendário "+pc("L");
    const pLeft=Math.max(1,pityCap()-P.pity);
    row(t,ch.n,ch.slots+" sorteios e "+ch.coins[0]+" a "+ch.coins[1]+" moedas. "+probs+(ch.min?". Garante pelo menos 1 "+RAR[ch.min].n.toLowerCase():"")+(t==="o"?". Lendário garantido em "+pLeft+(pLeft===1?" baú":" baús")+" ("+P.pity+"/"+pityCap()+")":"")+". "+(CHEST_TIME[t]?"Abre em "+fmtDurMin(CHEST_TIME[t])+".":"Abre na hora."),[]);
  }
  const det=document.createElement("details");det.className="chInfo";det.open=!!window.__chInfoOpen; // o painel é redesenhado pelo timer: mantém aberto
  det.addEventListener("toggle",()=>{window.__chInfoOpen=det.open});
  const sm=document.createElement("summary");sm.textContent="ⓘ Chances e tempos de cada baú";det.appendChild(sm);
  while(box.children.length>infoMark)det.appendChild(box.children[infoMark]);
  box.appendChild(det);
}
function renderChests(){altarSig="";renderAltar();renderChestPanel()}
// Tela de fim de partida: mostra o baú ganho
function renderOverChest(res,campaign){
  const box=$("oChest");box.textContent="";
  const main=(res||[])[0];
  if(!main||!CHESTS[main.t]){box.hidden=true;return}
  box.hidden=false;
  for(const r of res){
    const ch=CHESTS[r.t],wrap=document.createElement("div");wrap.style.cssText="display:flex;flex-direction:column;align-items:center;gap:4px";
    const nm=document.createElement("div");nm.className="ocNm";nm.textContent=ch.n;
    const mt=document.createElement("div");mt.className="ocMt";mt.textContent=ch.slots+" sorteios"+(ch.min?" · mín. "+RAR[ch.min].n.toLowerCase():"");
    const st=document.createElement("div");st.className="ocSt";
    const btns=document.createElement("div");btns.className="ocBtns";
    if(r.where==="stock"){
      st.textContent="Abre na hora!";
      const b=document.createElement("button");b.className="btn go";b.textContent="Abrir baú";
      b.onclick=()=>{if((P.chests[r.t]||0)<1)return;openChest(r.t);b.disabled=true;b.textContent="Aberto";st.textContent="Baú aberto."};
      btns.appendChild(b);
    }else if(r.where==="altar"){
      const A=altarList(),c=A.find(x=>x.t===r.t&&x.at>=Date.now()-60000)||A[A.length-1],stt=c?altarSt(c,Date.now()):"lock";
      st.textContent=stt==="open"?"Foi para o altar · abre em "+fmtLeft(c.end-Date.now()):"Foi para o altar · "+fmtDurMin(CHEST_TIME[r.t])+" quando chegar a vez";
    }else if(r.where==="wait"){
      st.textContent="Altar cheio: ficou na vaga de espera.";
    }else if(r.where==="coins"){
      st.textContent="Altar cheio: virou +"+r.coins+" moedas.";
      // Trocar: o baú novo entra no lugar de um que ainda não começou a abrir; o trocado vira moedas
      altarList().forEach((c,i)=>{
        if(c.end)return;
        const b=document.createElement("button");b.className="btn";b.textContent="Trocar pelo "+CHESTS[c.t].n;
        b.onclick=()=>{const A=altarList();if(A[i]!==c||c.end)return;P.coins+=chestConvert(c.t)-r.coins;A[i]={t:r.t,at:Date.now(),end:0};r.where="altar";altarTick();persist(true);renderOverChest(res,campaign);renderHome()};
        btns.appendChild(b);
      });
    }
    wrap.append(drawChest(r.t,72),nm,mt,st,btns);box.appendChild(wrap);
  }
  if(campaign){const nO=bagUntil("o");if(nO){const cy=document.createElement("div");cy.className="ocCyc";cy.textContent="Próximo Baú de Ouro em "+nO+(nO===1?" vitória":" vitórias");box.appendChild(cy)}}
}
// sch: só no Baú da Escola ("e"): todas as cartas saem dessa escola (precisa estar liberada)
function openChest(t,sch){
  const ch=CHESTS[t];if(!ch||!(P.chests[t]>0))return;
  if(t==="e"&&!(sch&&isSchoolUnlocked(sch)))return;
  P.chests[t]--;
  const coins=ch.coins[0]+Math.floor(Math.random()*(ch.coins[1]-ch.coins[0]+1)),got={},rs=[];
  const roll=()=>{let tot=0;for(const k in ch.w)tot+=ch.w[k];let r=Math.random()*tot;for(const k in ch.w){r-=ch.w[k];if(r<0)return k}return"C"};
  for(let i=0;i<ch.slots;i++)rs.push(roll());
  if(ch.min&&!rs.some(r=>"CREL".indexOf(r)>="CREL".indexOf(ch.min)))rs[0]=ch.min;
  if(t==="o"){const pCap=pityCap();P.pity++;if(rs.includes("L"))P.pity=0;else if(P.pity>=pCap){rs[1]="L";P.pity=0}}
  track("chests");
  const allowNewLeg=t!=="m"; // Prata, Ouro e Lendário podem dar Lendário novo (Madeira não tem Lendário)
  const basePool=t==="e"?unlockedBases().filter(id=>C[id].s===sch):unlockedBases();
  for(const r of rs){
    let r2=r,pool=basePool.filter(id=>C[id].rar===r2);
    if(r2==="L"&&!allowNewLeg){const ownedL=pool.filter(id=>P.heroes[id]);if(ownedL.length)pool=ownedL;else{r2="E";pool=basePool.filter(id=>C[id].rar==="E")}}
    if(!pool.length){
      for(const fb of["E","R","C","L"]){const fp=basePool.filter(id=>C[id].rar===fb);if(fp.length){r2=fb;pool=fp;break}}
    }
    let nonMax=pool.filter(id=>!(P.heroes[id]&&P.heroes[id].lv>=10));
    if(nonMax.length)pool=nonMax;
    else if(r2==="C"||r2==="R"){
      let nr=r2==="C"?"R":"E",np=basePool.filter(id=>C[id].rar===nr&&!(P.heroes[id]&&P.heroes[id].lv>=10));
      if(!np.length&&nr==="R"){nr="E";np=basePool.filter(id=>C[id].rar==="E"&&!(P.heroes[id]&&P.heroes[id].lv>=10))}
      if(np.length){r2=nr;pool=np}
    }
    // peso anti-duplicata (GDD 7): herói que o jogador ainda não tem pesa CHEST_NEW_W, os outros 1
    let id=pool[pool.length-1];{const ws=pool.map(x=>P.heroes[x]?1:CHEST_NEW_W),tw=ws.reduce((a,b)=>a+b,0);let q=Math.random()*tw;for(let i=0;i<pool.length;i++){q-=ws[i];if(q<0){id=pool[i];break}}}
    if(!id||!isSchoolUnlocked(C[id].s))continue;
    got[id]=(got[id]||0)+(r2==="C"?3+Math.floor(Math.random()*3):r2==="R"?2+Math.floor(Math.random()*3):r2==="E"?2+Math.floor(Math.random()*2):1);
  }
  const rows=[];
  for(const id in got){let n=got[id],isNew=false;if(!P.heroes[id]){P.heroes[id]={lv:1,cards:0};updateBestRar(id,C[id].rar);isNew=true;n--;if(P.deck.length<6)P.deck.push(id)}P.heroes[id].cards+=n;rows.push({id,n,isNew})}
  rows.sort((a,b)=>"CREL".indexOf(C[b.id].rar)-"CREL".indexOf(C[a.id].rar));
  P.coins+=coins;persist(true);
  showLoot(t,t==="e"?{...ch,n:ch.n+" · "+SCH[sch].n}:ch,rows,coins); // ui/chest-reveal.js: abertura em etapas (ou a lista simples com "Efeitos: Baixo")
}
$("lootOk").onclick=()=>{lootClear();$("loot").classList.remove("on")};
