const TH={
 forest:{g:"#1f3a2c",b1:"#2c4f38",b2:"#172c1d",out:"#0b1411",r:["#2b2418","#73633e","#85744a"],peb:["#5a4d32","#a59465"],amb:["#e9f28a",0,0,12],sw:"linear-gradient(160deg,#2c6b3f,#12261a)"},
 swamp:{g:"#1c3334",b1:"#28474a",b2:"#132426",out:"#091112",r:["#1d1a14","#5b5340","#6d6550"],peb:["#3f3a2c","#8a8266"],amb:["#9dffb0",0.2,-0.1,14],sw:"linear-gradient(160deg,#2f6a66,#0e1f20)"},
 sand:{g:"#8a6f43",b1:"#a08352",b2:"#745c36",out:"#3a2d1a",r:["#3b3226","#9a917f","#b3aa97"],peb:["#6f685a","#d0c8b6"],amb:["#f1ddb0",1.2,0.1,10],sw:"linear-gradient(160deg,#d3a95e,#6b5027)",light:1},
 snow:{g:"#8fa9bd",b1:"#b9cddb",b2:"#7691a6",out:"#2a3a48",r:["#33414d","#6f8190","#8496a5"],peb:["#55636f","#c9d6e0"],amb:["#ffffff",0.3,1.2,26],sw:"linear-gradient(160deg,#cfe2ee,#587289)",light:1},
 lava:{g:"#2a2224",b1:"#3a2c2c",b2:"#1b1517",out:"#0d0909",r:["#0d0909","#4a3a36","#5c4a44"],peb:["#2e2422","#8a6e60"],amb:["#ff9a4a",0.1,-1,18],sw:"linear-gradient(160deg,#e0622a,#241312)"},
 abyss:{g:"#221a38",b1:"#31264f",b2:"#171127",out:"#07050d",r:["#07050d","#4b3f6b","#5d5080"],peb:["#352b52","#9c8fc4"],amb:["#c9a8ff",0.15,-0.3,18],sw:"linear-gradient(160deg,#7a55c7,#140d26)"}
};
const FOES={
 forest:{g:["goblin,nenhum,espada",28],r:["goblin,capuz,adaga",320],b:["orc,chifres,maca",18],boss:["orc,chifres,machado",350]},
 swamp:{g:["morto,nenhum,punhos",95],r:["goblin,capuz,adaga",150],b:["orc,bandana,maca",110],boss:["morto,folhas,foice",120]},
 sand:{g:["goblin,bandana,espada",40],r:["halfling,capuz,adaga",30],b:["orc,elmo,martelo",25],boss:["orc,coroa,machado",45]},
 snow:{g:["orc,capuz,machado",205],r:["goblin,capuz,adaga",215],b:["orc,chifres,martelo",200],boss:["morto,chifres,espada",195]},
 lava:{g:["goblin,chifres,maca",5],r:["goblin,bandana,adaga",20],b:["orc,chifres,machado",0],boss:["orc,coroa,martelo",10]},
 abyss:{g:["morto,capuz,foice",280],r:["morto,bandana,adaga",300],b:["orc,chifres,maca",270],boss:["morto,coroa,foice",290]}
};
const PHASES=[
 {n:"Clareira dos Vaga-lumes",th:"forest",waves:6,hp:1.7,wp:[[1,-1],[1,2],[5,2],[5,5],[1,5],[1,7.45]]},
 {n:"Pântano Sussurrante",th:"swamp",waves:8,hp:2.4,wp:[[5,-1],[5,1],[1,1],[1,4],[4,4],[4,6],[2,6],[2,7.45]]},
 {n:"Ruínas de Areia",th:"sand",waves:8,hp:3.2,wp:[[3,-1],[3,1],[1,1],[1,3],[5,3],[5,5],[2,5],[2,7.45]]},
 {n:"Passo Gelado",th:"snow",waves:10,hp:4,wp:[[0,-1],[0,6],[2,6],[2,1],[4,1],[4,6],[6,6],[6,2.55]]},
 {n:"Forja Vulcânica",th:"lava",waves:10,hp:3.3,wp:[[3,-1],[3,2],[1,2],[1,5],[5,5],[5,2.55]]},
 {n:"Portões do Abismo",th:"abyss",waves:12,hp:5.6,wp:[[1,-1],[1,1],[5,1],[5,3],[1,3],[1,5],[5,5],[5,7.45]]},
 {n:"Fenda Sem Fim",th:"abyss",waves:0,hp:3.6,endless:true,wp:[[3,-1],[3,2],[1,2],[1,5],[5,5],[5,2.55]]}
];
const REALMS=PHASES.slice(0,6);
// Desbloqueio editável de escolas e marcos por reino (índice 0..5 = Reinos 1..6).
// As escolas do Reino 1 já começam liberadas; Reinos 2..6 liberam ao vencer o chefe do reino anterior.
const REALM_UNLOCK=[
  {realm:1,schools:["N","L"],gods:false,legChest:false}, // Reino 1 Floresta
  {realm:2,schools:["S"],gods:false,legChest:false},     // Reino 2 Pântano
  {realm:3,schools:["R","W"],gods:false,legChest:false}, // Reino 3 Deserto (Fase B: + Ar)
  {realm:4,schools:["G","T"],gods:false,legChest:false}, // Reino 4 Neve (Fase B: + Terra)
  {realm:5,schools:["F"],gods:false,legChest:false},     // Reino 5 Vulcão
  {realm:6,schools:[],gods:true,legChest:true}           // Reino 6 Abismo (Deuses nível 5 + Baú Lendário)
];
const SAVE_VER=13; // v13 (14/12/2026): P.cid {b:{...}, obra:null|{id,to,end}, n:{diario,semanal}} (Cidadela da Partilha; prédios começam no estágio 1). · v12 (10/12/2026): P.gd {id:1} (guias e dicas já vistos). Conta antiga com progresso recebe como vistos os guias de sistemas já liberados (guidesMigrate, src/data/guides.js). · v11 (07/12/2026): P.plvRew (último nível do jogador recompensado; Maestria). Saves v10 migram com o nível atual, sem retroativo. · v10 (06/12/2026): P.arch {own:{k:{lv,xp}},sel} (Arquitetos) e P.decks[i].arch. Saves v9 migram: ganham o Arquiteto de Fogo e os das escolas já liberadas no nível 1.
// v9 (06/12/2026): v9 (06/12/2026): P.nick (apelido do ranking) e P.devUsed (conta usou "tudo liberado": fora do ranking). Saves v8 migram com padrão.
// // v8 (03/12/2026): P.pass (Passe da Forja) e P.cos (cosméticos: verso de carta e moldura do nível). Saves v7 migram com padrão.
// v6 (Fase B): escolas Ar (W) e Terra (T). Sem campo novo em P: a liberação sai de REALM_UNLOCK, então quem já venceu o chefe do Reino 2 tem W e quem venceu o do Reino 3 tem T ao carregar; nada é apagado. v5: Escalada (P.esc). v3+: arenas (REALM_UNLOCK); v4: altar de baús (P.altar, P.bag, P.legCtr). Baús guardados em P.chests seguem abrindo na hora
function schoolRealm(sch){
  for(const u of REALM_UNLOCK)if(u.schools&&u.schools.includes(sch))return u.realm;
  return 1;
}
function realmEntryUnlocked(idx){return idx<=0||realmDone(idx-1)}
function unlockedSchools(){
  const set=new Set();
  REALM_UNLOCK.forEach((u,i)=>{
    if(realmEntryUnlocked(i)&&u.schools)for(const s of u.schools)set.add(s);
  });
  // Migração SOMENTE para saves criados antes da atualização de arenas (v < 3)
  if(Array.isArray(P.legacySchools)&&P.legacySchools.length){
    for(const s of P.legacySchools)if(SCH[s])set.add(s);
  }
  return set;
}
function isSchoolUnlocked(sch){return unlockedSchools().has(sch)}
function unlockedBases(){
  const u=unlockedSchools();
  const list=BASES.filter(id=>u.has(C[id].s));
  if(list.length)return list;
  const r1=(REALM_UNLOCK[0]&&REALM_UNLOCK[0].schools)||["N","L"];
  return BASES.filter(id=>r1.includes(C[id].s));
}
function areGodsUnlocked(){
  const idx=REALM_UNLOCK.findIndex(u=>u.gods);
  if(idx>=0&&realmEntryUnlocked(idx))return true;
  return GODS.some(id=>P.found[id]);
}
function isLegChestUnlocked(){
  const idx=REALM_UNLOCK.findIndex(u=>u.legChest);
  return idx<0||realmEntryUnlocked(idx);
}
function fusionUnlockRealm(c){
  if(!c||!c.rec)return 1;
  let best=99;
  for(const k of c.rec.split(" ")){
    const r=Math.max(schoolRealm(k[0]),schoolRealm(k[1]));
    if(r<best)best=r;
  }
  return best===99?1:best;
}
function isFusionUnlocked(c){
  if(!c)return true;
  if(c.tier===1)return isSchoolUnlocked(c.s);
  if(c.tier===5)return areGodsUnlocked();
  const u=unlockedSchools();
  return c.rec.split(" ").some(k=>u.has(k[0])&&u.has(k[1]));
}
