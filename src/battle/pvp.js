/* ================= PvP — modo de TESTE local contra robôs (06/12/2026) =================
   Antes do servidor (GDD §14/§15): Corrida da semana e Duelo, jogáveis só neste aparelho.
   Liberado pelo código de desenvolvedor (hash em meta/codes.js) → localStorage[PVP_FLAG].
   - Corrida: mesma semente da semana para todos; você e 5 robôs jogam a Fenda ao mesmo tempo (nível nivelado);
     ranking ao vivo; quando você cai, os robôs restantes terminam em segundo plano.
   - Duelo: você e 1 robô jogam lado a lado; a cada PVP.sendEvery abates, um monstro vai para o campo do outro.
     Perde quem tiver a muralha derrubada primeiro.
   Os robôs rodam com o MESMO motor da batalha (step), cada um com seu próprio G, sorteio e cópia de P,
   e com som/interface/recompensas silenciados enquanto rodam. Nada disto entra no save (P);
   o histórico do teste fica em localStorage[PVP_LS]. */
const PVP_FLAG="forja-pvp-teste-on",PVP_LS="forja-pvp-teste";
const PVP={lv:10,raceBots:5,sendEvery:5,sendHp:0.7,sendGap:24,brute:4,maxSteps:60*60*45,trophyWin:30,trophyLoss:20};
const PVP_NAMES=["Lâmina de Quartzo","Corvo do Norte","Maré Rubra","Ferreiro Cego","Dama do Vento","Sentinela 77","Brasa Velha","Runa Torta","Garra de Gelo","Juiz Errante","Monge Calado","Arqueira Sem Nome","Pedra Lenta","Fagulha","Sombra Mansa"];
const PVP_SKILL={
  facil:{n:"Fácil",think:40,arrange:false,meteor:false,keep:14},
  medio:{n:"Médio",think:20,arrange:true,meteor:true,keep:12},
  dificil:{n:"Difícil",think:12,arrange:true,meteor:true,keep:10}
};
let PVPS=null; // estado da partida PvP em andamento (G do jogador fica em G.pvp)

