/* ================= Cidadela da Partilha: dados (GDD / PLANO_CIDADELA.md) ================= */
// Nenhum prédio dá poder nem conveniência na batalha: obra muda a arte e paga um baú.
// Valores de economia (req.vals, cost, minutes, chest): Fase 1 calibrada em 15/12/2026 com tools/econ-sim.js
// (CID=1 CIDPRI=save: o jogador guarda moedas para a obra). Resultado: nível médio dos heróis cai no máximo 0,06
// (casual/médio/intenso, dias 30/60/120) contra o jogo sem Cidadela. O sim não modela foundVer nem escLg:
// os requisitos da Biblioteca [10,40,100] e do Coliseu [2,4,7] são HIPÓTESE, a revisar com dados reais.
// Fase 2: null até ser calibrada junto com o código dela.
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
    desc:"Arena dos desafios, da Escalada e das provas da Cidadela.",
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
    req:{kind:"archs",vals:[null,null,null]},
    cost:[null,null,null],minutes:[null,null,null],chest:[null,null,null],
    x:61,y:49,depth:"back",scale:0.78
  },
  torre:{
    id:"torre",n:"Torre das Provas",phase:2,opens:"D:weekly",ico:"nav_desafios",
    desc:"Três andares do desafio semanal.",
    req:{kind:"semanal",vals:[null,null,null]},
    cost:[null,null,null],minutes:[null,null,null],chest:[null,null,null],
    x:83,y:48,depth:"back",scale:0.62,
    g:{x:78.7,y:17,w:0.26} // lote reservado para a Fase 2
  },
  treino:{
    id:"treino",n:"Campo de Treino",phase:2,opens:"D:treino",ico:"ico_espada",
    desc:"Quebra-cabeças, Deck Emprestado, Sem Margem e Contra o Tempo.",
    req:{kind:"treino",vals:[null,null,null]},
    cost:[null,null,null],minutes:[null,null,null],chest:[null,null,null],
    x:82,y:66,depth:"mid",scale:0.76
  },
  jaula:{
    id:"jaula",n:"Jaula dos Chefes",phase:2,opens:"D:boss",ico:"ico_caveira",
    desc:"Caça ao Chefe semanal.",
    req:{kind:"bosses",vals:[null,null,null]},
    cost:[null,null,null],minutes:[null,null,null],chest:[null,null,null],
    x:13,y:63,depth:"mid",scale:0.76
  },
  arauto:{
    id:"arauto",n:"Quadro do Arauto",phase:2,opens:"D:daily",ico:"ico_pergaminho",
    desc:"Mural com o desafio diário.",
    req:{kind:"diario",vals:[null,null,null]},
    cost:[null,null,null],minutes:[null,null,null],chest:[null,null,null],
    x:38,y:67,depth:"mid",scale:0.64
  },
  gloria:{
    id:"gloria",n:"Salão da Glória",phase:2,opens:"profile",ico:"ico_trofeu",
    desc:"Perfil do jogador e ranking da Cidadela.",
    req:{kind:"maxHeroLv",vals:[null,null,null]},
    cost:[null,null,null],minutes:[null,null,null],chest:[null,null,null],
    x:64,y:66,depth:"mid",scale:0.78
  }
};
const CID_ORDER=Object.keys(CID_B);
const CID_PHASE1=CID_ORDER.filter(id=>CID_B[id].phase===1);

function makeBlankCid(){
  const b={};for(const id of CID_ORDER)b[id]=1;
  return{b,obra:null,n:{diario:0,semanal:0}};
}
