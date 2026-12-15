/* ================= Cidadela da Partilha: cena 2,5D, arrasto, giroscópio e painel ================= */
let _cidCam=0.5,_cidVel=0,_cidTarget=null,_cidDrag=null,_cidRaf=0,_cidGx=0,_cidGy=0;
let _cidBuilt=false,_cidPanelId=null,_cidShrineSch=null,_cidHintHidden=false;

function _cidReduced(){
  try{return !!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return false}
}
function _cidLowFx(){
  return !!(document.body&&document.body.classList.contains("fx-low"));
}

// Velocidades de paralaxe das 7 camadas (relativas ao arrasto de -0.5..+0.5)
const CID_SPEEDS=[
  {sel:".cid-sky",     sp:0.15, g:4},
  {sel:".cid-isles",   sp:0.30, g:7},
  {sel:".cid-mtns",    sp:0.50, g:11},
  {sel:".cid-back",    sp:0.75, g:15},
  {sel:".cid-mid",     sp:1.00, g:20},
  {sel:".cid-front-b", sp:1.15, g:25},
  {sel:".cid-fg",      sp:1.35, g:32}
];

// Cada planalto tem CID_PLATE_W telas de largura; com a Fase 2 são CID_PLATES planaltos lado a lado (src/data/citadel.js).
// O arrasto vai de uma ponta à outra da faixa inteira.
const CID_PLATE_W=1.2;
const CID_PLAT_W=CID_PLATE_W*(typeof CID_PLATES!=="undefined"?CID_PLATES:1);
function cidMaxPan(){
  const root=$("citadel");
  const vw=(root&&root.clientWidth)||window.innerWidth||360;
  return vw*(CID_PLAT_W-1)/2;
}
// Câmera (0..1) que põe o ponto x% do planalto p (-1, 0, 1) no meio da tela
function cidCamForGx(gx,p){
  const n=CID_PLAT_W/CID_PLATE_W,i=(n>1?(p||0)+1:0);
  const f=(i+gx/100)/n;
  return Math.max(0,Math.min(1,0.5+(f-0.5)*CID_PLAT_W/(CID_PLAT_W-1)));
}
// Camadas largas o bastante para o arrasto mais longo da Fase 2 (na Fase 1 valem as larguras do CSS)
function cidFitLayers(root){
  if(CID_PLAT_W<=CID_PLATE_W)return;
  const pan=(CID_PLAT_W-1)/2;
  for(const l of CID_SPEEDS){
    if(l.sel===".cid-mid"||l.sel===".cid-isles")continue; // ilhas: posições em % da faixa, não podem espalhar
    const el=root.querySelector(l.sel);if(!el)continue;
    const half=0.5+pan*l.sp+0.12;
    el.style.width=(half*200)+"%";el.style.left=(50-half*100)+"%";
  }
  const mid=root.querySelector(".cid-mid");
  if(mid){mid.style.width=(CID_PLAT_W*100)+"%";mid.style.left=(-(CID_PLAT_W-1)/2*100)+"%"}
}

function cidApplyTransform(){
  const root=$("citadel");if(!root)return;
  const maxPan=cidMaxPan();
  const norm=(0.5-_cidCam)*2; // +1 (esquerda) .. 0 (centro) .. -1 (direita)
  const useG=(!_cidReduced()&&!_cidLowFx());
  const gx=useG?_cidGx:0,gy=useG?_cidGy:0;
  for(const l of CID_SPEEDS){
    const el=root.querySelector(l.sel);
    if(!el)continue;
    const tx=norm*maxPan*l.sp+gx*l.g;
    const ty=gy*(l.g*0.35);
    el.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
  }
}

function _cidLoop(){
  _cidRaf=0;
  let moved=false;
  if(_cidTarget!=null&&!_cidDrag){
    const diff=_cidTarget-_cidCam;
    if(Math.abs(diff)<0.002){_cidCam=_cidTarget;_cidTarget=null}
    else{_cidCam+=diff*0.16;moved=true}
  }else if(!_cidDrag&&Math.abs(_cidVel)>0.00025){
    _cidCam+=_cidVel;
    _cidVel*=0.90;
    if(_cidCam<0){_cidCam=0;_cidVel=0}
    else if(_cidCam>1){_cidCam=1;_cidVel=0}
    moved=true;
  }
  cidApplyTransform();
  if(moved)_cidRaf=requestAnimationFrame(_cidLoop);
}
function _cidKick(){if(!_cidRaf)_cidRaf=requestAnimationFrame(_cidLoop)}

function cidCenterOn(xPct,instant){
  // Converte posição x (0..100 no planalto central) para câmera (0..1)
  const tgt=CID_P2_ON?cidCamForGx(xPct,0):Math.max(0,Math.min(1,(xPct-15)/70));
  _cidVel=0;
  if(instant){_cidTarget=null;_cidCam=tgt;cidApplyTransform()}
  else{_cidTarget=tgt;_cidKick()}
}
function cidFocusBuilding(id,instant){
  const b=CID_B[id];if(!b)return;
  const tgt=b.g?cidCamForGx(b.g.x,b.g.p):Math.max(0,Math.min(1,(b.x-15)/70));
  _cidVel=0;
  if(instant){_cidTarget=null;_cidCam=tgt;cidApplyTransform()}
  else{_cidTarget=tgt;_cidKick()}
}

