/* ================= montador de deck inteligente — tabelas editáveis ================= */
// Pesos base da pontuação do montador (estimativas iniciais; calibrados na Etapa 4 pelo bot DET=1).
const AUTODECK_W={
  power:6.0,        // poder normalizado do deck (calibrado no bot DET=1, Etapa 4)
  catPowMul:0.45,   // fator de poder efetivo de catalisador quando catAsSupport está ligado
  pairs:10,         // qualidade das duplas de escolas e fusões alcançáveis em RES
  reactions:12,     // reações garantidas (dupla presente + efeitos necessários)
  lineage:10,       // linhagens ativas (limiares 2/3/4)
  covAoe:18,        // cobertura: dano em área
  covAntiair:20,    // cobertura: resposta a voadores
  covFront:16,      // cobertura: Vanguarda na linha de frente
  covHeal:20,       // cobertura: cura / escudo / barreira
  covBoss:16,       // cobertura: dano concentrado / execução / marca contra chefe
  covFamily:20,     // cobertura de família: valor de cada herói à distância (FAMILY "di") até famDistMin (bot DET=1: R2s10 50%→70%)
  famDistMin:3,     // quantos heróis à distância o deck deve ter (o alvo da fusão decide a família)
  soloPen:6,        // penalidade por escola com apenas 1 herói no deck (sem par)
  manySchPen:6,     // penalidade por escola extra a partir de 3 escolas
  resoBonus:110,    // bônus quando os 6 heróis são da mesma escola (Ressonância)
  grimTarget:32,    // valor de cada versão faltante do Grimório
  prioBonus:12      // bônus de prioridade ("evoluidos" ou "precisa")
};

// Objetivos do montador: cada um multiplica os pesos de AUTODECK_W.
const AUTODECK_GOALS={
  fase:{
    n:"Fase atual",
    d:"Equilibra poder, reações e cobertura para vencer a fase atual.",
    mul:{power:1.2,pairs:1.0,reactions:1.1,lineage:0.9,covAoe:1.0,covAntiair:1.1,covFront:1.1,covHeal:1.1,covBoss:1.1,soloPen:1.0,manySchPen:1.0,resoBonus:0.5,grimTarget:0}
  },
  fenda:{
    n:"Fenda / Escalada",
    d:"Foco em área, controle, cura, reações e escala para ondas longas.",
    mul:{power:1.0,pairs:1.25,reactions:1.35,lineage:1.2,covAoe:1.4,covAntiair:1.3,covFront:1.0,covHeal:1.35,covBoss:1.2,soloPen:1.1,manySchPen:1.1,resoBonus:0.8,grimTarget:0}
  },
  grim:{
    n:"Grimório",
    d:"Maximiza fusões e raridades ainda não descobertas na coleção.",
    mul:{power:0.25,pairs:0.6,reactions:0.2,lineage:0.15,covAoe:0.2,covAntiair:0.2,covFront:0.2,covHeal:0.15,covBoss:0.15,soloPen:0.2,manySchPen:0.0,resoBonus:0.0,grimTarget:1.8}
  },
  reso:{
    n:"Ressonância",
    d:"6 heróis da mesma escola para ativar o bônus de Ressonância.",
    mul:{power:1.1,pairs:0.6,reactions:0.3,lineage:1.0,covAoe:1.0,covAntiair:1.0,covFront:1.0,covHeal:1.0,covBoss:1.0,soloPen:0.0,manySchPen:0.0,resoBonus:2.0,grimTarget:0}
  },
  lin:{
    n:"Linhagem",
    d:"Prioriza ativar limiares 2/3/4 de linhagens mantendo boa base.",
    mul:{power:0.75,pairs:0.8,reactions:0.8,lineage:2.4,covAoe:0.8,covAntiair:0.8,covFront:0.8,covHeal:0.8,covBoss:0.8,soloPen:0.9,manySchPen:0.8,resoBonus:0.6,grimTarget:0}
  }
};
