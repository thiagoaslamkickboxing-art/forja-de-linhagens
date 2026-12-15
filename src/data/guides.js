/* ================= Guias da conta nova e dicas de batalha (docs/PLANO_TUTORIAL.md, Etapas 3 e 4) =================
   Só dados. Quem mostra é src/ui/guides.js; o destaque é o COACH (src/services/coach.js).
   O que já foi visto fica em P.gd={id:1} (save v12).

   GUIDES, na ordem de prioridade (no máximo 1 por entrada na tela inicial):
     id     chave em P.gd
     when   ()=>bool: o guia já pode aparecer
     old    ()=>bool: o sistema já estava liberado? (migração v12: conta antiga recebe como visto). Sem old = sempre visto.
     visit  "L"|"P": aparece na 1ª visita a essa aba, e não na entrada
     steps  {title,text,target,voice,pose, tap,done, go, iff}
       target: "#seletor" ou função que devolve o elemento. text pode ser função.
       tap+done: o jogador toca no alvo e o passo avança quando done() for verdade. Sem tap: botão "Entendi".
       go: prepara a tela antes do passo. iff: pula o passo se devolver false.
       voice: public/audio/tutorial/<voice>.mp3. O texto começa pelo que a fala diz.
   As funções só rodam com o jogo aberto, então podem usar globais de arquivos posteriores. */
const guideWins=()=>(P.st&&P.st.wins)||0;
const guideLv=()=>lvlOfXp(P.xp); // não usar plvl(): na migração (save.js) a constante dele ainda não existe
const guideTab=t=>()=>$("home").dataset.tab===t;
const guideTabBtn=t=>'.tabs button[data-t="'+t+'"]';
const guideGoH=v=>{setTab("H");setHView(v)};
// Escola mais nova liberada por reino vencido (para o guia "Nova escola")
function guideNewSchool(){for(let i=REALM_UNLOCK.length-1;i>0;i--)if(realmEntryUnlocked(i)&&REALM_UNLOCK[i].schools.length)return REALM_UNLOCK[i].schools[0];return null}
// Missão pronta para resgatar: "day" | "wk" | "ach" | ""
function guideQuestReady(){return countReadyDaily()?"day":countReadyWeekly()?"wk":countReadyAch()?"ach":""}
const guideVerCard=()=>document.querySelector("#gList .tcgCell:not(.lock) .tcgDots")?.closest(".tcgCell")||document.querySelector("#gList .rslots");
const guidePantheon=()=>[...document.querySelectorAll("#gList h3")].find(h=>h.textContent.includes("Panteão"));