function cidBuildingWidthPx(id){
  const root=$("citadel");
  const vw=root?(root.clientWidth||360):360;
  const b=CID_B[id];if(!b)return 160;
  if(b.g)return Math.round(vw*CID_PLATE_W*b.g.w);
  const baseW=Math.min(280,Math.max(155,vw*0.58));
  return Math.round(baseW*(b.scale||1));
}

function cidBadgeFor(id){
  const cs=cidState();
  if(cs.obra&&cs.obra.id===id){
    return cs.obra.end<=Date.now()?"✦":"⚒";
  }
  if(!cidUnlocked(id))return"";
  if(id==="mercado"){
    // Selo quando a loja tem itens disponíveis no dia ou renovou
    if(P.shop&&P.shop.day!==today())return"!";
    const bought=P.shop&&P.shop.bought?Object.keys(P.shop.bought).length:0;
    if(bought===0)return"!";
  }
  if(id==="biblio"){
    const hn=$("hGrim");
    if(hn&&hn.classList.contains("hasNew"))return"✦";
  }
  if(id==="forja"){
    // Avisa se algum herói do deck pode evoluir
    for(const hid of (P.deck||[])){
      const h=P.heroes&&P.heroes[hid];
      if(h&&typeof needCards==="function"&&typeof upCost==="function"){
        if(h.lv<LV_HARD&&h.cards>=needCards(h.lv)&&P.coins>=upCost(h.lv))return"▲";
      }
    }
  }
  if(id==="arauto"){
    const ch=typeof ensureChalState==="function"?ensureChalState():null;
    if(ch&&ch.dailyDay!==today())return"!";
  }
  return"";
}

