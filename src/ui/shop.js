let hToastT=0;
function hToast(msg){const t=$("hToast");if(!t)return;t.textContent=msg;t.classList.add("on");clearTimeout(hToastT);hToastT=setTimeout(()=>t.classList.remove("on"),2200)}
function grantHeroCards(id,qty){
  if(!C[id]||!isSchoolUnlocked(C[id].s))return false;
  let isNew=false,n=qty;
  if(!P.heroes[id]){P.heroes[id]={lv:1,cards:0};updateBestRar(id,C[id].rar);isNew=true;n--;if(P.deck.length<6)P.deck.push(id)}
  if(n>0)P.heroes[id].cards+=n;
  return isNew;
}
function shopState(){
  const d=today();
  if(!P.shop||P.shop.day!==d)P.shop={day:d,ref:0,bought:{}};
  return P.shop;
}
function dailySpecialOffer(){
  const st2=shopState(),R=rng(st2.day*9973+517);
  const avail=unlockedBases();
  const rars=["R","E","L"].filter(k=>DAILY_OFFER_CFG[k]&&avail.some(id=>C[id].rar===k));
  if(!rars.length)return null;
  const totW=rars.reduce((s,k)=>s+DAILY_OFFER_CFG[k].w,0);
  let rv=R()*totW,rar=rars[0];
  for(const k of rars){rv-=DAILY_OFFER_CFG[k].w;if(rv<0){rar=k;break}}
  let pool=avail.filter(id=>C[id].rar===rar&&!(P.heroes[id]&&P.heroes[id].lv>=10));
  if(!pool.length)pool=avail.filter(id=>C[id].rar===rar);
  const id=pool[Math.floor(R()*pool.length)];
  return id?{id,rar,qty:1,price:DAILY_OFFER_CFG[rar].price,cur:"g"}:null;
}
function shopOffers(){
  const st2=shopState(),R=rng(st2.day*31+st2.ref*7919+137);
  const pick=arr=>arr.length?arr[Math.floor(R()*arr.length)]:null;
  const avail=unlockedBases();
  const openOf=rar=>{const a=avail.filter(id=>C[id].rar===rar&&!(P.heroes[id]&&P.heroes[id].lv>=10));return a.length?a:avail.filter(id=>C[id].rar===rar)};
  const commons=openOf("C");
  const c1=pick(commons),c2=pick(commons.filter(id=>id!==c1))||c1;
  const rares=openOf("R"),r1=pick(rares),r2=pick(rares.filter(id=>id!==r1))||r1;
  // Baús não são vendidos (GDD 7): a 4ª oferta, que era um baú com desconto, virou uma 2ª carta rara
  return[
    {kind:"card",id:c1,qty:18,price:150,cur:"c",rar:"C"},
    {kind:"card",id:c2,qty:18,price:150,cur:"c",rar:"C"},
    {kind:"card",id:r1,qty:5,price:350,cur:"c",rar:"R"},
    {kind:"card",id:r2,qty:5,price:350,cur:"c",rar:"R"}
  ];
}
function fmtMidnight(){
  const now=new Date(),nxt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,0);
  const sec=Math.max(0,Math.floor((nxt-now)/1000)),h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;
  return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
}
let shopPop=null;
function renderShop(){
  const st2=shopState(),offers=shopOffers(),spOffer=dailySpecialOffer();
  $("shopTimer").textContent=fmtMidnight();
  const rb=$("bShopRef"),left=3-st2.ref;
  rb.textContent="";
  if(left>0){rb.append("Renovar (",left,"/3) · 20 ",curIco("g"));rb.disabled=P.gems<20}
  else{rb.textContent="Renovado (3/3)";rb.disabled=true}
  rb.onclick=()=>{if(rb.disabled)return;P.gems-=20;st2.ref++;const keep={};if(st2.bought.sp)keep.sp=1;if(st2.bought.sc)keep.sc=1;if(st2.bought.lg)keep.lg=1;if(st2.bought.forge)keep.forge=st2.bought.forge;st2.bought=keep;/* renovar não zera o preço da Forja */shopPop="ref";persist();sfx("buy");hToast("Ofertas renovadas!");renderHome()};
  const spBox=$("shopSpecial");
  if(spBox){
    spBox.textContent="";
    if(spOffer&&C[spOffer.id]){
      const c=C[spOffer.id],r=RAR[spOffer.rar],si=SCH[c.s],bought=!!st2.bought.sp,owned=!!P.heroes[spOffer.id];
      const el=document.createElement("div");
      el.className="dailyFeat"+(bought?" bought":"")+(shopPop==="sp"?" popBuy":"");
      el.style.borderColor=r.c;
      const info=document.createElement("div");info.className="dfInfo";
      const tag=document.createElement("div");tag.className="dfTag";tag.style.color=r.c;tag.textContent="Oferta do dia · "+r.n+" · "+si.n;
      const nm=document.createElement("div");nm.className="dfNm";nm.textContent=c.n;if(spOffer.rar==="L")nm.style.color="#ffb83d";
      const mt=document.createElement("div");mt.className="dfMt";mt.textContent="1 carta específica"+(!owned?" · Desbloqueia na coleção":"");
      info.append(tag,nm,mt);
      const btn=document.createElement("button");btn.className="btn go";
      if(bought){btn.textContent="Comprado";btn.disabled=true}
      else{btn.append(curIco("g"),String(spOffer.price));btn.disabled=P.gems<spOffer.price}
      btn.onclick=()=>{
        if(btn.disabled)return;
        P.gems-=spOffer.price;
        const isNew=grantHeroCards(spOffer.id,1);
        st2.bought.sp=1;shopPop="sp";track("shopBuys");persist(true);sfx(isNew?"win":"buy");
        hToast(isNew?c.n+" desbloqueado!":"+1 carta de "+c.n+"!");
        renderHome();
      };
      el.append(icon(c,60),info,btn);
      spBox.appendChild(el);
    }
  }
  const chBox=$("shopChests");if(chBox)renderSpecialChests(chBox,st2);
  const grid=$("shopDaily");grid.textContent="";
  offers.forEach((o,idx)=>{
    const card=document.createElement("div"),bought=!!st2.bought[idx],r=RAR[o.rar];
    card.className="shc"+(bought?" bought":"")+(shopPop==="d"+idx?" popBuy":"");
    card.style.borderColor=r.c;
    if(o.feat){const tg=document.createElement("div");tg.className="tag";tg.textContent="Destaque";tg.style.borderColor=r.c;tg.style.color=r.c;card.appendChild(tg)}
    else if(o.disc){const tg=document.createElement("div");tg.className="tag";tg.textContent="-25%";tg.style.borderColor=r.c;tg.style.color=r.c;card.appendChild(tg)}
    const nm=document.createElement("div"),qt=document.createElement("div"),btn=document.createElement("button");
    nm.className="nm";qt.className="qt";btn.className="btn go";
    if(o.kind==="card"){
      if(!o.id){
        nm.textContent="Cartas completas";qt.textContent="Todas no nível máximo";
        btn.textContent="Completo";btn.disabled=true;card.classList.add("bought");
        card.append(nm,qt,btn);grid.appendChild(card);return;
      }
      const c=C[o.id];
      card.appendChild(icon(c,58));
      nm.textContent=c.n;nm.style.color=o.rar==="L"?"#ffb83d":"";
      const owned=P.heroes[o.id];
      qt.innerHTML="<b>×"+o.qty+" "+(o.qty>1?"cartas":"carta")+"</b>"+(!owned?" · Desbloqueia":"");
      const can=(o.cur==="g"?P.gems:P.coins)>=o.price;
      if(bought){btn.textContent="Comprado";btn.disabled=true}
      else{btn.append(curIco(o.cur),String(o.price));btn.disabled=!can}
      btn.onclick=()=>{
        if(btn.disabled)return;
        if(o.cur==="g")P.gems-=o.price;else P.coins-=o.price;
        const isNew=grantHeroCards(o.id,o.qty);
        st2.bought[idx]=1;shopPop="d"+idx;track("shopBuys");persist(true);sfx(isNew?"win":"buy");
        hToast(isNew?c.n+" desbloqueado!":"+"+o.qty+" cartas de "+c.n+"!");
        renderHome();
      };
    }else{
      const ch=CHESTS[o.t];
      card.appendChild(drawChest(o.t,58));
      nm.textContent=ch.n;
      qt.innerHTML="<b>1 baú</b> · oferta do dia";
      const can=(o.cur==="g"?P.gems:P.coins)>=o.price;
      if(bought){btn.textContent="Comprado";btn.disabled=true}
      else{const old=document.createElement("s");old.textContent=o.orig;btn.append(curIco(o.cur),old,String(o.price));btn.disabled=!can}
      btn.onclick=()=>{
        if(btn.disabled)return;
        if(o.cur==="g")P.gems-=o.price;else P.coins-=o.price;
        P.chests[o.t]++;st2.bought[idx]=1;shopPop="d"+idx;track("shopBuys");persist(true);sfx("buy");
        hToast("+1 "+ch.n+" (abra na aba Baús)!");
        renderHome();
      };
    }
    card.append(nm,qt,btn);grid.appendChild(card);
  });
  const fix=$("shopFixed");fix.textContent="";
  renderForge(fix,st2);
  const ex=document.createElement("div");ex.className="shRow"+(shopPop==="ex"?" popBuy":"");
  const exIco=document.createElement("div");exIco.style.cssText="width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;color:var(--gold);background:var(--moss2);border:1px solid var(--gold);border-radius:6px;flex:none";exIco.appendChild(curIco("c"));
  const exTx=document.createElement("div");exTx.className="tx";
  const exNm=document.createElement("div");exNm.className="nm";exNm.textContent="Saco de Moedas (+500)";
  const exMt=document.createElement("div");exMt.className="mt";exMt.textContent="Troque 10 gemas por 500 moedas.";
  exTx.append(exNm,exMt);
  const exBtn=document.createElement("button");exBtn.className="btn go";exBtn.append(curIco("g"),"10");exBtn.disabled=P.gems<10;
  exBtn.onclick=()=>{if(exBtn.disabled)return;P.gems-=10;P.coins+=500;shopPop="ex";track("shopBuys");persist(true);sfx("buy");hToast("+500 moedas!");renderHome()};
  ex.append(exIco,exTx,exBtn);fix.appendChild(ex);
  shopPop=null;
}
// Forja Lendária (FORGE_L em src/data/economy.js): 1 carta de um Lendário que o jogador já tem, paga em moedas;
// o preço sobe a cada compra no dia (contador em P.shop.bought.forge, que zera à meia-noite).
let forgePick=null;
function forgePrice(st2){return Math.round(FORGE_L.price*Math.pow(FORGE_L.mult,st2.bought.forge||0))}
function renderForge(box,st2){
  if(!BASES.some(id=>C[id].rar==="L"&&P.heroes[id]))return; // aparece depois do 1º Lendário
  const legs=BASES.filter(id=>C[id].rar==="L"&&P.heroes[id]&&P.heroes[id].lv<10).sort((a,b)=>P.heroes[a].lv-P.heroes[b].lv);
  if(!legs.includes(forgePick))forgePick=legs[0]||null;
  const price=forgePrice(st2),row=document.createElement("div");row.className="shRow forgeRow"+(shopPop==="fg"?" popBuy":"");
  let ico;if(forgePick)ico=icon(C[forgePick],48);else{ico=document.createElement("div");ico.className="fgIco";ico.textContent="⚒"}
  const tx=document.createElement("div");tx.className="tx";
  const nm=document.createElement("div");nm.className="nm";nm.textContent="Forja Lendária";nm.style.color="#ffb83d";
  const mt=document.createElement("div");mt.className="mt";
  if(!forgePick)mt.textContent="Todos os seus Lendários estão no nível máximo.";
  else{
    mt.textContent="1 carta do Lendário escolhido. O preço sobe a cada compra no dia"+((st2.bought.forge||0)?" (já forjou "+st2.bought.forge+" hoje).":".");
    if(legs.length>1){
      const sel=document.createElement("select");sel.className="fgSel";sel.setAttribute("aria-label","Lendário da Forja");
      for(const id of legs){const o=document.createElement("option");o.value=String(id);o.textContent=String(C[id].n)+" · nv "+P.heroes[id].lv+" · "+P.heroes[id].cards+"/"+cardsNeed(id)+" cartas";if(id===forgePick)o.selected=true;sel.appendChild(o)}
      sel.onchange=()=>{forgePick=sel.value;renderShop()};tx.append(nm,mt,sel);
    }else mt.textContent=C[forgePick].n+" · nv "+P.heroes[forgePick].lv+" · "+P.heroes[forgePick].cards+"/"+cardsNeed(forgePick)+" cartas. "+mt.textContent;
  }
  if(!tx.children.length)tx.append(nm,mt);
  const btn=document.createElement("button");btn.className="btn go";btn.append(curIco("c"),String(price));btn.disabled=!forgePick||P.coins<price;
  btn.onclick=()=>{
    if(btn.disabled||!forgePick)return;const id=forgePick;
    P.coins-=price;grantHeroCards(id,1);st2.bought.forge=(st2.bought.forge||0)+1;shopPop="fg";track("shopBuys");persist(true);sfx("buy");
    hToast("+1 carta de "+C[id].n+"!");renderHome();
  };
  row.append(ico,tx,btn);box.appendChild(row);
}

