let godRevTimers=[],godRevPrevPause=false;
function showGodReveal(c,opts){
  const ov=$("godReveal");if(!ov||!c)return;
  opts=opts||{};
  for(const tm of godRevTimers)clearTimeout(tm);godRevTimers=[];
  godRevPrevPause=!!(opts.replay&&G&&G.paused);
  if(G&&!opts.replay)G.paused=true;
  duckMusic(true);
  ov.classList.remove("burst","show");
  ov.classList.add("on","sil");
  $("grTitle").textContent=opts.replay?"✦ REVER DESPERTAR ✦":"NOVO DEUS DESPERTOU!";
  $("grName").textContent=c.n;
  const ab=ABIL[c.id];
  $("grDesc").textContent="✦ DIVINO · "+SCH[c.s].n+(ab?" — "+ab.desc:"");
  const artBox=$("grArt");artBox.textContent="";
  const im=IMG[c.id];
  if(im){const el=document.createElement("img");el.src=im.src;el.alt=c.n;el.style.maxWidth="210px";el.style.maxHeight="210px";el.style.objectFit="contain";artBox.appendChild(el)}
  else{artBox.appendChild(icon(c,180,false,"D"))}
  godRevTimers.push(setTimeout(()=>{ov.classList.add("burst")},820));
  godRevTimers.push(setTimeout(()=>{ov.classList.remove("sil");ov.classList.add("show")},1020));
}
$("grOk").onclick=()=>{
  for(const tm of godRevTimers)clearTimeout(tm);godRevTimers=[];
  $("godReveal").classList.remove("on","sil","burst","show");
  duckMusic(false);
  if(G&&!G.over&&!godRevPrevPause)G.paused=false;
  if(window.TUT&&window.TUT.isActive())window.TUT.onAction("godShown"); // tutorial: segue para o passo final
};
function showRealmUnlock(entry,freeCards){
  const ov=$("schUnlock");if(!ov||!entry)return;
  const rm=REALMS[entry.realm-1];
  const hasSch=entry.schools&&entry.schools.length>0;
  const firstSch=hasSch?SCH[entry.schools[0]]:null;
  const accent=firstSch?firstSch.c:"#ffb83d";
  $("suCard").style.borderColor=accent;
  $("suBanner").style.borderColor=accent;
  $("suEyebrow").textContent=hasSch?"NOVA ESCOLA LIBERADA!":"REINO "+entry.realm+" LIBERADO!";
  const schEl=$("suSch");
  schEl.style.color=accent;
  schEl.textContent=hasSch?entry.schools.map(s=>SCH[s].n).join(" + "):"Portões do Abismo";
  $("suRealm").textContent=hasSch
    ?("Reino "+entry.realm+" · "+(rm?rm.n:"")+" aberto! Cartas desta escola agora aparecem em baús e ofertas.")
    :"Deuses (Nível 5) despertáveis no Panteão + Baú Lendário disponível na Loja!";
  const gifts=$("suGifts");gifts.textContent="";
  for(const fc of (freeCards||[])){
    const c=C[fc.id];if(!c)continue;
    const row=document.createElement("div");row.className="suGift";row.style.borderColor=SCH[c.s].c+"88";
    const tx=document.createElement("div");
    const bd=document.createElement("div");bd.className="sgBadge";bd.textContent=fc.isNew?"Carta grátis · Novo herói":"Carta grátis · +1 carta";
    const nm=document.createElement("div");nm.className="sgNm";nm.textContent=c.n;
    const mt=document.createElement("div");mt.className="sgMt";mt.textContent=RAR[c.rar].n+" · Escola "+SCH[c.s].n;
    tx.append(bd,nm,mt);
    row.append(icon(c,60,false),tx);
    gifts.appendChild(row);
  }
  sfx("discover");
  duckMusic(true);
  ov.classList.add("on");
}
$("suOk").onclick=()=>{$("schUnlock").classList.remove("on");duckMusic(false)};
$("schUnlock").onclick=e=>{if(e.target===$("schUnlock")){$("schUnlock").classList.remove("on");duckMusic(false)}};
$("bWave").onclick=()=>act({t:"wave"});
$("prepStart").onclick=()=>act({t:"wave"});
// Velocidade (08/12/2026): a escolha vale entre fases (antes a partida nova voltava a 1× com o botão ainda em 2×)
// e só acelera as ondas; a preparação corre sempre em 1× (core/loop.js).
let speedPref=1;
$("bSpeed").onclick=e=>{if(!G)return;speedPref=speedPref===1?2:1;G.speed=speedPref;e.currentTarget.textContent="Velocidade "+speedPref+"×";e.currentTarget.setAttribute("aria-pressed",speedPref===2)};
$("bMap").onclick=()=>{if(!G||G.over)return;G.paused=true;$("pause").classList.add("on")};
$("bResume").onclick=()=>{$("pause").classList.remove("on");if(G)G.paused=false};
$("bQuit").onclick=()=>{if(window.TUT&&window.TUT.isActive())window.TUT.stop();goHome()};
$("oMap").onclick=goHome;