function cidBuildScene(){
  const root=$("citadel");if(!root||_cidBuilt)return;
  _cidBuilt=true;
  root.textContent="";

  // 1. Céu
  const sky=document.createElement("div");sky.className="cid-layer cid-sky";
  const skyImg=document.createElement("img");skyImg.src="img/cid/ceu.webp";skyImg.alt="";skyImg.decoding="async";
  skyImg.onerror=()=>{skyImg.style.display="none"};
  sky.appendChild(skyImg);

  // 2. Ilhas no horizonte (preenchidas por renderCitadelIsles na Etapa 4)
  const isles=document.createElement("div");isles.className="cid-layer cid-isles";isles.id="cidIsles";

  // 3. Montanhas (3 cópias alternando espelhado)
  const mtns=document.createElement("div");mtns.className="cid-layer cid-mtns";
  for(let i=0;i<3;i++){
    const m=document.createElement("img");m.src="img/cid/montanhas.webp";m.alt="";m.decoding="async";
    if(i%2===1)m.className="flip";
    m.onerror=()=>{m.style.display="none"};
    mtns.appendChild(m);
  }

  // 4. Prédios de trás (0,75)
  const back=document.createElement("div");back.className="cid-layer cid-back";back.id="cidBack";

  // 5. Chão + Prédios do meio (1,00)
  const mid=document.createElement("div");mid.className="cid-layer cid-mid";mid.id="cidMid";
  // Planalto: o chão alto vai do horizonte ao pé da tela; os prédios ficam nos lotes dele (CID_B[id].g)
  // Fase 2: 3 planaltos (esquerda e direita espelhados); plates[p+1] é o planalto p (-1, 0, 1)
  const nPl=Math.round(CID_PLAT_W/CID_PLATE_W),plates=[];
  for(let i=0;i<nPl;i++){
    const pl=document.createElement("div");pl.className="cid-plateau";
    if(nPl>1){pl.style.width="calc("+(100/nPl)+"% + 2px)";pl.style.left="calc("+(i*100/nPl)+"% - 1px)"} // 1 px de sobra: sem fresta na emenda
    const center=(nPl===1||i===1);
    if(center)pl.id="cidPlateau";
    const gnd=document.createElement("img");gnd.className="cid-plateau-img"+(center?"":" flip");gnd.src="img/cid/chao_alto.webp";gnd.alt="";gnd.decoding="async";
    gnd.onerror=()=>{gnd.onerror=()=>{gnd.style.display="none"};gnd.src="img/cid/chao.webp"};
    pl.appendChild(gnd);mid.appendChild(pl);plates.push(pl);
  }
  const plat=plates[nPl>1?1:0];
  const plateOf=g=>nPl>1?plates[(g.p||0)+1]:plat;

  // 6. Muralha + Pátio (1,15)
  const frontB=document.createElement("div");frontB.className="cid-layer cid-front-b";frontB.id="cidFrontB";
  const court=document.createElement("div");court.className="cid-courtyard";court.id="cidCourtyard";
  frontB.appendChild(court);

  // 7. Primeiro plano (1,35)
  const fg=document.createElement("div");fg.className="cid-layer cid-fg";
  const fgImg=document.createElement("img");fgImg.src="img/cid/frente.webp";fgImg.alt="";fgImg.decoding="async";
  fgImg.onerror=()=>{fgImg.style.display="none"};
  fg.appendChild(fgImg);

  // Dica inicial de arrasto
  const hint=document.createElement("div");hint.className="cid-hint";hint.id="cidHint";
  hint.textContent="◀ Arraste para explorar a Cidadela ▶";

  root.append(sky,isles,mtns,back,mid,frontB,fg,hint);

  // Monta os prédios da cena (Fase 1; com CID_P2_ON, também os da Fase 2)
  for(const id of CID_SCENE){
    const b=CID_B[id];
    const host=b.g?plateOf(b.g):b.depth==="back"?back:b.depth==="front"?frontB:mid;
    const btn=document.createElement("button");
    btn.type="button";btn.className="cid-b";btn.id="cidB_"+id;btn.dataset.cid=id;
    const px=b.g?b.g.x:b.x,py=b.g?b.g.y:b.y;
    btn.style.left=px+"%";btn.style.top=py+"%";
    btn.setAttribute("aria-label",b.n);

    const art=document.createElement("div");art.className="cid-b-art";
    const im=document.createElement("img");im.className="cid-b-img";im.alt="";im.decoding="async";
    im.onerror=()=>{btn.classList.add("is-fb")};
    const fb=document.createElement("div");fb.className="cid-b-fb";
    if(typeof uiIcoEl==="function")fb.appendChild(uiIcoEl(b.ico||"nav_herois","cidFbIco"));
    else fb.textContent="🏛";
    const scaf=document.createElement("img");scaf.className="cid-b-scaf";scaf.src="img/cid/andaimes.webp";scaf.alt="";scaf.hidden=true;
    scaf.onerror=()=>{scaf.style.display="none"};
    art.append(im,fb,scaf);

    const lbl=document.createElement("span");lbl.className="cid-b-lbl";
    const nm=document.createElement("span");nm.textContent=b.n;
    const stg=document.createElement("span");stg.className="cid-b-stg";
    lbl.append(nm,stg);

    const bdg=document.createElement("span");bdg.className="cid-b-badge";bdg.hidden=true;
    const lk=document.createElement("span");lk.className="cid-b-lock";lk.textContent="🔒";lk.hidden=true;

    btn.append(art,lbl,bdg,lk);
    btn.onclick=e=>{
      if(_cidDrag&&_cidDrag.moved)return;
      e.stopPropagation();
      cidTapBuilding(id);
    };
    host.appendChild(btn);
  }

  // Santuários (Fase 2): só o lugar e a arte; o estágio vem de cidSanStage(s) quando a Etapa 6 existir
  if(CID_P2_ON)for(const s of CID_SAN_ORDER){
    const g=CID_SAN_LOTS[s];
    const btn=document.createElement("button");
    btn.type="button";btn.className="cid-b cid-san";btn.id="cidS_"+s;btn.dataset.san=s;
    btn.style.left=g.x+"%";btn.style.top=g.y+"%";
    const nm="Santuário "+(typeof SCH!=="undefined"&&SCH[s]?"de "+SCH[s].n:s);
    btn.setAttribute("aria-label",nm);
    const art=document.createElement("div");art.className="cid-b-art";
    const im=document.createElement("img");im.className="cid-b-img";im.alt="";im.decoding="async";
    im.onerror=()=>{btn.classList.add("is-fb")};
    const fb=document.createElement("div");fb.className="cid-b-fb";
    fb.textContent=(typeof SCH!=="undefined"&&SCH[s]&&SCH[s].ico)||"✦";
    art.append(im,fb);
    const lbl=document.createElement("span");lbl.className="cid-b-lbl";
    const t=document.createElement("span");t.textContent=nm;lbl.appendChild(t);
    btn.append(art,lbl);
    btn.onclick=e=>{
      if(_cidDrag&&_cidDrag.moved)return;
      e.stopPropagation();
      _cidVel=0;_cidTarget=cidCamForGx(g.x,g.p);_cidKick();
      if(typeof openCidShrine==="function")openCidShrine(s);
    };
    plateOf(g).appendChild(btn);
  }
  cidFitLayers(root);

  // Arrasto com inércia (mouse + toque via Pointer Events)
  root.addEventListener("pointerdown",e=>{
    if(e.button>0)return;
    _cidTarget=null;_cidVel=0;
    _cidDrag={id:e.pointerId,x0:e.clientX,lx:e.clientX,t:performance.now(),moved:false};
    root.classList.add("dragging");
  });
  root.addEventListener("pointermove",e=>{
    if(!_cidDrag||e.pointerId!==_cidDrag.id)return;
    const dx=e.clientX-_cidDrag.lx;
    if(!_cidDrag.moved&&Math.abs(e.clientX-_cidDrag.x0)>8){
      _cidDrag.moved=true;
      if(!_cidHintHidden){_cidHintHidden=true;const h=$("cidHint");if(h)h.classList.add("gone")}
    }
    if(!_cidDrag.moved)return;
    // a camada do planalto anda exatamente o que o dedo anda
    const step=-dx/(2*cidMaxPan()||1);
    let nxt=_cidCam+step;
    // freio suave nas bordas
    if(nxt<0)nxt=0;else if(nxt>1)nxt=1;
    _cidVel=nxt-_cidCam;
    _cidCam=nxt;
    _cidDrag.lx=e.clientX;
    cidApplyTransform();
  });
  const endDrag=e=>{
    if(!_cidDrag||e.pointerId!==_cidDrag.id)return;
    const wasMoved=_cidDrag.moved;
    root.classList.remove("dragging");
    setTimeout(()=>{if(_cidDrag&&_cidDrag.id===e.pointerId)_cidDrag=null},0);
    if(wasMoved&&Math.abs(_cidVel)>0.001)_cidKick();
  };
  root.addEventListener("pointerup",endDrag);
  root.addEventListener("pointercancel",endDrag);
  root.addEventListener("wheel",e=>{
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey){
      e.preventDefault();
      const d=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY);
      _cidTarget=null;_cidCam=Math.max(0,Math.min(1,_cidCam+d/900));
      cidApplyTransform();
    }
  },{passive:false});

  if(typeof gyroSub==="function"){
    gyroSub((gx,gy)=>{
      _cidGx=gx;_cidGy=gy;
      if(document.body.classList.contains("home")&&$("home").dataset.tab==="F")cidApplyTransform();
    });
  }
  window.addEventListener("resize",()=>{if(_cidBuilt){cidSizeBuildings();cidApplyTransform()}});

  cidSizeBuildings();
  // abre no meio do planalto: os 5 prédios cabem quase todos na tela
  _cidCam=0.5;cidApplyTransform();
}