const GUIDES=[
  {id:"g1",when:()=>true,steps:[
    {title:"Nível da conta",target:".lvl",pose:"sorri", // fala_09 fora: diz "dois Nível 4" no nível 6 da conta; o certo é dois Nível 3
      go:()=>{if(typeof closeCidPanel==="function")closeCidPanel();closeRealmMap();setTab("F")},
      text:()=>"Jogar faz sua conta subir de nível e libera fusões: no nível "+FUSE_LV[3]+", dois Nível 2 se unem; no nível "+FUSE_LV[4]+", dois Nível 3."},
    {title:"O Reino",target:"#cidIsle_0",voice:"fala_10",pose:"aponta",tap:1,done:()=>$("rMapOv").classList.contains("on"),
      go:()=>{if(typeof cidCenterOn==="function")cidCenterOn(20,true)},
      text:"Toque na ilha para abrir o mapa."},
    {title:"Primeira fase",target:"#rNodes .mnode.next",voice:"g1_fase",pose:"aponta",tap:1,done:()=>$("pre").classList.contains("on"),
      text:"Comece pela primeira fase. Ela brilha no mapa."},
    {title:"Preparação",target:"#prePlay",pose:"aponta",tap:1,done:()=>!document.body.classList.contains("home"), // voice: "g1_prep" (falta gravar)
      text:"Escolha o deck, depois jogue. O Arquiteto do deck vai junto."}]},
  {id:"cid",when:()=>true,marks:["cid2"],steps:[ // marks: quem vê este já conhece a Cidadela inteira; não precisa do "cid2"
    {title:"A Cidadela",target:"#cidB_forja",pose:"sorri",
      go:()=>{if(typeof closeCidPanel==="function")closeCidPanel();closeRealmMap();setTab("F");if(typeof cidFocusBuilding==="function")cidFocusBuilding("forja",true)},
      text:"Bem-vindo à Cidadela da Partilha! Cada prédio abre uma parte do jogo. Arraste para os lados: à direita ficam os Desafios; à esquerda, os santuários dos Deuses."},
    {title:"Ilhas no horizonte",target:"#cidIsle_0",pose:"aponta",
      go:()=>{if(typeof cidCenterOn==="function")cidCenterOn(20,true)},
      text:"Os reinos flutuam no horizonte. Toque numa ilha para ver as fases ou use JOGAR para ir direto à próxima."}]},
  {id:"cid2",when:()=>typeof CID_P2_ON!=="undefined"&&!!CID_P2_ON,steps:[
    {title:"A Cidadela cresceu",target:"#cidB_forja",pose:"surpreso",
      go:()=>{if(typeof closeCidPanel==="function")closeCidPanel();closeRealmMap();setTab("F");if(typeof cidFocusBuilding==="function")cidFocusBuilding("forja",true)},
      text:"A Cidadela cresceu: arraste para os lados para ver os novos prédios e os santuários."}]},

  {id:"u1",when:()=>realmDone(0),old:()=>realmDone(0),steps:[
    {title:"Nova escola",voice:"u1_escola",pose:"surpreso",go:()=>guideGoH("H"),
      target:()=>{const s=guideNewSchool();return s&&(document.querySelector('#coll .hc[data-sch="'+s+'"]:not(.lock)')||document.querySelector('#coll .hc[data-sch="'+s+'"]'))},
      text:"Uma escola nova se abre: carta grátis e um Arquiteto novo."},
    {title:"Arquiteto novo",target:"#archPane .archTop",pose:"aponta",go:()=>{const s=guideNewSchool();if(s)archView=s;guideGoH("A")},
      text:"Este é o Arquiteto da escola nova. Equipe no deck para ele lutar com você."},
    {title:"Fusões novas",target:"#hGrim",voice:"fala_16",pose:"sorri",go:()=>guideGoH("H"),
      text:"Novas duplas de fusão! O Grimório mostra as receitas."}]},
  {id:"u7",when:()=>realmDone(4),old:()=>realmDone(4),steps:[
    {title:"Os Deuses",target:"#hGrim",voice:"fala_18",pose:"surpreso",go:()=>guideGoH("H"),tap:1,done:()=>$("grim").classList.contains("on"),
      text:"Dois Nível 4 Lendários da dupla certa despertam um Deus. Abra o Grimório."},
    {title:"Panteão",target:guidePantheon,voice:"u7_panteao",pose:"neutro",
      text:()=>"No Panteão, cada Deus dá +"+Math.round(GODB.sch*100)+"% à escola dele, e os oito juntos dão +"+Math.round(GODB.all*100)+"% a todos."}]},
  {id:"u2a",when:()=>guideLv()>=FUSE_LV[3],old:()=>guideLv()>=FUSE_LV[3],steps:[
    {title:"Fusão de Nível 3",target:".lvl",voice:"fala_17",pose:"surpreso",go:()=>setTab("F"),
      text:"Agora dois Nível 2 viram Nível 3."}]},
  {id:"u2b",when:()=>guideLv()>=FUSE_LV[4],old:()=>guideLv()>=FUSE_LV[4],steps:[
    {title:"Fusão de Nível 4",target:".lvl",pose:"surpreso",go:()=>setTab("F"),
      text:"Agora dois Nível 3 viram Nível 4, o mais forte antes dos Deuses."}]},

  {id:"g2",when:()=>guideWins()>=1&&altarList().length>0,steps:[
    {title:"Altar de baús",target:"#altar",voice:"g2_altar",pose:"aponta",go:()=>setTab("F"),
      text:"Baús ganhos vão para o altar e abrem com o tempo. Cada vitória acelera."},
    {title:"Baús prontos",voice:"fala_11",pose:"sorri",go:()=>setTab("B"),iff:()=>CHEST_ORD.some(t=>(P.chests[t]||0)>0),
      target:()=>[...document.querySelectorAll("#chests .secT")].find(e=>e.textContent.includes("Prontos"))?.nextElementSibling,
      text:"Baús prontos abrem na hora. É só tocar em Abrir."}]},
  {id:"g3",when:()=>guideWins()>=1,steps:[
    {title:"Evoluir heróis",target:"#cidB_forja",voice:"g3_evoluir",pose:"aponta",tap:1,
      go:()=>{if(typeof closeCidPanel==="function")closeCidPanel();closeRealmMap();setTab("F");if(typeof cidFocusBuilding==="function")cidFocusBuilding("forja",true)},
      done:()=>($("cidModal")&&$("cidModal").classList.contains("on"))||guideTab("H")(),iff:()=>!guideTab("H")(),
      text:"Cartas e moedas evoluem um herói. Toque na Forja."},
    {title:"Sua coleção",pose:"aponta",tap:1,done:()=>$("hero").classList.contains("on"),
      go:()=>{if(typeof closeCidPanel==="function")closeCidPanel();setTab("H");setHView("H")},
      target:()=>document.querySelector("#coll .hInfo.up")||document.querySelector("#coll .hc:not(.lock) .hInfo"),
      text:"Toque aqui para abrir o herói. A seta ⬆ avisa quando ele pode evoluir."},
    {title:"Evoluir",target:"#heroUp",pose:"sorri",
      text:"Cada nível deixa o herói mais forte, e as fusões herdam a força dos pais."}],
    end:()=>$("hero").classList.remove("on")},
  {id:"g3b",when:()=>guideWins()>=2,steps:[
    {title:"Seu deck",target:"#deck",voice:"g3_deck",pose:"aponta",go:()=>guideGoH("H"),
      text:"Seu deck leva seis heróis. Só eles podem ser invocados na batalha."},
    {title:"Deck automático",target:"#bAutoDeck",voice:"fala_12",pose:"sorri",
      text:"O Deck automático monta um time com as cartas que você tem."},
    {title:"Arquiteto do deck",target:"#dkArch",voice:"g3_arquiteto",pose:"aponta",
      text:"Escolha qual Arquiteto luta com o deck. Toque no selo para trocar."}]},
  {id:"g4",when:()=>foundVerCount()>0,steps:[
    {title:"Grimório",target:"#hGrim",voice:"g4_grimorio",pose:"aponta",tap:1,done:()=>$("grim").classList.contains("on"),go:()=>guideGoH("H"),
      text:"Cada fusão descoberta fica no Grimório. Toque para abrir."},
    {title:"Maestria",target:guideVerCard,voice:"fala_13",pose:"sorri",
      text:()=>"+"+Math.round(MAST.ver*100)+"% de vida e dano por versão: Comum, Rara, Épica, Lendária e Suprema."},
    {title:"Domínio",target:guideVerCard,voice:"fala_14",pose:"surpreso",
      text:()=>"As 5 versões dão mais +"+Math.round(MAST.full*100)+"% e liberam a lore do herói."},
    {title:"Afinidade de escola",target:"#gSub .sbon",voice:"fala_15",pose:"neutro",
      text:()=>"A porcentagem de versões da escola dá até +"+Math.round(AFFIN[AFFIN.length-1][1]*100)+"% para todos dela."}]},
  {id:"g5",when:()=>guideWins()>=2,steps:[
    {title:"Arquitetos",target:'#hSeg [data-hv="A"]',voice:"g5_habilidade",pose:"aponta",tap:1,done:()=>hView==="A"&&guideTab("H")(),
      go:()=>{archView=deckArch();guideGoH("H")},
      text:"Cada Arquiteto tem uma habilidade. Toque para ver os seus."},
    {title:"Ativa e passiva",target:"#archPane .archBoxes",pose:"neutro",
      text:"A ativa você usa na batalha, com a carga cheia. A passiva vale o tempo todo."},
    {title:"Experiência",target:"#archPane .archXp",voice:"g5_xp",pose:"neutro",
      text:()=>"Só ganha experiência quem foi à batalha: "+ARCH_XP.win+" na vitória, "+ARCH_XP.loss+" na derrota."},
    {title:"Evoluir o Arquiteto",target:"#archPane .archUp",pose:"sorri",
      text:"Com a barra cheia e moedas, evolua aqui. Alguns níveis liberam melhorias."}]},

  {id:"u3",when:()=>realmDone(0),old:()=>realmDone(0),steps:[
    {title:"Desafios",target:"#cidB_torre",pose:"aponta",tap:1,
      go:()=>{if(typeof closeCidPanel==="function")closeCidPanel();closeRealmMap();setTab("F");if(typeof cidFocusBuilding==="function")cidFocusBuilding("torre",true)},
      done:()=>($("cidModal")&&$("cidModal").classList.contains("on"))||guideTab("D")(),iff:()=>!guideTab("D")(),
      text:"Os Desafios abriram nos prédios à direita: Torre das Provas, Campo de Treino, Jaula e Quadro do Arauto. Toque na Torre para ver."},
    {title:"Modos de Desafio",target:"#dDots",voice:"u3_desafios",pose:"sorri",
      go:()=>{if(typeof closeCidPanel==="function")closeCidPanel();if(typeof setChalFilter==="function")setChalFilter(null);setTab("D")},
      text:"Cada prédio à direita abre seu desafio, com regras próprias. A Escalada fica no Coliseu."}]},
  {id:"u4",when:()=>escUnlocked(),old:()=>escUnlocked(),steps:[
    {title:"Escalada",target:"#dCar .dCard .dTop",voice:"u4_escalada",pose:"surpreso",
      go:()=>{if(typeof closeCidPanel==="function")closeCidPanel();if(typeof setChalFilter==="function")setChalFilter(["esc"]);setTab("D");goChalCard(0)},
      text:"A Escalada abriu no Coliseu. Até onde você sobe? Vitórias dão Brasões e fazem subir de liga."}]},
  {id:"u5",when:()=>REALMS.some((x,r)=>realmDone(r)&&realmStars(r)>=30),old:()=>REALMS.some((x,r)=>realmDone(r)&&realmStars(r)>=30),steps:[
    {title:"Modo Difícil",target:"#rMapHard",voice:"u5_dificil",pose:"aponta",
      go:()=>{const r=REALMS.findIndex((x,i)=>realmDone(i)&&realmStars(i)>=30);if(r>=0)curRealm=r;setTab("F");openRealmMap()},
      text:"Trinta estrelas. O Modo Difícil te espera: inimigos mais fortes e recompensas em dobro."}],
    end:()=>closeRealmMap()},
  {id:"u6",when:()=>realmDone(5),old:()=>realmDone(5),steps:[
    {title:"Fenda Sem Fim",target:"#cidIsle_6",voice:"u6_fenda",pose:"surpreso",
      go:()=>{if(typeof closeCidPanel==="function")closeCidPanel();closeRealmMap();setTab("F");if(typeof cidCenterOn==="function")cidCenterOn(76,true)},
      text:"A Fenda não tem fim. Bata o seu recorde."}]},
  {id:"g6",when:()=>guideWins()>=1&&!!guideQuestReady(),steps:[
    {title:"Missões",target:guideTabBtn("M"),pose:"aponta",tap:1,done:guideTab("M"),iff:()=>!guideTab("M")(),
      text:"Você cumpriu uma missão. Toque para ver."},
    {title:"Resgatar",voice:"g6_missoes",pose:"sorri",go:()=>{mSub=guideQuestReady()||"day";renderQuests()},
      target:()=>document.querySelector("#quests .btn.go:not([disabled])")||document.querySelector("#quests > *"),
      text:"Missões cumpridas dão recompensa."},
    {title:"Calendário",target:'.mTabs [data-mt="cal"]',pose:"aponta",
      text:"O Calendário premia quem volta todo dia."}]},

  {id:"g7",visit:"L",when:()=>true,steps:[
    {title:"Loja",target:"#shopSpecial",voice:"g7_loja",pose:"sorri",
      text:"Oferta do dia, baús especiais e câmbio. As ofertas mudam à meia-noite."}]},
  {id:"g8",visit:"P",when:()=>true,steps:[
    {title:"Passe da Forja",target:"#tabP .pasXpWrap",voice:"g8_passe",pose:"aponta",
      text:"Jogar faz o Passe subir de nível."},
    {title:"Recompensas",target:"#tabP .pasTrack .pasRow",pose:"sorri",
      text:"Resgate cada nível aqui. A trilha grátis vale para todos."}]}
];

