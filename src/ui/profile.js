/* ================= Perfil do jogador + relatório do Grimório =================
   Só lê o save (P); não cria campos novos. Abre ao tocar no banner de nível (#home .lvl). */
const PROF_TIER_ICO=["","ico_ach_bronze","ico_ach_prata","ico_ach_ouro"];

function profName(){
  const u=window.CLOUD&&window.CLOUD.getUser?window.CLOUD.getUser():null;
  if(P.nick)return P.nick; // apelido do ranking (meta/ranking.js)
  return u?(u.displayName||(u.isAnonymous?"Convidado":"Forjador")):"Forjador";
}
function profEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

function profStats(){
  const st=P.st||{},ch=ensureChalState();
  const medals=Object.values(ch.medals||{}).reduce((a,b)=>a+(b||0),0);
  const realms=REALMS.filter((_,r)=>realmDone(r)).length;
  const stars=REALMS.reduce((a,_,r)=>a+realmStars(r),0);
  const e=escState(),lg=escLgOf(e.pts);
  return [
    ["Vitórias",st.wins||0],["Inimigos derrotados",st.kills||0],["Chefes derrotados",st.bossKills||0],
    ["Fusões",st.fuses||0],["Guerreiros nível 4",st.t4||0],["Lendários forjados",st.legFuse||0],
    ["Evoluções",st.upgrades||0],["Baús abertos",st.chests||0],
    ["Reinos concluídos",realms+"/"+REALMS.length],["Estrelas",stars+"/"+REALMS.length*30],
    ["Recorde na Fenda","onda "+(P.best||0)],
    ["Heróis obtidos",BASES.filter(id=>P.heroes[id]).length+"/"+BASES.length],
    ["Fundidos descobertos",FUSED.filter(id=>P.found[id]).length+"/"+FUSED.length],
    ["Deuses descobertos",GODS.filter(id=>P.found[id]).length+"/"+GODS.length],
    ["Escalada",ESC_LEAGUES[lg-1].n+" · "+e.pts+" Brasões ("+e.w+"V/"+e.l+"D)"],
    ["Medalhas de desafio",medals]
  ];
}