// Baús especiais (src/data/economy.js): Baú da Escola (CHESTS.e, 1 por dia) e Baú Lendário em alguns dias (LEG_SHOP).
// Compras caras pedem 2 toques: o 1º arma o botão por 3 s.
let schoolPick=null,shopArm=null,shopArmT=0;
function legShopToday(st2){
  if(!(isLegChestUnlocked()||realmEntryUnlocked(LEG_EARLY_REALM-1)))return false;
  return rng(st2.day*7717+29)()<LEG_SHOP.dayChance;
}
function armedBuy(btn,key,label,price,onBuy){
  btn.onclick=()=>{
    if(btn.disabled)return;
    if(shopArm!==key||Date.now()>shopArmT){shopArm=key;shopArmT=Date.now()+3000;btn.textContent="";btn.append("Confirmar ",curIco("g"),String(price));btn.classList.add("arm");sfx("click");
      setTimeout(()=>{if(shopArm===key&&Date.now()>shopArmT-50){shopArm=null;btn.classList.remove("arm");btn.textContent="";btn.append(curIco("g"),String(price))}},3050);return}
    shopArm=null;onBuy();
  };
}
function renderSpecialChests(box,st2){
  box.textContent="";
  const sch=[...unlockedSchools()].sort((a,b)=>SCH[a].n.localeCompare(SCH[b].n));
  if(!sch.length)return;
  const ws=weekSchool();
  if(!sch.includes(schoolPick))schoolPick=sch.includes(ws)?ws:sch[0];
  // Baú da Escola
  {
    const ce=CHESTS.e,bought=!!st2.bought.sc,row=document.createElement("div");row.className="shRow"+(shopPop==="sc"?" popBuy":"");
    const tx=document.createElement("div");tx.className="tx";
    const nm=document.createElement("div");nm.className="nm";nm.textContent=ce.n;nm.style.color="#7fe9d8";
    const mt=document.createElement("div");mt.className="mt";mt.textContent=ce.slots+" cartas só da escola escolhida · pelo menos 1 Épica · 1 por dia";
    const sel=document.createElement("select");sel.className="fgSel";sel.setAttribute("aria-label","Escola do baú");
    for(const s of sch){const o=document.createElement("option");o.value=s;o.textContent=SCH[s].n+(s===ws?" ★ escola da semana":"");if(s===schoolPick)o.selected=true;sel.appendChild(o)}
    sel.onchange=()=>{schoolPick=sel.value};
    tx.append(nm,mt,sel);
    const btn=document.createElement("button");btn.className="btn go";
    if(bought){btn.textContent="Comprado";btn.disabled=true}
    else{btn.append(curIco("g"),String(ce.price));btn.disabled=P.gems<ce.price}
    armedBuy(btn,"sc","Baú da Escola",ce.price,()=>{
      if(P.gems<ce.price||st2.bought.sc||!isSchoolUnlocked(schoolPick))return;
      P.gems-=ce.price;st2.bought.sc=1;shopPop="sc";track("shopBuys");P.chests.e=(P.chests.e||0)+1;persist(true);sfx("buy");
      openChest("e",schoolPick);renderHome();
    });
    row.append(drawChest("e",48),tx,btn);box.appendChild(row);
  }
  // Baú Lendário (só em alguns dias)
  if(legShopToday(st2)){
    const cl=CHESTS.l,bought=!!st2.bought.lg,row=document.createElement("div");row.className="shRow"+(shopPop==="lg"?" popBuy":"");
    const tx=document.createElement("div");tx.className="tx";
    const nm=document.createElement("div");nm.className="nm";nm.textContent=cl.n+" · oferta rara";nm.style.color="#ffb83d";
    const mt=document.createElement("div");mt.className="mt";mt.textContent=cl.slots+" cartas: "+cl.w.E+"% Épico, "+cl.w.L+"% Lendário · pelo menos 1 Lendário · só hoje";
    tx.append(nm,mt);
    const btn=document.createElement("button");btn.className="btn go";
    if(bought){btn.textContent="Comprado";btn.disabled=true}
    else{btn.append(curIco("g"),String(LEG_SHOP.price));btn.disabled=P.gems<LEG_SHOP.price}
    armedBuy(btn,"lg","Baú Lendário",LEG_SHOP.price,()=>{
      if(P.gems<LEG_SHOP.price||st2.bought.lg)return;
      P.gems-=LEG_SHOP.price;st2.bought.lg=1;shopPop="lg";track("shopBuys");P.chests.l=(P.chests.l||0)+1;persist(true);sfx("buy");
      openChest("l");renderHome();
    });
    row.append(drawChest("l",48),tx,btn);box.appendChild(row);
  }
}