function cidSizeBuildings(){
  for(const id of CID_SCENE){
    const btn=$("cidB_"+id);if(!btn)continue;
    const w=cidBuildingWidthPx(id);
    btn.style.width=w+"px";
  }
  if(CID_P2_ON){
    const root=$("citadel"),vw=root?(root.clientWidth||360):360;
    for(const s of CID_SAN_ORDER){const btn=$("cidS_"+s);if(btn)btn.style.width=Math.round(vw*CID_PLATE_W*CID_SAN_LOTS[s].w)+"px"}
  }
}

function cidOpenTarget(id){
  const b=CID_B[id];if(!b)return;
  if(!cidUnlocked(id)){if(typeof sfx==="function")sfx("no");if(typeof hToast==="function")hToast(cidLockReason(id));return}
  const op=b.opens;
  if(op==="H"){setTab("H");if(typeof setHView==="function")setHView("H");return}
  if(op==="L"){setTab("L");return}
  if(op==="grim"){if(typeof openGrim==="function")openGrim();else if(typeof openGrimoire==="function")openGrimoire();return}
  if(op==="profile"){if(typeof openProfile==="function")openProfile();return}
  if(op==="arch"){setTab("H");if(typeof setHView==="function")setHView("A");else{const ab=document.querySelector('#hSeg button[data-hv="A"]');if(ab)ab.click()}return}
  if(op==="D"||op.startsWith("D:")){
    if(typeof setChalFilter==="function"){
      if(op==="D:treino")setChalFilter(["puzzle","loan","onehp","speed"]);
      else if(op==="D:weekly")setChalFilter(["weekly"]);
      else if(op==="D:boss")setChalFilter(["boss"]);
      else if(op==="D:daily")setChalFilter(["daily"]);
      else if(op==="D:esc"||op==="D")setChalFilter(["esc"]);
      else setChalFilter(null);
    }
    setTab("D");
    if(typeof goChalCard==="function")goChalCard(0);
    return;
  }
}

function cidTapBuilding(id){
  const b=CID_B[id];if(!b)return;
  const btn=$("cidB_"+id);
  if(btn){btn.classList.remove("pulse");void btn.offsetWidth;btn.classList.add("pulse")}
  if(typeof sfx==="function")sfx("summon");
  if(b.g){_cidVel=0;_cidTarget=cidCamForGx(b.g.x,b.g.p);_cidKick()}
  else cidCenterOn(b.x,false);
  if(typeof openCidPanel==="function")openCidPanel(id);
  else cidOpenTarget(id);
}

// Ilhas dos 6 reinos + Fenda Sem Fim no horizonte (Camada 2)
const CID_ISLE_POS=[
  // abaixo da barra de cima e do nível (a cena agora ocupa a tela toda)
  // y em % da faixa das ilhas (96px, logo abaixo do cartão de nível)
  {x:20,y:58}, // R1 Floresta
  {x:30,y:38}, // R2 Pântano
  {x:40,y:58}, // R3 Areia
  {x:50,y:38}, // R4 Neve
  {x:60,y:58}, // R5 Vulcão
  {x:70,y:38}, // R6 Abismo
  {x:80,y:58}  // Fenda Sem Fim
];