let profTab="perfil";
function renderProfile(){
  let host=$("profBody");if(!host)return;
  host.textContent="";
  const tabs=profEl("div","rkTabs");
  for(const[k,n]of [["perfil","Perfil"],["rank","🏆 Ranking"]]){const b=profEl("button","btn"+(profTab===k?" go":""),n);b.onclick=()=>{profTab=k;renderProfile()};tabs.appendChild(b)}
  host.appendChild(tabs);
  if(profTab==="rank"&&typeof renderRankTab==="function"){renderRankTab(host);return}
  // Cabeçalho
  const head=profEl("div","profHead painel");
  const av=profEl("div","profAv");
  try{renderAvatar(av,window.CLOUD&&window.CLOUD.getUser?window.CLOUD.getUser():null)}catch(e){av.textContent="⚔"}
  const info=profEl("div","profInfo");
  info.append(profEl("div","profName",profName()));
  if(typeof rankNickEditor==="function")rankNickEditor(info);
  const lv=plvl(),cur=P.xp-need(lv),nxt=need(lv+1)-need(lv);
  info.append(profEl("div","profSub","Nível "+lv+" · próximo: "+plvlNextRew()));
  const pb=profEl("div","pb profXp"),fi=document.createElement("i");fi.style.width=Math.min(100,Math.round(cur/nxt*100))+"%";pb.appendChild(fi);
  info.append(pb,profEl("div","profXpT",cur+"/"+nxt+" XP"));
  if(typeof passState==="function"){const p=passState();info.append(profEl("div","profSub","Passe da Forja: nível "+passTierOf(p.xp)+"/"+PASS_TIERS+(p.prem?" · Trilha da Forja ativa":"")))}
  head.append(av,info);
  host.appendChild(head);
  const rep=profEl("div","profRep");host.appendChild(rep); // relatório logo abaixo do cabeçalho (preenchido no fim)

  // Estatísticas
  host.appendChild(profEl("h3","profH","Estatísticas"));
  const grid=profEl("div","profStats");
  for(const[k,v]of profStats()){const c=profEl("div","profStat");c.append(profEl("b","num",String(v)),profEl("small",null,k));grid.appendChild(c)}
  host.appendChild(grid);

  // Conquistas
  const done=ACH.reduce((s,a)=>s+(P.ach[a.id]||0),0);
  const ah=profEl("h3","profH","Conquistas · "+done+"/"+ACH.length*3);
  host.appendChild(ah);
  const ag=profEl("div","profAch");
  const sorted=[...ACH].sort((a,b)=>(P.ach[b.id]||0)-(P.ach[a.id]||0));
  for(const a of sorted){
    const t=P.ach[a.id]||0;
    const c=profEl("div","profAchIt"+(t?" t"+t:" t0"));
    if(t)c.appendChild(uiIcoEl(PROF_TIER_ICO[t],"profAchIco"));
    else c.appendChild(profEl("span","profAchIco profAchNone","·"));
    c.append(profEl("span","profAchN",a.n));
    c.title=a.d;
    ag.appendChild(c);
  }
  host.appendChild(ag);
  const seeAll=profEl("button","btn profSeeAll","Ver todas as conquistas");seeAll.type="button";
  seeAll.onclick=()=>{closeProfile();mSub="ach";if(typeof setTab==="function")setTab("M");if(typeof renderQuests==="function")renderQuests()};
  host.appendChild(seeAll);

  // Relatório do Grimório
  host=rep;
  host.appendChild(profEl("h3","profH","Relatório do Grimório"));
  host.appendChild(profEl("div","profHint","Gera um texto com seus heróis, níveis, cartas e o que já dá para evoluir. Copie e cole no chat para montar decks."));
  const acts=profEl("div","profActs");
  const bCopy=profEl("button","btn go","Copiar relatório");bCopy.type="button";
  const bDl=profEl("button","btn","Baixar .txt");bDl.type="button";
  acts.append(bCopy,bDl);
  host.appendChild(acts);
  const ta=profEl("textarea","profTa");ta.readOnly=true;ta.rows=6;ta.hidden=true;ta.setAttribute("aria-label","Relatório do Grimório");
  host.appendChild(ta);
  bCopy.onclick=()=>{
    const txt=grimoireReport();ta.value=txt;ta.hidden=false;
    const ok=()=>{sfx("discover");hToast("Relatório copiado! Cole no chat.")};
    const manual=()=>{ta.focus();ta.select();let c=false;try{c=document.execCommand("copy")}catch(e){}if(c)ok();else hToast("Selecione o texto abaixo e copie.")};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,manual);else manual();
  };
  // Partidas recentes (localStorage deste aparelho): exportar uma gravação completa para análise
  host.appendChild(profEl("h3","profH","Partidas recentes"));
  const ml=matchLogGet();
  if(!ml.length)host.appendChild(profEl("div","profHint","Nenhuma partida registrada neste aparelho ainda."));
  else{
    host.appendChild(profEl("div","profHint","Toque em Exportar para baixar a gravação da partida (arquivo .json) e mande no chat."));
    ml.forEach((e,i)=>{
      const row=profEl("div","profActs");row.style.alignItems="center";row.style.flexWrap="wrap";
      const tx=profEl("div","profHint",matchLine(e,i));tx.style.flex="1 1 100%";tx.style.margin="0";
      const b=profEl("button","btn","Exportar");b.type="button";
      b.onclick=()=>{
        const txt=JSON.stringify(e),name="partida-"+new Date(e.t).toISOString().slice(0,16).replace(/[:T]/g,"-")+".json";
        saveTextFile(name,txt,"application/json").then(ok=>{if(ok)hToast(isNativeApp()?"Escolha onde salvar ou enviar a partida.":"Partida exportada.")},()=>{
          if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(()=>hToast("Partida copiada! Cole no chat."),()=>hToast("Não deu para exportar."));
          else hToast("Não deu para exportar.");
        });
      };
      row.append(tx,b);host.appendChild(row);
    });
  }
  bDl.onclick=()=>{
    const txt=grimoireReport();
    saveTextFile("grimorio-"+new Date().toISOString().slice(0,10)+".txt",txt,"text/plain;charset=utf-8")
      .catch(()=>{ta.value=txt;ta.hidden=false;hToast("Não deu para baixar; copie o texto abaixo.")});
  };
}

// Salvar arquivo de texto. Site: download pelo navegador. App Android: o WebView ignora <a download>, então grava
// no cache do app e abre a janela de compartilhar do Android (plugin próprio ForjaSharePlugin.java), de onde dá
// para salvar em Arquivos/Drive ou mandar no WhatsApp. Chamado pela ponte nativa (sem @capacitor/core no bundle).
function isNativeApp(){return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())}
async function saveTextFile(name,txt,mime){
  if(isNativeApp()){
    await window.Capacitor.nativePromise("ForjaShare","shareText",{name,text:txt,mime});
    return true;
  }
  const url=URL.createObjectURL(new Blob([txt],{type:mime}));
  const a=document.createElement("a");a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  return true;
}

