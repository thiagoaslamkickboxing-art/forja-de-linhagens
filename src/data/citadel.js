/* ================= Cidadela da Partilha: dados (GDD / PLANO_CIDADELA.md) ================= */
// Nenhum prédio dá poder nem conveniência na batalha: obra muda a arte e paga um baú.
// Valores de economia (req.vals, cost, minutes, chest): Fase 1 calibrada em 15/12/2026 com tools/econ-sim.js
// (CID=1 CIDPRI=save: o jogador guarda moedas para a obra). Resultado: nível médio dos heróis cai no máximo 0,06
// (casual/médio/intenso, dias 30/60/120) contra o jogo sem Cidadela. O sim não modela foundVer nem escLg:
// os requisitos da Biblioteca [10,40,100] e do Coliseu [2,4,7] são HIPÓTESE, a revisar com dados reais.
// Fase 2 calibrada em 15/12/2026 no mesmo sim, com os 11 prédios: custos menores [100,300,800] para o total não pesar
// mais que 0,08 nível médio. HIPÓTESE (o sim não modela): Treino [3,10,20] e Jaula [1,3,5]. Glória [5,7,9] usa o maior
// herói, que no sim sobe devagar (o sim evolui sempre o herói mais fraco); no jogo deve chegar antes.
const WALL_STAGE={1:"pedra",2:"reforcada",3:"atual",4:"runas"};
const CID_SPEEDUP_MIN=typeof WIN_SPEEDUP_MIN!=="undefined"?WIN_SPEEDUP_MIN:15;
const CID_GEM_PER_MIN=typeof GEM_PER_MIN!=="undefined"?GEM_PER_MIN:0.5;
// Tabela de teste ativa SOMENTE com o modo desenvolvedor ligado (nunca para jogador comum).
const CID_DEV={cost:1,minutes:1,chest:"m"};

const CID_B={
  forja:{
    id:"forja",n:"A Forja",phase:1,opens:"H",ico:"nav_herois",
    desc:"A primeira bigorna da Cidadela. Gerencie seus heróis, decks e Arquitetos.",
    req:{kind:"heroesLv",lv:5,vals:[8,25,45]},
    cost:[200,600,1500],minutes:[60,240,720],chest:["p","o","o"],
    x:50,y:58,depth:"mid",scale:1.08,
    g:{x:75.4,y:36.5,w:0.46} // lote do planalto (chao_alto.webp, % da imagem; w = fração da largura do planalto)
  },
  mercado:{
    id:"mercado",n:"Mercado da Partilha",phase:1,opens:"L",ico:"nav_loja",
    desc:"Barracas das escolas com cartas diárias, baús e ofertas.",
    req:{kind:"plvl",vals:[8,20,40]},
    cost:[200,600,1500],minutes:[60,240,720],chest:["p","o","o"],
    x:24,y:62,depth:"mid",scale:0.86,
    g:{x:24,y:27.5,w:0.38}
  },
  biblio:{
    id:"biblio",n:"Biblioteca do Grimório",phase:1,opens:"grim",ico:"ico_grimorio",
    desc:"As estantes guardam todas as linhagens e versões descobertas.",
    req:{kind:"foundVer",vals:[10,40,100]},
    cost:[200,600,1500],minutes:[60,240,720],chest:["p","o","o"],
    x:34,y:44,depth:"back",scale:0.62,
    g:{x:21.8,y:8.5,w:0.25}
  },
  coliseu:{
    id:"coliseu",n:"Coliseu das Forjas",phase:1,opens:"D",ico:"nav_desafios",
    desc:"Arena da Escalada: suba de liga e ganhe Brasões.",
    req:{kind:"escLg",vals:[2,4,7]},
    cost:[200,600,1500],minutes:[60,240,720],chest:["p","o","o"],
    x:72,y:47,depth:"back",scale:0.90,
    g:{x:79,y:8,w:0.29}
  },
  muralha:{
    id:"muralha",n:"Muralha da Cidadela",phase:1,opens:"muralha",ico:"ico_escudo",
    desc:"A segunda muralha. Cada estágio muda a aparência da muralha na batalha.",
    req:{kind:"stars",vals:[30,90,170]},
    cost:[200,600,1500],minutes:[60,240,720],chest:["p","o","o"],
    x:50,y:74,depth:"front",scale:1.0,
    g:{x:42,y:47,w:0.52}
  },
  // Fase 2 (phase:2 — não aparecem na cena da Fase 1, nem como ruína)
  tronos:{
    id:"tronos",n:"Salão dos Nove Tronos",phase:2,opens:"arch",ico:"ico_coroa",
    desc:"Oito tronos dos Arquitetos e o nono trono rachado.",
    req:{kind:"archs",vals:[4,6,8]},
    cost:[100,300,800],minutes:[60,240,720],chest:["p","o","o"],
    x:61,y:49,depth:"back",scale:0.78
  },
  torre:{
    id:"torre",n:"Torre das Provas",phase:2,opens:"D:weekly",ico:"nav_desafios",
    desc:"Três andares do desafio semanal.",
    req:{kind:"semanal",vals:[1,4,10]},
    cost:[100,300,800],minutes:[60,240,720],chest:["p","o","o"],
    x:83,y:48,depth:"back",scale:0.62,
    g:{x:78.7,y:17,w:0.26} // lote reservado para a Fase 2
  },
  treino:{
    id:"treino",n:"Campo de Treino",phase:2,opens:"D:treino",ico:"ico_espada",
    desc:"Quebra-cabeças, Deck Emprestado, Sem Margem e Contra o Tempo.",
    req:{kind:"treino",vals:[3,10,20]},
    cost:[100,300,800],minutes:[60,240,720],chest:["p","o","o"],
    x:82,y:66,depth:"mid",scale:0.76
  },
  jaula:{
    id:"jaula",n:"Jaula dos Chefes",phase:2,opens:"D:boss",ico:"ico_caveira",
    desc:"Caça ao Chefe semanal.",
    req:{kind:"bosses",vals:[1,3,5]},
    cost:[100,300,800],minutes:[60,240,720],chest:["p","o","o"],
    x:13,y:63,depth:"mid",scale:0.76
  },
  arauto:{
    id:"arauto",n:"Quadro do Arauto",phase:2,opens:"D:daily",ico:"ico_pergaminho",
    desc:"Mural com o desafio diário.",
    req:{kind:"diario",vals:[5,20,50]},
    cost:[100,300,800],minutes:[60,240,720],chest:["p","o","o"],
    x:38,y:67,depth:"mid",scale:0.64
  },
  gloria:{
    id:"gloria",n:"Salão da Glória",phase:2,opens:"profile",ico:"ico_trofeu",
    desc:"Perfil do jogador e ranking da Cidadela.",
    req:{kind:"maxHeroLv",vals:[5,7,9]},
    cost:[100,300,800],minutes:[60,240,720],chest:["p","o","o"],
    x:64,y:66,depth:"mid",scale:0.78
  }
};
const CID_ORDER=Object.keys(CID_B);
const CID_PHASE1=CID_ORDER.filter(id=>CID_B[id].phase===1);

