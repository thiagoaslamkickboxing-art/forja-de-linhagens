let curChal=0,selPuz=1,selBoss="forest",escShowLg=false,chalFilter=null;
function setChalFilter(modes){
  chalFilter=Array.isArray(modes)&&modes.length?modes.slice():null;
  curChal=0;
}
// Lista das 15 ligas (aparece mesmo com a Escalada bloqueada)
function escLeagueList(curLg){
  const box=document.createElement("div");box.style.cssText="display:flex;flex-direction:column;gap:3px;margin:6px 0;font-size:12px";
  ESC_BANDS.forEach((B,f)=>{
    const mods=B.aff.map(k=>AFF[k]&&AFF[k].n).filter(Boolean);
    const h=document.createElement("div");h.style.cssText="margin-top:4px;font-weight:700;color:"+B.c;h.textContent=B.ico+" "+B.n+(mods.length?" · "+mods.join(", "):" · sem modificadores");
    box.appendChild(h);
    ESC_LEAGUES.forEach((L,i)=>{
      if(L.f!==f)return;
      const on=curLg===i+1,row=document.createElement("div");
      row.style.cssText="display:flex;justify-content:space-between;gap:6px;padding:3px 8px;border-radius:8px;white-space:nowrap;border:1px solid "+(on?B.c:"#ffffff1a")+";background:"+(on?B.c+"33":"#0003");
      const a=document.createElement("span");a.textContent=L.n+(on?" ← você":"");if(on)a.style.fontWeight="700";
      const z=document.createElement("span");z.style.opacity=".85";z.textContent=L.e+" Brasões · "+L.w+" ondas";
      row.append(a,z);box.appendChild(row);
    });
  });
  return box;
}
const CHAL_MODES=["esc","daily","weekly","puzzle","boss","loan","onehp","speed"];
const CHAL_N=CHAL_MODES.length; // cartões no carrossel de Desafios (Escalada + 7)
function chalVisibleModes(){
  return chalFilter?CHAL_MODES.filter(m=>chalFilter.includes(m)):CHAL_MODES;
}
function chalCount(){
  const car=$("dCar");
  const n=car&&car.children.length?car.children.length:chalVisibleModes().length;
  return Math.max(1,n);
}
function goChalCard(idx){
  const n=chalCount();
  curChal=Math.max(0,Math.min(n-1,idx));
  const car=$("dCar");
  if(car&&car.children[curChal])car.scrollTo({left:car.children[curChal].offsetLeft,behavior:"smooth"});
  updateChalNav();
}
function updateChalNav(){
  const n=chalCount();
  curChal=Math.max(0,Math.min(n-1,curChal));
  $("dCount").textContent=(curChal+1)+" / "+n;
  $("dPrev").disabled=curChal<=0;$("dNext").disabled=curChal>=n-1;
  const dots=$("dDots");
  if(dots)Array.from(dots.children).forEach((b,i)=>b.classList.toggle("on",i===curChal));
}
function updateChalTimers(){
  document.querySelectorAll("[data-cd]").forEach(el=>{
    const k=el.dataset.cd;
    el.textContent=k==="day"?"Renova em "+fmtMidnight():k==="wk"?"Renova em "+fmtNextMonday():"";
  });
}
function medalBox(mode){
  const lv=(ensureChalState().medals[mode]||0),m=MEDALS[lv];
  const el=document.createElement("div");el.className="dMed "+m.c;
  const b=document.createElement("b");b.textContent=m.ico;
  el.append(b,m.n);return el;
}
function miniDeck(ids){
  const wrap=document.createElement("div");wrap.className="dDeck";
  for(const id of ids){
    if(!C[id])continue;
    const sl=document.createElement("div");sl.className="pSlot";sl.style.borderColor=SCH[C[id].s].c;sl.title=C[id].n;
    sl.appendChild(icon(C[id],36));wrap.appendChild(sl);
  }
  return wrap;
}
function renderChallenges(){
  const open=realmDone(0),tb=$("tDes");
  if(tb){tb.classList.toggle("lock",!open);const lb=tb.querySelector(".tabLbl");if(lb)lb.textContent=open?"Desafios":"Desafios 🔒";else tb.textContent=open?"Desafios":"Desafios 🔒"}
  $("dLocked").hidden=open;$("dWrap").hidden=!open;
  if(!open)return;
  const ch=ensureChalState(),car=$("dCar");car.textContent="";
  const dots=$("dDots");dots.textContent="";
  const names=["Escalada","Diário","Semanal","Quebra-cabeça","Caça ao Chefe","Deck Emprestado","Sem Margem","Contra o Tempo"];
  // retrofit 30/11/2026: os pontos viraram uma grade com o nome de cada modo (visão geral do que existe)
  const icos=["⚒","☀","📅","🧩","👑","🎴","❤","⏱"];
  const uiKeys=["ico_escalada","ico_des_diario","ico_des_semanal","ico_des_quebra","ico_des_chefe","ico_des_aleatorio","ico_des_sobrev","ico_des_sobrev"];
  const modeUiKey={esc:"ico_escalada",daily:"ico_des_diario",weekly:"ico_des_semanal",puzzle:"ico_des_quebra",boss:"ico_des_chefe",loan:"ico_des_aleatorio",onehp:"ico_des_sobrev",speed:"ico_des_sobrev"};
  const visModes=chalVisibleModes();
  const show=m=>visModes.includes(m);
  curChal=Math.max(0,Math.min(visModes.length-1,curChal));
  dots.classList.add("dGrid");
  visModes.forEach((m,vi)=>{
    const i=CHAL_MODES.indexOf(m),nm=names[i];
    const b=document.createElement("button");b.className=vi===curChal?"on":"";b.setAttribute("aria-label",nm);b.onclick=()=>goChalCard(vi);
    const ic=document.createElement("span");if(typeof uiArtHas==="function"&&uiArtHas(uiKeys[i]))ic.appendChild(uiIcoEl(uiKeys[i],"dGridIco"));else ic.textContent=icos[i]||"•";
    const tx=document.createElement("b");tx.textContent=nm;b.append(ic,tx);dots.appendChild(b);
  });

  const makeCard=(mode,ico,title,sub,grad,border)=>{
    const card=document.createElement("div");card.className="dCard";card.style.borderColor=border;
    const top=document.createElement("div");top.className="dTop";top.style.background=grad;
    const ic=document.createElement("div");ic.className="dIco";
    const uk=modeUiKey[mode];
    if(uk&&typeof uiArtHas==="function"&&uiArtHas(uk))ic.appendChild(uiIcoEl(uk,"dModeIco"));else ic.textContent=ico;
    const tx=document.createElement("div");tx.className="dTit";
    const h3=document.createElement("h3");h3.textContent=title;
    const sb=document.createElement("div");sb.className="dSub";sb.textContent=sub;
    tx.append(h3,sb);top.append(ic,tx,medalBox(mode));
    const body=document.createElement("div");body.className="dBody";
    card.append(top,body);car.appendChild(card);
    return body;
  };
  const addChip=(box,txt,col,cd)=>{const sp=document.createElement("span");sp.className="chip";sp.textContent=txt;if(col)sp.style.borderColor=col;if(cd)sp.dataset.cd=cd;box.appendChild(sp);return sp};

  // 0. Escalada (ligas) — GDD §6.1
  if(show("esc")){
    const unl=escUnlocked(),rw=unl?escSeasonTick():null;
    if(rw){persist(true);hToast("Temporada da Escalada encerrada: melhor liga "+ESC_LEAGUES[rw.lg-1].n+(rw.gems?" · +"+rw.gems+" gemas":"")+".")}
    const e=escState(),lg=escLgOf(e.pts),L=ESC_LEAGUES[lg-1],B=ESC_BANDS[L.f],nx=ESC_LEAGUES[lg];
    const b=makeCard("esc",B.ico,"Escalada",unl?L.n+" · "+e.pts+" Brasões":"Vença o chefe do Reino 2","linear-gradient(135deg,"+B.c+"55,#151a22)",B.c);
    const top=b.parentNode.querySelector(".dTop"),old=top&&top.querySelector(".dMed");
    if(old){const bd=document.createElement("div");bd.className="dMed";bd.style.borderColor=B.c;const bb=document.createElement("b");const lk="ico_liga_"+Math.min(6,Math.max(1,(L.f||0)+1));if(typeof uiArtHas==="function"&&uiArtHas(lk))bb.appendChild(uiIcoEl(lk,"dLigaIco"));else bb.textContent=B.ico;bd.append(bb,unl?B.n:"🔒");old.replaceWith(bd)}
    const rl=document.createElement("div");rl.className="dRule";
    if(!unl){
      rl.innerHTML="<b>Ligas:</b> 15 ligas, de Ferro a Astral. Cada vitória dá <b>Brasões</b> e cada liga deixa a horda mais forte. <b>Libera ao vencer o chefe do Reino 2 (fase 2-10 da campanha).</b>";
      const ft=document.createElement("div");ft.className="dFoot";
      const vl=document.createElement("button");vl.className="btn";vl.textContent=escShowLg?"Ocultar ligas":"Ver as 15 ligas";vl.onclick=()=>{escShowLg=!escShowLg;renderChallenges()};
      const btn=document.createElement("button");btn.className="btn go";btn.disabled=true;btn.textContent="Bloqueado";ft.append(vl,btn);
      b.append(rl);if(escShowLg)b.append(escLeagueList(0));b.append(ft);
    }else{
      const mods=B.aff.map(i=>AFF[i]).filter(Boolean);
      rl.innerHTML="<b>"+L.w+" ondas</b> com chefe no fim. Vitória <b>+"+ESC_WIN+"</b> (+até "+ESC_WALL_BONUS+" pela muralha) · derrota <b>−"+ESC_LOSS+"</b>."+(lg<=ESC_FLOOR_MAX?" Nas ligas de Ferro você não cai de liga.":"")+"<br><b>Modificadores:</b> "+(mods.length?mods.map(a=>a.n+" ("+a.desc.toLowerCase()+")").join(", "):"nenhum")+".";
      const pr=document.createElement("div");pr.style.cssText="margin:8px 0 2px;font-size:12px;opacity:.9";
      const pct=nx?Math.round((e.pts-L.e)/(nx.e-L.e)*100):100;
      pr.textContent=nx?("Próxima: "+nx.n+" em "+(nx.e-e.pts)+" Brasões"+(e.first[lg+1]?"":" · 1ª vez +"+(ESC_FIRST_GEMS[lg]||0)+" gemas")):"Liga máxima: os Brasões continuam somando.";
      const bar=document.createElement("div");bar.style.cssText="height:8px;border-radius:6px;background:#0006;overflow:hidden;margin-bottom:6px";
      const fill=document.createElement("div");fill.style.cssText="height:100%;width:"+Math.max(0,Math.min(100,pct))+"%;background:"+B.c;bar.appendChild(fill);
      const mt=document.createElement("div");mt.className="dMeta";
      const left=escSeasonLeftMs(),dd=Math.floor(left/864e5),hh=Math.floor(left%864e5/36e5);
      addChip(mt,"Temporada "+escSeasonNum()+" · termina em "+dd+"d "+hh+"h","#a9b3a0");
      addChip(mt,"Vitória: baú da bolsa + "+ESC_COINS+" moedas","#e4b548");
      addChip(mt,"Fim da temporada: +"+ESC_SEASON_GEMS[ESC_LEAGUES[Math.max(e.seasonMax,lg)-1].f]+" gemas (liga máx. "+ESC_LEAGUES[Math.max(e.seasonMax,lg)-1].n+")","#d79bff");
      if(e.maxLg>1)addChip(mt,"Recorde: "+ESC_LEAGUES[e.maxLg-1].n);
      const tt=escBestTitle();if(tt)addChip(mt,"Título: "+tt,B.c);
      if(e.w+e.l)addChip(mt,e.w+"V · "+e.l+"D");
      const ft=document.createElement("div");ft.className="dFoot";
      const vl=document.createElement("button");vl.className="btn";vl.textContent=escShowLg?"Ocultar ligas":"Ver ligas";vl.onclick=()=>{escShowLg=!escShowLg;renderChallenges()};
      const btn=document.createElement("button");btn.className="btn go";btn.textContent="SUBIR · "+L.n.toUpperCase();
      btn.onclick=()=>startPhase({mode:"esc"});
      ft.append(vl,btn);b.append(rl,pr,bar,mt);if(escShowLg)b.append(escLeagueList(lg));b.append(ft);
    }
  }

  // 1. Desafio Diário
  if(show("daily")){
    const dc=dailyConfig(),got=ch.dailyDay===today();
    const b=makeCard("daily","☀","Desafio Diário",dc.rn+" · 8 ondas","linear-gradient(135deg,#6b4e12,#1c2a22)","#e4b548");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra de hoje:</b> "+dc.chal.n+" — "+dc.chal.d+" Deck sorteado com 6 heróis da sua coleção.";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,got?"Recompensa resgatada hoje":"300 moedas + 10 gemas (1×/dia)",got?"#7bd957":"#e4b548");
    addChip(mt,"Renova em "+fmtMidnight(),"#a9b3a0","day");
    const sec=document.createElement("div");sec.className="secT";sec.innerHTML="<span>Deck de hoje</span><span>"+dc.deck.length+" heróis</span>";
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent=got?"Jogar novamente":"JOGAR";
    btn.onclick=()=>startPhase({mode:"daily"});
    ft.appendChild(btn);b.append(rl,mt,sec,miniDeck(dc.deck),ft);
  }

  // 2. Desafio Semanal
  if(show("weekly")){
    const wc=weeklyConfig(),got=ch.weeklyDone===weekId(),step=ch.weeklyStep||0,hp=ch.weeklyHp||100;
    const b=makeCard("weekly","⚔","Desafio Semanal","3 etapas seguidas · renova às segundas","linear-gradient(135deg,#521d94,#181c2e)","#c07bff");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> vença 3 etapas crescentes em sequência. <b>A muralha não recupera</b> entre etapas (atual: <b>"+hp+"%</b>).";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,got?"Recompensa semanal resgatada":"Baú de Ouro + 40 gemas",got?"#7bd957":"#c07bff");
    addChip(mt,"Renova em "+fmtNextMonday(),"#a9b3a0","wk");
    const stBox=document.createElement("div");stBox.className="dSteps";
    wc.steps.forEach((s,i)=>{
      const d=document.createElement("div");d.className="dStep"+(i<step?" done":i===step?" on":"");
      d.innerHTML="<b>Etapa "+(i+1)+"</b>"+s.rn.split(" ")[0]+(s.boss?" · ☠":"");
      stBox.appendChild(d);
    });
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent=step>0?"Continuar Etapa "+(step+1)+"/3":"JOGAR ETAPA 1/3";
    btn.onclick=()=>startPhase({mode:"weekly",step});
    ft.appendChild(btn);b.append(rl,mt,stBox,ft);
  }

  // 3. Quebra-cabeça (20 fases)
  if(show("puzzle")){
    const doneN=Object.keys(ch.puzzles).length;
    const pz=PUZZLES.find(x=>x.id===selPuz)||PUZZLES[0];
    const b=makeCard("puzzle","♟","Quebra-cabeça",doneN+"/20 concluídos","linear-gradient(135deg,#1d5c55,#122224)","#6be0cf");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>#"+pz.id+" "+pz.n+":</b> "+pz.hint+" (Invocação desativada: só mova, troque e funda.)";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,ch.puzzles[pz.id]?"Fase já concluída":"+5 gemas (1ª vez)",ch.puzzles[pz.id]?"#7bd957":"#d79bff");
    addChip(mt,"Permanente · "+pz.waves+" ondas");
    const pg=document.createElement("div");pg.className="dPuzG";
    for(const p of PUZZLES){
      const pb=document.createElement("button");pb.className="dPuzB"+(ch.puzzles[p.id]?" done":"")+(p.id===selPuz?" sel":"");
      pb.textContent=ch.puzzles[p.id]?(p.id+"✓"):String(p.id);
      pb.onclick=()=>{selPuz=p.id;renderChallenges()};
      pg.appendChild(pb);
    }
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent="JOGAR #"+pz.id;
    btn.onclick=()=>startPhase({mode:"puzzle",pid:pz.id});
    ft.appendChild(btn);b.append(rl,mt,pg,ft);
  }

  // 4. Caça ao Chefe
  if(show("boss")){
    const unl=unlockedBosses();
    if(!unl.includes(selBoss))selBoss=unl[0]||"forest";
    const b=makeCard("boss","☠","Caça ao Chefe","Chefes 3× mais fortes · melhor tempo","linear-gradient(135deg,#7a1d1d,#1f1215)","#ff6b57");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> enfrente qualquer chefe já vencido em versão <b>3× mais forte</b> e marque seu melhor tempo.";
    const mt=document.createElement("div");mt.className="dMeta";
    const gotSel=!!ch.bossWkGot[selBoss];
    addChip(mt,gotSel?"20 gemas já resgatadas nesta semana":"20 gemas por chefe (1ª vitória/semana)",gotSel?"#7bd957":"#ff6b57");
    addChip(mt,"Renova em "+fmtNextMonday(),"#a9b3a0","wk");
    const bg=document.createElement("div");bg.className="dBossG";
    for(const th of BOSS_ORDER){
      const ok=unl.includes(th),best=ch.bossBest[th],wkG=!!ch.bossWkGot[th];
      const bb=document.createElement("button");bb.className="dBossB"+(ok?"":" lock")+(th===selBoss?" sel":"");
      const bt=document.createElement("div");bt.className="bt";
      const bn=document.createElement("div");bn.className="bn";bn.textContent=BOSS[th][1];
      const bm=document.createElement("div");bm.className="bm";
      bm.textContent=!ok?"Vença o reino":(best?fmtTime(best):"Sem tempo")+(wkG?" · ✓":" · +20💎");
      bt.append(bn,bm);bb.append(foeIcon("boss",th,26),bt);
      bb.onclick=()=>{if(!ok){sfx("no");hToast("Vença "+BOSS[th][1]+" na campanha primeiro!");return}selBoss=th;renderChallenges()};
      bg.appendChild(bb);
    }
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.disabled=!unl.length;
    btn.textContent=unl.length?"CAÇAR "+BOSS[selBoss][1].toUpperCase():"Nenhum chefe vencido";
    btn.onclick=()=>{if(btn.disabled)return;startPhase({mode:"boss",th:selBoss})};
    ft.appendChild(btn);b.append(rl,mt,bg,ft);
  }

  // 5. Deck Emprestado
  if(show("loan")){
    const dk=loanDeck(loanSeed);
    const b=makeCard("loan","🎲","Deck Emprestado","6 heróis aleatórios no Nível 5","linear-gradient(135deg,#254d78,#14202e)","#5aa9ff");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> jogue 7 ondas com 6 heróis sorteados de toda a coleção (mesmo bloqueados), todos no <b>Nível 5</b>.";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,"+150 moedas por vitória","#e4b548");
    addChip(mt,"Sem limite");
    const sec=document.createElement("div");sec.className="secT";sec.innerHTML="<span>Deck sorteado (Nv 5)</span><span>6 heróis</span>";
    const ft=document.createElement("div");ft.className="dFoot";
    const roll=document.createElement("button");roll.className="btn";roll.textContent="Sortear deck";
    roll.onclick=()=>{loanSeed=Math.floor(Math.random()*1e6);sfx("summon");renderChallenges()};
    const btn=document.createElement("button");btn.className="btn go";btn.textContent="JOGAR";
    btn.onclick=()=>startPhase({mode:"loan",seed:loanSeed});
    ft.append(roll,btn);b.append(rl,mt,sec,miniDeck(dk),ft);
  }

  // 6. Sem Margem
  if(show("onehp")){
    const oc=oneHpConfig(),got=ch.oneHpDay===today();
    const b=makeCard("onehp","💀","Sem Margem",oc.rn+" · 7 ondas · 1 PV","linear-gradient(135deg,#6e1c36,#1e1018)","#ff5c7a");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> a muralha tem apenas <b>1 ponto de vida</b>. Nenhum inimigo pode passar!";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,got?"15 gemas já resgatadas hoje":"15 gemas (1× por dia)",got?"#7bd957":"#d79bff");
    addChip(mt,"Renova em "+fmtMidnight(),"#a9b3a0","day");
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent=got?"Jogar novamente":"JOGAR";
    btn.onclick=()=>startPhase({mode:"onehp"});
    ft.appendChild(btn);b.append(rl,mt,ft);
  }

  // 7. Contra o Tempo
  if(show("speed")){
    const b=makeCard("speed","⏱","Contra o Tempo","10 ondas no menor tempo","linear-gradient(135deg,#7a4510,#221912)","#ff9a3c");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> vença 10 ondas o mais rápido possível. Chamar ondas antes economiza segundos no cronômetro!";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,"+120 moedas + Top 10 local","#e4b548");
    addChip(mt,"Ouro ≤ 02:00 · Prata ≤ 03:00");
    const rk=document.createElement("div");rk.className="dRank";
    if(!ch.speedTop.length){rk.textContent="Nenhuma marca registrada ainda. Faça sua primeira corrida!"}
    else ch.speedTop.forEach((it,i)=>{
      const row=document.createElement("div");row.className="dRankRow";
      const med=it.t<=120?"🥇":it.t<=180?"🥈":"🥉";
      row.innerHTML="<span>#"+(i+1)+" "+med+"</span><b class='num'>"+fmtTime(it.t)+"</b>";
      rk.appendChild(row);
    });
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent="INICIAR CORRIDA";
    btn.onclick=()=>startPhase({mode:"speed"});
    ft.appendChild(btn);b.append(rl,mt,rk,ft);
  }

  if(car.children[curChal])car.scrollLeft=car.children[curChal].offsetLeft;
  updateChalNav();
}
$("dPrev").onclick=()=>goChalCard(curChal-1);
$("dNext").onclick=()=>goChalCard(curChal+1);
$("dCar").addEventListener("scroll",()=>{
  const car=$("dCar"),w=car.clientWidth;if(w<40)return;
  const idx=Math.round(car.scrollLeft/(w+12));
  if(idx!==curChal&&idx>=0&&idx<chalCount()){curChal=idx;updateChalNav()}
});