// Texto compacto do Grimório para colar no chat (legível por gente e fácil de interpretar)
function grimoireReport(){
  const L=[],nm=id=>C[id].n+" ["+id+"]",sn=s=>(SCH[s]&&SCH[s].n)||s,rn=r=>(RAR[r]&&RAR[r].n)||r;
  const role=id=>{try{return safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?"}).n}catch(e){return"?"}};
  const e=escState(),lg=escLgOf(e.pts),unl=unlockedSchools();
  L.push("# Forja de Linhagens · Relatório do Grimório");
  L.push("Data: "+new Date().toLocaleString("pt-BR")+" · save v"+(P.v||SAVE_VER));
  L.push("Jogador: nível "+plvl()+" · moedas "+P.coins+" · gemas "+P.gems);
  L.push("Reinos concluídos: "+REALMS.filter((_,r)=>realmDone(r)).length+"/"+REALMS.length+" · estrelas "+REALMS.reduce((a,_,r)=>a+realmStars(r),0)+" · Fenda: onda "+(P.best||0)+" · Escalada: "+ESC_LEAGUES[lg-1].n+" ("+e.pts+")");
  L.push("Escolas liberadas: "+[...unl].map(sn).join(", "));
  L.push("Baús guardados: "+Object.keys(CHESTS).filter(k=>P.chests&&P.chests[k]!=null).map(k=>CHESTS[k].n+" "+(P.chests[k]||0)).join(", "));
  L.push("Deck atual ("+P.deck.length+"): "+P.deck.filter(id=>C[id]).map(id=>nm(id)+" Nv"+heroShowLv(id)).join(", "));
  const own=BASES.filter(id=>P.heroes[id]);
  L.push("");
  L.push("## Heróis-base ("+own.length+"/"+BASES.length+")");
  L.push("Formato: Nome [id] | Escola | Raridade | Papel | Nível/máximo | poder | cartas/necessárias | custo da evolução | status");
  const rk=id=>RAR_V[C[id].rar]||0;
  own.sort((a,b)=>(heroPw(b)-heroPw(a))||(rk(b)-rk(a))||C[a].s.localeCompare(C[b].s));
  let canN=0;
  for(const id of own){
    const h=P.heroes[id],c=C[id],nd=cardsNeed(id),price=upGold(h.lv);
    let stt;
    if(!nd)stt="nível máximo";
    else if(h.cards>=nd&&P.coins>=price){stt="PODE EVOLUIR";canN++}
    else if(h.cards>=nd)stt="cartas ok, faltam "+(price-P.coins)+" moedas";
    else stt="faltam "+(nd-h.cards)+" cartas";
    L.push("- "+nm(id)+" | "+sn(c.s)+" | "+rn(c.rar)+" | "+role(id)+" | Nv "+heroShowLv(id)+" | poder "+heroPw(id).toFixed(2)+" | "+(nd?h.cards+"/"+nd:h.cards+" (máx)")+" | "+(nd?price+" moedas":"-")+" | "+stt+(P.deck.includes(id)?" | NO DECK":""));
  }
  L.push("Prontos para evoluir agora: "+canN);
  const miss=BASES.filter(id=>!P.heroes[id]);
  if(miss.length)L.push("Não obtidos: "+miss.map(id=>nm(id)+" ("+sn(C[id].s)+", "+rn(C[id].rar)+(unl.has(C[id].s)?"":", escola bloqueada")+")").join("; "));
  for(const t of [2,3,4]){
    const f=FUSED.filter(id=>C[id].tier===t&&P.found[id]);
    L.push("");
    L.push("## Fundidos nível "+t+" descobertos ("+f.length+"/"+FUSED.filter(id=>C[id].tier===t).length+")");
    for(const id of f){
      const fr=(P.foundR&&P.foundR[id])||{},rs=RAR_ORD.filter(r=>fr[r]).join("");
      L.push("- "+nm(id)+" | "+sn(C[id].s)+" | receita "+C[id].rec+(rs?" | versões "+rs:""));
    }
  }
  const g=GODS.filter(id=>P.found[id]);
  L.push("");
  L.push("## Deuses descobertos ("+g.length+"/"+GODS.length+"): "+(g.length?g.map(nm).join(", "):"nenhum"));
  L.push("");
  L.push("## Maestria (bônus de vida e dano da coleção)");
  L.push("Afinidade por escola: "+Object.keys(SCH).filter(s=>(FUSED_BY_SCH[s]||[]).length).map(s=>sn(s)+" "+Math.round(schAffinPct(s)*100)+"% (+"+Math.round(schAffinBonus(s)*100)+"%"+(godFound(godOfSch(s))?" +Deus":"")+")").join(" · "));
  L.push("Fundidos com Domínio (5/5): "+FUSED.filter(id=>mastVers(id)>=5).length+"/"+FUSED.length);
  const ml=matchLogGet();
  L.push("");
  L.push("## Partidas recentes ("+ml.length+")");
  if(!ml.length)L.push("nenhuma neste aparelho");
  ml.forEach((e,i)=>L.push("- "+matchLine(e,i)+" · deck "+e.deck.join(" ")));
  return L.join("\n");
}

function openProfile(){
  if(window.TUT&&window.TUT.isActive&&window.TUT.isActive())return;
  try{renderProfile()}catch(e){console.warn("Perfil: falha ao montar",e);return}
  $("prof").classList.add("on");
}
function closeProfile(){$("prof").classList.remove("on")}

(function bindProfile(){
  const banner=document.querySelector("#home .lvl");
  if(banner){
    banner.setAttribute("role","button");banner.setAttribute("tabindex","0");banner.setAttribute("aria-label","Abrir perfil do jogador");
    banner.classList.add("profOpen");
    banner.addEventListener("click",openProfile);
    banner.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openProfile()}});
  }
  const cl=$("profClose");if(cl)cl.onclick=closeProfile;
  const sh=$("prof");if(sh)sh.addEventListener("click",e=>{if(e.target===sh)closeProfile()});
})();