function renderCitadelIsles(){
  const host=$("cidIsles");if(!host)return;
  host.textContent="";
  for(let i=0;i<=REALMS.length;i++){
    const isFenda=i>=REALMS.length;
    const rm=isFenda?null:REALMS[i];
    const thKey=isFenda?"endless":rm.th;
    const rOpen=isFenda?realmDone(5):isStageOpen(i,1,false);
    const st=isFenda?0:realmStars(i);
    const perf=!isFenda&&st>=30;
    const pos=CID_ISLE_POS[i]||{x:15+i*12,y:22};
    const title=isFenda?"Fenda Sem Fim":rm.n;

    const btn=document.createElement("button");
    btn.type="button";
    btn.className="cid-isle"+(rOpen?"":" locked")+(perf?" perf":"");
    btn.id="cidIsle_"+i;
    btn.style.left=pos.x+"%";btn.style.top=pos.y+"%";
    btn.setAttribute("aria-label",title+(rOpen?" (toque para abrir)":" (bloqueado)"));

    const im=document.createElement("img");
    im.className="cid-isle-img";im.alt="";im.decoding="async";
    const isleKey=(typeof ISLE!=="undefined"&&ISLE[thKey])||("ilha_"+thKey);
    im.src=(typeof UIART!=="undefined"&&UIART[isleKey]&&UIART[isleKey].src)?UIART[isleKey].src:("img/ui/ilha_"+thKey+".png");
    im.onerror=()=>{im.style.opacity="0.3"};
    btn.appendChild(im);

    if(!perf){
      const mist=document.createElement("img");
      mist.className="cid-isle-mist";mist.src="img/cid/nevoa.webp";mist.alt="";mist.decoding="async";
      mist.onerror=()=>{mist.style.display="none"};
      btn.appendChild(mist);
    }
    if(!rOpen){
      const lk=document.createElement("span");lk.className="cid-isle-lock";lk.textContent="🔒";
      btn.appendChild(lk);
    }
    const lbl=document.createElement("span");lbl.className="cid-isle-lbl";lbl.textContent=title;
    btn.appendChild(lbl);
    if(!isFenda&&rOpen){
      const starsEl=document.createElement("span");starsEl.className="cid-isle-stars";starsEl.textContent="★ "+st+"/30";
      btn.appendChild(starsEl);
    }

    btn.onclick=e=>{
      if(_cidDrag&&_cidDrag.moved)return;
      e.stopPropagation();
      if(!rOpen){
        const prevNm=isFenda?REALMS[5].n:(i>0?REALMS[i-1].n:REALMS[0].n);
        if(typeof sfx==="function")sfx("no");
        if(typeof hToast==="function")hToast("Libera ao vencer a fase 10 de "+prevNm);
        return;
      }
      if(isFenda){
        if(typeof pvpOn==="function"&&pvpOn()){openPvpMenu();return}
        startPhase({endless:true});return;
      }
      curRealm=i;
      if(typeof sfx==="function")sfx("summon");
      openRealmMap();
    };
    host.appendChild(btn);
  }
}

const CID_OPEN_LBL={
  forja:"Abrir Heróis",
  mercado:"Abrir a Loja",
  biblio:"Abrir o Grimório",
  coliseu:"Abrir Escalada",
  tronos:"Abrir Arquitetos",
  torre:"Abrir Desafio Semanal",
  treino:"Abrir Campo de Treino",
  jaula:"Abrir Caça ao Chefe",
  arauto:"Abrir Desafio Diário",
  gloria:"Abrir Perfil e Ranking",
  muralha:""
};
const WALL_MAT_LBL={pedra:"Pedra simples",reforcada:"Pedra reforçada",atual:"Muralha Dourada",runas:"Dourada com Runas"};

function closeCidPanel(){
  _cidPanelId=null;
  _cidShrineSch=null;
  const m=$("cidModal");if(m)m.classList.remove("on");
}

function cidShowDoneReward(done){
  if(!done||!CID_B[done.id])return;
  if(typeof sfx==="function")sfx("discover");
  const chMsg=done.chest&&done.chestRes&&typeof chestToast==="function"?(" "+chestToast(done.chest,done.chestRes)):"";
  if(typeof hToast==="function")hToast(CID_B[done.id].n+" chegou ao Estágio "+done.to+"!"+chMsg);
  if(done.chest&&done.chestRes&&done.chestRes.where==="stock"&&typeof openChest==="function"){
    setTimeout(()=>{try{if(P.chests&&P.chests[done.chest]>0)openChest(done.chest)}catch(e){}},320);
  }
}

function openCidPanel(id){
  if(!CID_B[id])return;
  _cidPanelId=id;
  _cidShrineSch=null;
  renderCidPanel(id);
  const m=$("cidModal");if(m)m.classList.add("on");
}

function openCidShrine(s){
  if(!s||typeof SCH==="undefined"||!SCH[s])return;
  _cidPanelId=null;
  _cidShrineSch=s;
  renderCidShrine(s);
  const m=$("cidModal");if(m)m.classList.add("on");
}