function pvpOn(){try{return localStorage.getItem(PVP_FLAG)==="1"}catch(e){return false}}
function pvpStore(){try{return JSON.parse(localStorage.getItem(PVP_LS)||"{}")||{}}catch(e){return{}}}
function pvpSave(s){try{localStorage.setItem(PVP_LS,JSON.stringify(s))}catch(e){}}
function pvpWeekSeed(){const w=String(weekId());let h=2166136261;for(let i=0;i<w.length;i++){h^=w.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)%1000000}
function pvpRng(seed){let s=(seed|0)^0x9e3779b9;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// Deck do robô: fácil = 6 bases ao acaso; médio/difícil = 2 escolas, 3+3, difícil garante vanguardas.
function pvpDeck(r,skill){
  const bases=BASES.filter(id=>C[id]&&C[id].tier===1);
  const pick=(arr,n)=>{const a=arr.slice(),o=[];while(a.length&&o.length<n)o.push(a.splice(Math.floor(r()*a.length),1)[0]);return o};
  if(skill==="facil")return pick(bases,6);
  const schs=[...new Set(bases.map(id=>C[id].s))],two=pick(schs,2);let d=[];
  for(const s of two){const pool=bases.filter(id=>C[id].s===s);
    if(skill==="dificil"){const v=pool.filter(id=>C[id].role==="V"),o=pool.filter(id=>C[id].role!=="V");d.push(...pick(v,1),...pick(o,2))}
    else d.push(...pick(pool,3))}
  if(d.length<6)d.push(...pick(bases.filter(id=>!d.includes(id)),6-d.length));
  return d.slice(0,6);
}

// ---- contexto silencioso para rodar um robô com o motor da batalha ----
const PVP_MUTE=["sfx","toast","hToast","ui","showGodReveal","playGodVideo","fxDivineFusion","loadRealmEnemies","showLoot","buildBg","resize","placeTip","duckMusic","track","trackWeekSchoolWin","persist","fxClear"];
function pvpMute(on,saved){
  if(on){
    const s={f:{},w:{AUDIO:window.AUDIO,GPUFX:window.GPUFX,TUT:window.TUT},fin:window.finish,fch:window.finishChallenge,sgv:window.shouldPlayGodVid};
    for(const n of PVP_MUTE){s.f[n]=window[n];window[n]=n==="fxDivineFusion"?()=>false:()=>{}}
    window.finish=function(){G.over=true};window.finishChallenge=window.finish;window.shouldPlayGodVid=()=>false;
    window.AUDIO=undefined;window.GPUFX=undefined;window.TUT=undefined;
    return s;
  }
  for(const n of PVP_MUTE)window[n]=saved.f[n];
  window.finish=saved.fin;window.finishChallenge=saved.fch;window.shouldPlayGodVid=saved.sgv;
  window.AUDIO=saved.w.AUDIO;window.GPUFX=saved.w.GPUFX;window.TUT=saved.w.TUT;
}
// Roda fn com G/sorteio/P do robô o; restaura tudo do jogador mesmo se der erro.
function pvpWith(o,fn,muted){
  const pg=G,pr=MRNG_S,pp=P,ps=sel,pd=drag,pa=selAutoHide,sv=muted?null:pvpMute(true);
  G=o.g;MRNG_S=o.r;P=o.P;
  try{fn()}catch(e){warnOnce("pvp:"+(e&&e.message),"PvP (robô): "+e);o.err=1;if(o.g)o.g.over=true}
  finally{o.r=MRNG_S;G=pg;MRNG_S=pr;P=pp;sel=ps;drag=pd;selAutoHide=pa;if(sv)pvpMute(false,sv)}
}

function pvpNewBot(name,skill,deck,seed,mode,sandboxP,arch){
  const o={name,skill,deck,g:null,r:0,P:sandboxP,sentOut:0,recv:0,q:[],qT:0,kAcc:0,done:false};
  pvpWith(o,()=>{
    G=fresh({endless:true,seed,pvp:{mode,bot:true},...(arch||{})});G.rec=null;G.deck=deck.slice();
    addUnit(deck[0],1,0);if(deck[1])addUnit(deck[1],3,1);
    G.maxUnits=G.units.length;for(const u of G.units)u.pop=0;
    G.next=genWave(G.wave);G.nextT=prepDurationFor(G.wave);
    o.g=G;
  });
  return o;
}

// Política do robô (mesma ideia do tools/bot/bot.js): funde com a grade cheia, invoca com ouro, arruma a frente
// na preparação, usa o Arquiteto (os de alvo no maior aglomerado).
function pvpBotThink(o){
  const S=PVP_SKILL[o.skill]||PVP_SKILL.medio,real=()=>G.units.filter(u=>!u.minion);
  const tryFuse=()=>{for(let k=0;k<20;k++){
    if(!(freeCells().length===0||real().length>S.keep)||real().length<=LANES+1)return;
    const us=real().filter(u=>C[u.cls].tier<5);let best=null,bs=-1;
    for(let i=0;i<us.length;i++)for(let j=i+1;j<us.length;j++){const a=us[i],b=us[j];if(C[a.cls].tier!==C[b.cls].tier||fusionOf(a,b).err)continue;
      const s=C[a.cls].tier*100+(RAR_V[a.rar]||0)+(RAR_V[b.rar]||0);if(s>bs){bs=s;best=[a,b]}}
    if(!best)return;
    let[fa,fb]=best;
    if(typeof fusionFamily==="function"&&C[fa.cls].tier<4){
      const rest=real().filter(u=>u!==fa&&u!==fb),diN=rest.filter(u=>FAMILY[u.cls]==="di").length,frN=rest.filter(u=>FAMILY[u.cls]==="fr").length;
      const want=diN<LANES?"di":(frN<LANES?"fr":null);
      if(want&&fusionFamily(fa,fb)!==want&&fusionFamily(fb,fa)===want)[fa,fb]=[fb,fa];
    }
    fuse(fa,fb);}};
  tryFuse();
  let g2=0;while(G.gold>=cost()&&freeCells().length&&g2++<20){summon();tryFuse()}
  if(!G.inWave&&S.arrange){
    const us=real().sort((a,b)=>((C[b.cls].role==="V")-(C[a.cls].role==="V"))||(b.mhp-a.mhp));
    const cells=[];for(let r=0;r<FROWS;r++)for(let c=0;c<LANES;c++)if(!(G.blocked&&G.blocked.has(c)))cells.push([c,r]);
    for(const m of G.units.filter(u=>u.minion))vanishMinion(m);G.units=G.units.filter(u=>!u.minion);
    us.forEach((u,i)=>{if(cells[i])place(u,cells[i][0],cells[i][1])});recalc();
  }
  if(G.inWave&&G.enemies.length){
    if(!G.noArch&&G.mana>=100&&G.arch){
      const A=ARCH[G.arch.k];
      if(A&&!A.aim){if(G.arch.k!=="L"||real().some(u=>u.down||u.hp<u.mhp*0.5))archCast(0,0)}
      else{let best=null,bn=-1;
        if(S.meteor){for(const e of G.enemies){const n=G.enemies.filter(q=>dhyp(q.x-e.x,q.y-e.y)<=1.4).length+(e.boss?2:0);if(n>bn){bn=n;best=e}}}
        else best=G.enemies[0];
        if(best)archCast(best.x,best.y);}
    }
  }
}

// ---- envios do duelo ----
function pvpCollectSends(g,from,to){ // abates próprios (sem contar monstros recebidos) viram envios
  const k=(g.kills||0)-(g.pvpSentK||0),nw=Math.floor(k/PVP.sendEvery)-(from.kAcc||0);
  for(let i=0;i<nw;i++){from.kAcc=(from.kAcc||0)+1;from.sentOut++;to.q.push(from.kAcc%PVP.brute===0?"b":"r")}
}
// Envios recebidos durante uma onda chegam no começo da PRÓXIMA onda (lote), um a cada PVP.sendGap passos.
// Assim os envios não prendem ninguém numa onda sem fim (testado: liberar na hora travava o jogador mais fraco).
function pvpRelease(o){ // dentro do contexto de quem recebe
  if(G.inWave&&!o.wasIn)o.batch=o.q.length;o.wasIn=G.inWave;
  if(!o.batch||!o.q.length||!G.inWave||G.over)return;
  if((o.qT=(o.qT||0)-1)>0)return;o.qT=PVP.sendGap;
  o.batch--;const k=o.q.shift(),col=Math.floor(rnd()*LANES),en=spawn(k,col);
  en.hp*=PVP.sendHp;en.max=en.hp;en.sent=true;en.gold=1;o.recv++;
  G.floats.push({x:col,y:0.2,t:1.1,txt:"⚔ envio",col:"#ff7a5c"});
}

// ---- partida ----
function pvpStart(mode,skill){
  if(!P.deck||P.deck.length<2){sfx("no");hToast("Monte um deck com pelo menos 2 heróis para o PvP.");return}
  const seed=mode==="race"?pvpWeekSeed():Math.floor(Math.random()*1e6);
  pvpCloseMenu();
  startPhase({endless:true,seed,pvp:{mode}});
  if(!G)return;
  const sandbox=JSON.parse(JSON.stringify(P));sandbox.tut=1;
  const r=pvpRng(seed*7+(mode==="race"?1:Date.now()%997));
  const names=PVP_NAMES.slice(),myLv=G.arch?G.arch.lv:1;
  // Arquiteto do robô: sorteado, no mesmo nível do Arquiteto do jogador (sem nivelar; decisão do Thiago)
  const bA=()=>({arch:ARCH_ORD[Math.floor(r()*ARCH_ORD.length)],archLv:myLv});const nm=()=>names.splice(Math.floor(r()*names.length),1)[0];
  const bots=[];
  if(mode==="race"){const sk=["facil","medio","medio","dificil","dificil"];for(let i=0;i<PVP.raceBots;i++){const s=sk[i%sk.length];{const dk=pvpDeck(r,s);bots.push(pvpNewBot(nm(),s,dk,seed,mode,sandbox,bA()))}}}
  else{const dk=pvpDeck(r,skill||"medio");bots.push(pvpNewBot(nm(),skill||"medio",dk,seed,mode,sandbox,bA()))}
  PVPS={mode,seed,bots,me:{q:[],qT:0,kAcc:0,sentOut:0,recv:0},lastStep:G.stepN||0,hudT:0,ended:false,skill:skill||null};
  pvpHud(true);
  toast(mode==="race"?"Corrida da semana":"Duelo",mode==="race"?"Mesmas ondas para todos · nível "+PVP.lv:"Cada "+PVP.sendEvery+" abates mandam um monstro ao adversário");
}
// Chamado pelo laço (core/loop.js) depois dos passos do jogador: avança os robôs o mesmo número de passos.
function pvpTick(){
  if(!PVPS||!G||!G.pvp||PVPS.ended)return;
  const d=(G.stepN||0)-PVPS.lastStep;PVPS.lastStep=G.stepN||0;
  if(d>0){
    const sv=pvpMute(true);
    try{
      for(const o of PVPS.bots){if(o.done)continue;
        pvpWith(o,()=>{for(let i=0;i<d&&!G.over;i++){
          if(G.stepN%(PVP_SKILL[o.skill]||PVP_SKILL.medio).think===0)pvpBotThink(o);
          if(PVPS.mode==="duel")pvpRelease(o);
          step(STEP_DT);
        }},true);
        if(o.g.over||o.g.stepN>PVP.maxSteps){o.done=true;o.endWave=o.g.wave;o.endStep=o.g.stepN}
      }
    }finally{pvpMute(false,sv)}
    if(PVPS.mode==="duel"){
      const o=PVPS.bots[0];
      pvpCollectSends(G,PVPS.me,o);pvpCollectSends(o.g,o,PVPS.me);
      for(let i=0;i<d;i++)pvpRelease(PVPS.me);
      if(o.done&&!G.over){G.over=true;pvpEnd(true)}
    }
  }
  if((PVPS.hudT=(PVPS.hudT||0)-1)<=0){PVPS.hudT=10;pvpHud()}
}
// O jogador caiu (finish interceptado em battle/finish.js).
function pvpPlayerDown(){
  if(!PVPS||PVPS.ended)return;
  PVPS.meEnd={wave:G.wave,step:G.stepN};
  if(PVPS.mode==="duel"){pvpEnd(false);return}
  pvpEnd(null); // corrida: mostra o painel e termina os robôs em segundo plano
}
function pvpRaceRows(){
  const rows=PVPS.bots.map(o=>({name:o.name,skill:o.skill,wave:o.done?o.endWave:o.g.wave,step:o.done?o.endStep:o.g.stepN,alive:!o.done,lives:o.g.lives,max:o.g.maxLives}));
  const me=PVPS.meEnd||{wave:G?G.wave:1,step:G?G.stepN:0};
  rows.push({name:"Você",me:true,wave:me.wave,step:me.step,alive:!PVPS.meEnd,lives:G?G.lives:0,max:G?G.maxLives:100});
  rows.sort((a,b)=>(b.wave-a.wave)||(b.step-a.step));
  return rows;
}

// ---- interface ----
function pvpHud(create){
  let h=$("pvpHud");
  if(!h){h=document.createElement("div");h.id="pvpHud";const st=$("stage");if(st)st.appendChild(h);else return}
  if(!PVPS||!G||!G.pvp){h.hidden=true;return}
  h.hidden=false;h.textContent="";
  let top=6;for(const id of ["linBar","prepBar"]){const e=$(id);if(e&&e.offsetParent&&e.offsetHeight&&getComputedStyle(e).display!=="none")top=Math.max(top,e.offsetTop+e.offsetHeight+6)}
  h.style.top=top+"px";
  if(PVPS.mode==="race"){
    const t=document.createElement("div");t.className="pvT";t.textContent="Corrida da semana";h.appendChild(t);
    pvpRaceRows().forEach((r,i)=>{const d=document.createElement("div");d.className="pvR"+(r.me?" me":"")+(r.alive?"":" out");
      const pct=r.alive?Math.max(0,Math.min(100,r.lives/(r.max||100)*100)):0;
      d.innerHTML='<b>'+(i+1)+'º</b><span class="pvN"></span><span class="pvW">'+(r.alive?"onda "+r.wave:"caiu "+r.wave)+'</span><i style="width:'+pct.toFixed(0)+'%"></i>';
      d.querySelector(".pvN").textContent=r.name;h.appendChild(d)});
  }else{
    const o=PVPS.bots[0];if(!o)return;
    const pct=Math.max(0,Math.min(100,o.g.lives/(o.g.maxLives||100)*100));
    h.innerHTML='<div class="pvT">Duelo · <span class="pvN"></span></div>'+
      '<div class="pvBar"><i style="width:'+pct.toFixed(0)+'%"></i><em>'+Math.ceil(o.g.lives)+'</em></div>'+
      '<div class="pvL">Onda '+o.g.wave+' · '+o.g.units.filter(u=>!u.minion).length+' heróis</div>'+
      '<div class="pvL">⚔ você mandou <b>'+PVPS.me.sentOut+'</b> · recebeu <b>'+PVPS.me.recv+'</b>'+'</div>'+(PVPS.me.q.length?'<div class="pvL pvIn">'+PVPS.me.q.length+' monstro(s) chegam na sua próxima onda</div>':'')+
      '<div class="pvL dim">próximo envio em '+(PVP.sendEvery-((G.kills-(G.pvpSentK||0))%PVP.sendEvery))+' abates</div>';
    h.querySelector(".pvN").textContent=o.name+" ("+PVP_SKILL[o.skill].n+")";
  }
}
function pvpSheet(id){
  let s=$(id);if(s)return s;
  s=document.createElement("div");s.className="sheet pvpSheet";s.id=id;s.innerHTML='<div class="panel"></div>';document.body.appendChild(s);return s;
}
function pvpEnd(won){
  PVPS.ended=PVPS.mode==="duel";
  const s=pvpSheet("pvpOver"),p=s.querySelector(".panel");s.classList.add("on");
  const st=pvpStore();
  const btns=()=>{const b=document.createElement("div");b.className="oBtns";
    const ex=document.createElement("button");ex.className="btn";ex.textContent="Sair";ex.onclick=()=>{s.classList.remove("on");pvpQuit()};
    const ag=document.createElement("button");ag.className="btn go";ag.textContent="Jogar de novo";const m=PVPS.mode,k=PVPS.skill;ag.onclick=()=>{s.classList.remove("on");pvpQuit(true);pvpStart(m,k)};
    b.append(ex,ag);return b};
  if(PVPS.mode==="duel"){
    const o=PVPS.bots[0];st.duel=st.duel||{w:0,l:0,tr:0};
    if(won){st.duel.w++;st.duel.tr+=PVP.trophyWin}else{st.duel.l++;st.duel.tr=Math.max(0,st.duel.tr-PVP.trophyLoss)}pvpSave(st);
    p.innerHTML='<header><h2>'+(won?"Vitória!":"Derrota")+'</h2></header><p class="pvTxt"></p><div class="pvTab"></div>';
    p.querySelector(".pvTxt").textContent=won?(o.name+" caiu na onda "+o.g.wave+". Você estava na onda "+G.wave+"."):("Sua muralha caiu na onda "+G.wave+". "+o.name+" seguia na onda "+o.g.wave+".");
    p.querySelector(".pvTab").innerHTML='<div>Envios feitos: <b>'+PVPS.me.sentOut+'</b> · recebidos: <b>'+PVPS.me.recv+'</b></div><div>Troféus (teste): <b>'+st.duel.tr+'</b> ('+(won?"+"+PVP.trophyWin:"−"+PVP.trophyLoss)+') · '+st.duel.w+'V '+st.duel.l+'D</div>';
    p.appendChild(btns());sfx(won?"win":"lose");return;
  }
  // corrida: termina os robôs restantes em fatias
  p.innerHTML='<header><h2>Corrida da semana</h2></header><p class="pvTxt">Calculando a corrida dos adversários…</p><div class="pvTab"></div>';
  const tab=p.querySelector(".pvTab"),txt=p.querySelector(".pvTxt");
  const draw=(final)=>{tab.textContent="";pvpRaceRows().forEach((r,i)=>{const d=document.createElement("div");d.className="pvRow"+(r.me?" me":"");
    d.innerHTML='<b>'+(i+1)+'º</b><span></span><em>'+(r.alive?"onda "+r.wave+"…":"onda "+r.wave)+'</em>';d.querySelector("span").textContent=r.name+(r.skill?" · "+PVP_SKILL[r.skill].n:"");tab.appendChild(d)});
    if(final){const pos=pvpRaceRows().findIndex(r=>r.me)+1;st.race=st.race||{};const wk=weekId();if(!st.race[wk]||PVPS.meEnd.wave>st.race[wk])st.race[wk]=PVPS.meEnd.wave;pvpSave(st);
      txt.textContent="Você ficou em "+pos+"º de "+(PVPS.bots.length+1)+", caindo na onda "+PVPS.meEnd.wave+". Seu melhor nesta semana: onda "+st.race[wk]+". Semente da semana: "+PVPS.seed+".";p.appendChild(btns());PVPS.ended=true;pvpHud()}};
  draw(false);
  const work=()=>{if(!PVPS||PVPS.ended)return;const t0=performance.now();const sv=pvpMute(true);
    try{while(performance.now()-t0<14){const o=PVPS.bots.find(b=>!b.done);if(!o)break;
      pvpWith(o,()=>{for(let i=0;i<120&&!G.over;i++){if(G.stepN%(PVP_SKILL[o.skill]||PVP_SKILL.medio).think===0)pvpBotThink(o);step(STEP_DT)}},true);
      if(o.g.over||o.g.stepN>PVP.maxSteps){o.done=true;o.endWave=o.g.wave;o.endStep=o.g.stepN}}}finally{pvpMute(false,sv)}
    const left=PVPS.bots.filter(b=>!b.done).length;draw(!left);if(left){txt.textContent="Calculando a corrida dos adversários… ("+left+" ainda jogando)";setTimeout(work,16)}};
  setTimeout(work,30);
}
function pvpQuit(keepMenu){PVPS=null;const h=$("pvpHud");if(h)h.hidden=true;if(!keepMenu)goHome()}

function pvpCloseMenu(){const s=$("pvpMenu");if(s)s.classList.remove("on")}
function openPvpMenu(){
  const s=pvpSheet("pvpMenu"),p=s.querySelector(".panel"),st=pvpStore(),wk=weekId();
  const dl=st.duel||{w:0,l:0,tr:0},rb=st.race&&st.race[wk];
  p.innerHTML='<header><h2>PvP · teste</h2><button class="x" aria-label="Fechar">✕</button></header>'+
    '<p class="pvTxt">Adversários são robôs rodando neste aparelho. Todos os heróis valem nível '+PVP.lv+' (mais a diferença da raridade). Sem recompensas e sem mexer no seu save.</p>'+
    '<div class="pvCard"><h3>🏁 Corrida da semana</h3><p>As mesmas ondas da Fenda para todos nesta semana. Você corre ao vivo contra 5 robôs; ganha quem chegar mais longe.</p><p class="dim">'+(rb?"Seu melhor nesta semana: onda "+rb:"Ainda sem corrida nesta semana")+'</p><button class="btn go" id="pvRace">Correr</button></div>'+
    '<div class="pvCard"><h3>⚔ Duelo</h3><p>Você e um robô, lado a lado. A cada '+PVP.sendEvery+' inimigos derrotados, um monstro vai para o campo do outro (contorno vermelho). Perde quem tiver a muralha derrubada primeiro.</p><p class="dim">Troféus: '+dl.tr+' · '+dl.w+'V '+dl.l+'D</p><div class="pvBtns"><button class="btn" data-k="facil">Fácil</button><button class="btn" data-k="medio">Médio</button><button class="btn go" data-k="dificil">Difícil</button></div></div>'+
    '<div class="pvBtns"><button class="btn" id="pvFenda">Fenda Sem Fim (normal)</button></div>';
  p.querySelector(".x").onclick=pvpCloseMenu;
  p.querySelector("#pvRace").onclick=()=>pvpStart("race");
  p.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>pvpStart("duel",b.dataset.k));
  p.querySelector("#pvFenda").onclick=()=>{pvpCloseMenu();startPhase({endless:true})};
  s.classList.add("on");
}