// Dicas de batalha: faixa curta no topo, uma vez cada, só na campanha. Não pausam nem mudam a partida.
// y>1.6: o inimigo já desceu para baixo da faixa, que não o cobre.
// when recebe G só para LER (nunca sortear nem alterar: GDD §14).
const BATTLE_TIPS=[
  {id:"b_chefe",title:"Chefe do Reino",pose:"surpreso",when:g=>g.enemies.some(e=>e.boss&&!e.dead&&e.y>1.6),
    text:"Guarde o Arquiteto para ele e segure a frente."},
  {id:"b_voador",title:"Voadores",pose:"aponta",when:g=>g.enemies.some(e=>e.fly&&!e.dead&&e.y>1.6),
    text:"Eles passam por cima da Vanguarda. Leve quem luta à distância."},
  {id:"b_reacoes",title:"Reação!",voice:"b_reacoes",pose:"surpreso",when:g=>!!g.reactN&&Object.values(g.reactN).some(n=>n>0),
    text:"Escolas diferentes no mesmo alvo causam reações."},
  {id:"b_auras",title:"Auras e armadilhas",voice:"b_auras",pose:"sorri",
    when:g=>g.traps.length>0||g.units.some(u=>!u.minion&&ABIL[u.cls]&&(ABIL[u.cls].trigs||[]).includes("AURA")),
    text:"Auras fortalecem quem está perto. Armadilhas esperam o inimigo."},
  {id:"b_cedo",title:"Sem pressa?",voice:"fala_04",pose:"aponta",when:g=>!g.inWave&&g.wave>=2&&g.nextT>8,
    text:"Começar antes rende Essência."}
];
const BATTLE_TIP_MS=6000,BATTLE_TIP_GAP_MS=9000;

// Migração v12: conta com progresso recebe como vistos os guias de sistemas já liberados e todas as dicas de batalha.
function guidesMigrate(p){
  for(const g of GUIDES){let seen=true;try{seen=g.old?!!g.old():true}catch(e){console.warn("[guias] migração de "+g.id,e)}if(seen)p.gd[g.id]=1}
  for(const t of BATTLE_TIPS)p.gd[t.id]=1;
}