function renderCidShrine(s){
  const sc=typeof SCH!=="undefined"?SCH[s]:null,body=$("cidMBody"),tit=$("cidMTitle");
  if(!sc||!body)return;
  const st=typeof cidSanStage==="function"?cidSanStage(s):1;
  const pct=typeof schAffinPct==="function"?schAffinPct(s):0;
  const pctInt=Math.round(pct*100);
  const bon=typeof schAffinBonus==="function"?schAffinBonus(s):0;
  const nxt=typeof schAffinNext==="function"?schAffinNext(s):null;
  const isWk=typeof weekSchool==="function"&&weekSchool()===s;
  const nm="Santuário de "+sc.n;
  if(tit)tit.textContent=nm;
  body.textContent="";

  // 1. Cabeçalho: arte do estágio atual e status automático
  const head=document.createElement("div");head.className="cid-m-head";
  const th=document.createElement("img");th.className="cid-m-thumb";th.src="img/cid/san_"+s+"_"+st+".webp";th.alt=nm;
  th.onerror=()=>{th.style.display="none"};
  const info=document.createElement("div");
  const stgEl=document.createElement("div");stgEl.className="cid-m-stg";
  stgEl.textContent="Estágio "+st+" de 4 · Cresce com a Afinidade";
  const desc=document.createElement("p");desc.className="cid-m-desc";
  desc.textContent="Santuário da escola "+sc.n+". Sem obras nem custo: evolui automaticamente conforme sua coleção cresce.";
  info.append(stgEl,desc);
  head.append(th,info);
  body.appendChild(head);

  // Escola da Semana (quando ativa para esta escola)
  if(isWk&&typeof weekSchoolBonusText==="function"){
    const wk=document.createElement("div");wk.className="cid-m-week";
    wk.textContent="✦ Escola da Semana: "+weekSchoolBonusText();
    body.appendChild(wk);
  }

  // 2. Afinidade da escola
  const afBox=document.createElement("div");afBox.className="cid-m-up";
  const afH=document.createElement("h4");afH.textContent="Afinidade de "+sc.n;
  const afRow=document.createElement("div");afRow.className="cid-m-row";
  afRow.innerHTML="<span>Progresso: <b>"+pctInt+"%</b></span><span>Bônus atual: <b>"+(bon>0?("+"+Math.round(bon*100)+"% vida e dano"):"0%")+"</b></span>";
  const bar=document.createElement("div");bar.className="cid-m-bar";
  const fill=document.createElement("i");fill.style.width=Math.max(0,Math.min(100,pctInt))+"%";fill.style.background=sc.c||"#ffd984";
  bar.appendChild(fill);
  const nxRow=document.createElement("div");nxRow.className="cid-m-row";
  nxRow.textContent=nxt?("Próxima faixa: "+Math.round(nxt.at*100)+"% (+"+Math.round(nxt.b*100)+"% vida e dano)"):"Afinidade máxima atingida!";
  afBox.append(afH,afRow,bar,nxRow);
  body.appendChild(afBox);

  // 3. Deus da escola
  const gdBox=document.createElement("div");gdBox.className="cid-m-up";
  const gdH=document.createElement("h4");gdH.textContent="Deus da Escola";
  const gid=typeof godOfSch==="function"?godOfSch(s):null;
  const found=gid&&typeof godFound==="function"&&godFound(gid);
  const gdBody=document.createElement("div");gdBody.className="cid-m-lore";
  if(found){
    const gName=document.createElement("b");gName.textContent=(C[gid]&&C[gid].n)||gid;
    const gLore=document.createElement("p");gLore.className="cid-m-desc";
    gLore.textContent=(typeof LORE!=="undefined"&&LORE[gid])||"";
    gdBody.append(gName,gLore);
  }else{
    gdBody.textContent="Deus ainda não descoberto";
  }
  gdBox.append(gdH,gdBody);
  body.appendChild(gdBox);

  // 4. Botão: Ver heróis da escola (abre coleção já filtrada por fSch)
  const act=document.createElement("div");act.className="cid-m-act";
  const goBtn=document.createElement("button");goBtn.type="button";goBtn.className="btn go botao primario";
  goBtn.textContent="Ver heróis de "+sc.n;
  goBtn.onclick=()=>{
    closeCidPanel();
    setTab("H");
    if(typeof setHView==="function")setHView("H");
    if(typeof initHeroControls==="function")initHeroControls();
    if(typeof hFilters!=="undefined")hFilters.sch=s;
    const fs=$("fSch");if(fs)fs.value=s;
    if(typeof renderHeroes==="function")renderHeroes();
  };
  act.appendChild(goBtn);
  body.appendChild(act);
}