// ---- Layout da Fase 2 (15/12/2026) ----
// Com a Fase 2 ligada, a cena tem 3 planaltos lado a lado: o original no meio (p:0) e uma cópia espelhada de cada lado
// (p:-1 esquerda, p:1 direita; as cópias emendam sem costura porque são o espelho da borda). Os lotes g{x,y,w} são em %
// do planalto onde o prédio está, já na imagem como aparece na tela (espelhada nos lados). w = fração da largura de UM planalto.
// Direita: bairro dos Desafios, ao lado do Coliseu. Esquerda: Salões e santuários.
// Fase 2 ligada: 3 planaltos lado a lado (11 prédios + 8 santuários).
const CID_P2_ON=true;
const CID_PLATES=CID_P2_ON?3:1;
// Os lotes dos lados são o espelho (100 - x) dos lotes do original: biblio→(78,8.5), coliseu→(21,8), torre→(21,17),
// mercado→(76,27.5), forja→(24.6,36.5); e os de baixo (78,53), (25,53), (24,66), (74,64).
const CID_P2_LOTS={
  tronos:{p:-1,x:24.6,y:36.5,w:0.44},
  // 15/12: o Coliseu (baixo) ficava atrás da Torre (alta). Coliseu vem para o lote da frente; a Torre vai para a direita.
  coliseu:{p:0, x:78.7,y:17,w:0.32},
  torre: {p:1, x:78,y:53,w:0.26},
  gloria:{p:1, x:78,y:8.5,w:0.32},
  jaula: {p:1, x:21,y:8,w:0.30},
  arauto:{p:1, x:76,y:27.5,w:0.30},
  treino:{p:1, x:24.6,y:36.5,w:0.44}
};
if(CID_P2_ON)for(const id in CID_P2_LOTS)CID_B[id].g=CID_P2_LOTS[id];
const CID_SCENE=CID_ORDER.filter(id=>CID_B[id].phase===1||CID_P2_ON);
// Santuários (8, um por escola): estágio pela Afinidade (Etapa 6, ainda não feita); aqui só o lugar na cena.
const CID_SAN_ORDER=["F","G","L","N","R","S","T","W"];
// Todos no planalto da esquerda, em volta do Salão dos Nove Tronos (os Deuses e os Arquitetos lado a lado).
const CID_SAN_LOTS={
  F:{p:-1,x:78,y:8.5,w:0.32}, G:{p:-1,x:21,y:8,w:0.32},
  L:{p:-1,x:21,y:18,w:0.32},  N:{p:-1,x:76,y:27.5,w:0.32},
  R:{p:-1,x:78,y:53,w:0.32},  S:{p:-1,x:25,y:53,w:0.32},
  T:{p:-1,x:24,y:66,w:0.32},  W:{p:-1,x:74,y:64,w:0.32}
};

function makeBlankCid(){
  const b={};for(const id of CID_ORDER)b[id]=1;
  return{b,obra:null,n:{diario:0,semanal:0}};
}