function renderCidPanel(id){
  const b=CID_B[id],body=$("cidMBody"),tit=$("cidMTitle");
  if(!b||!body)return;
  const done=cidTick();
  if(done)cidShowDoneReward(done);
  const cs=cidState(),st=cidStage(id),unl=cidUnlocked(id),lockTxt=cidLockReason(id);
  if(tit)tit.textContent=b.n;
  body.textContent="";

  // 1. Cabeçalho: miniatura, estágio e descrição
  const head=document.createElement("div");head.className="cid-m-head";
  const th=document.createElement("img");th.className="cid-m-thumb";th.src="img/cid/"+id+"_"+st+".webp";th.alt=b.n;
  th.onerror=()=>{th.style.display="none"};
  const info=document.createElement("div");
  const stgEl=document.createElement("div");stgEl.className="cid-m-stg";
  stgEl.textContent=unl?("Estágio "+st+" de 4"+(id==="muralha"?" · "+(WALL_MAT_LBL[WALL_STAGE[st]]||""):"")):("🔒 Bloqueado");
  const desc=document.createElement("p");desc.className="cid-m-desc";desc.textContent=b.desc||"";
  info.append(stgEl,desc);
  head.append(th,info);
  body.appendChild(head);

  // 2. Função principal do prédio
  const act=document.createElement("div");act.className="cid-m-act";
  const openLbl=CID_OPEN_LBL[id];
  if(!unl){
    const lkBox=document.createElement("div");lkBox.className="cid-m-row cid-m-req no";
    lkBox.textContent="🔒 "+lockTxt;
    act.appendChild(lkBox);
  }else if(openLbl){
    const goBtn=document.createElement("button");goBtn.type="button";goBtn.className="btn go botao primario";
    goBtn.textContent=openLbl;
    goBtn.onclick=()=>{closeCidPanel();cidOpenTarget(id)};
    act.appendChild(goBtn);
  }
  body.appendChild(act);

  // 3. Melhoria / Obra
  if(!unl)return;
  const up=document.createElement("div");up.className="cid-m-up";
  const h4=document.createElement("h4");
  const ob=cs.obra;
  if(st>=4){
    h4.textContent="Estágio máximo (4/4)";
    up.appendChild(h4);
  }else if(ob&&ob.id===id){
    h4.textContent="Obra para Estágio "+ob.to+" em andamento";
    const tmr=document.createElement("div");tmr.className="cid-m-timer";tmr.id="cidPanelTimer";
    tmr.textContent="⏱ "+fmtLeft(Math.max(0,ob.end-Date.now()));
    const note=document.createElement("div");note.className="cid-m-row";
    note.textContent="Cada vitória reduz "+CID_SPEEDUP_MIN+" min.";
    const cost=cidSkipCost();
    const skipBtn=document.createElement("button");skipBtn.type="button";skipBtn.className="btn go";skipBtn.id="cidPanelSkip";
    skipBtn.textContent="Terminar agora ("+cost+" gemas)";
    skipBtn.disabled=P.gems<cost;
    skipBtn.onclick=()=>{
      const r=cidFinishNow();
      if(!r.ok){if(typeof sfx==="function")sfx("no");if(typeof hToast==="function")hToast(r.err);return}
      if(r.done)cidShowDoneReward(r.done);
      renderHome();renderCidPanel(id);
    };
    up.append(h4,tmr,note,skipBtn);
  }else{
    const nx=cidNextInfo(id);
    h4.textContent="Melhorar para Estágio "+(st+1);
    up.appendChild(h4);
    if(nx&&nx.comingSoon){
      const soon=document.createElement("div");soon.className="cid-m-row";soon.textContent="Em breve (aguardando calibração).";
      up.appendChild(soon);
    }else if(nx){
      if(nx.dev){
        const dv=document.createElement("div");dv.className="cid-m-dev";dv.textContent="Modo desenvolvedor ativo (valores de teste)";
        up.appendChild(dv);
      }
      if(nx.reqText){
        const rq=document.createElement("div");rq.className="cid-m-row cid-m-req "+(nx.reqOk?"ok":"no");
        rq.textContent=(nx.reqOk?"✓ ":"✕ ")+nx.reqText;
        up.appendChild(rq);
      }
      const r1=document.createElement("div");r1.className="cid-m-row";
      r1.innerHTML="<span>Custo: <b>"+nx.cost+" moedas</b></span><span>Tempo: <b>"+fmtDurMin(nx.minutes)+"</b></span>";
      const r2=document.createElement("div");r2.className="cid-m-row";
      r2.textContent="Recompensa ao concluir: "+(CHESTS[nx.chest]?CHESTS[nx.chest].n:"Baú");
      const startBtn=document.createElement("button");startBtn.type="button";startBtn.className="btn go botao primario";
      if(ob){
        startBtn.textContent="Outra obra em andamento ("+(CID_B[ob.id]?CID_B[ob.id].n:ob.id)+")";
        startBtn.disabled=true;
      }else{
        startBtn.textContent="Iniciar obra ("+nx.cost+" moedas)";
        startBtn.disabled=!nx.reqOk||P.coins<nx.cost;
        startBtn.onclick=()=>{
          const r=cidStart(id);
          if(!r.ok){if(typeof sfx==="function")sfx("no");if(typeof hToast==="function")hToast(r.err);return}
          if(typeof sfx==="function")sfx("summon");
          renderHome();renderCidPanel(id);
        };
      }
      up.append(r1,r2,startBtn);
    }
  }
  body.appendChild(up);
}

let _cidCourtSig="";
function renderCitadelCourtyard(){
  const host=$("cidCourtyard");if(!host||typeof altarList!=="function")return;
  altarTick();
  const now=Date.now(),A=altarList();
  const sig=A.map(c=>c.t+altarSt(c,now)).join(",");
  if(sig!==_cidCourtSig){
    _cidCourtSig=sig;
    host.textContent="";
    A.forEach((c,i)=>{
      const st=altarSt(c,now);
      const btn=document.createElement("button");
      btn.type="button";btn.className="cid-chest "+st;
      btn.setAttribute("aria-label",CHESTS[c.t].n+(st==="ready"?" pronto":""));
      btn.appendChild(drawChest(c.t,34));
      const tx=document.createElement("span");tx.className="cid-chest-t";tx.dataset.ci=i;
      btn.appendChild(tx);
      btn.onclick=e=>{
        if(_cidDrag&&_cidDrag.moved)return;
        e.stopPropagation();
        if(st==="ready")altarOpen(i);else setTab("B");
      };
      host.appendChild(btn);
    });
  }
  host.querySelectorAll(".cid-chest-t").forEach(tx=>{
    const c=A[Number(tx.dataset.ci)];if(!c)return;
    const st=altarSt(c,now);
    tx.textContent=st==="ready"?"Abrir!":st==="open"?fmtLeft(Math.max(0,c.end-now)):"Fila";
  });
}

function cidTimerTick(){
  const done=cidTick();
  if(done){
    cidShowDoneReward(done);
    renderHome();
    return;
  }
  const ob=cidState().obra;
  if(ob){
    const btn=$("cidB_"+ob.id);
    if(btn){
      const stg=btn.querySelector(".cid-b-stg");
      if(stg)stg.textContent="Obra "+fmtLeft(Math.max(0,ob.end-Date.now()));
    }
    const tmr=$("cidPanelTimer");
    if(tmr)tmr.textContent="⏱ "+fmtLeft(Math.max(0,ob.end-Date.now()));
    const sk=$("cidPanelSkip");
    if(sk){const c=cidSkipCost();sk.textContent="Terminar agora ("+c+" gemas)";sk.disabled=P.gems<c}
  }
  if($("home")&&$("home").dataset.tab==="F")renderCitadelCourtyard();
}

if($("cidMClose"))$("cidMClose").onclick=closeCidPanel;
if($("cidModal"))$("cidModal").onclick=e=>{if(e.target===$("cidModal"))closeCidPanel()};

function renderCitadel(){
  if(!$("citadel"))return;
  cidBuildScene();
  const done=cidTick();
  if(done&&typeof cidShowDoneReward==="function")cidShowDoneReward(done);
  const cs=cidState();
  const wkSch=typeof weekSchool==="function"?weekSchool():null;
  if(CID_P2_ON)for(const s of CID_SAN_ORDER){
    const sBtn=$("cidS_"+s);if(!sBtn)continue;
    sBtn.classList.toggle("week-on",wkSch===s);
    const im=sBtn.querySelector(".cid-b-img");if(!im)continue;
    const st=typeof cidSanStage==="function"?cidSanStage(s):1;
    const want="img/cid/san_"+s+"_"+st+".webp";
    if(im.dataset.src!==want){sBtn.classList.remove("is-fb");im.dataset.src=want;im.src=want}
  }
  for(const id of CID_SCENE){
    const b=CID_B[id],btn=$("cidB_"+id);if(!btn)continue;
    const st=cidStage(id),unl=cidUnlocked(id);
    btn.classList.toggle("locked",!unl);
    const im=btn.querySelector(".cid-b-img");
    const want="img/cid/"+id+"_"+st+".webp";
    if(im&&im.dataset.src!==want){btn.classList.remove("is-fb");im.dataset.src=want;im.src=want}
    const scaf=btn.querySelector(".cid-b-scaf");
    const inObra=!!(cs.obra&&cs.obra.id===id);
    if(scaf)scaf.hidden=unl&&!inObra;
    const lk=btn.querySelector(".cid-b-lock");
    if(lk)lk.hidden=unl;
    const stg=btn.querySelector(".cid-b-stg");
    if(stg)stg.textContent=!unl?"Bloqueado":inObra?("Obra "+fmtLeft(Math.max(0,cs.obra.end-Date.now()))):("Estágio "+st+"/4");
    const bdg=btn.querySelector(".cid-b-badge");
    const bTxt=cidBadgeFor(id);
    if(bdg){bdg.textContent=bTxt;bdg.hidden=!bTxt}
  }
  if(typeof renderCitadelIsles==="function")renderCitadelIsles();
  if(typeof renderCitadelCourtyard==="function")renderCitadelCourtyard();
  cidSizeBuildings();
  cidApplyTransform();
  if(_cidPanelId&&$("cidModal")&&$("cidModal").classList.contains("on")&&typeof renderCidPanel==="function")renderCidPanel(_cidPanelId);
  else if(_cidShrineSch&&$("cidModal")&&$("cidModal").classList.contains("on")&&typeof renderCidShrine==="function")renderCidShrine(_cidShrineSch);
}
