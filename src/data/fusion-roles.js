/* ================= Papéis das fusões (etapa 5 do docs/PLANO_ARQUITETOS.md; funções em docs/FUNCOES_FUSOES.md) =================
   FROLE[id]: função extra de uma fusão de nível 2/3 (e acréscimos do nível 4). Não substitui ABIL nem os efeitos (fx) do herói.
   tr = papel mostrado (TROLE); d = texto. Lógica em src/battle/abilities-c.js (repetível: só rnd()/dpow/dhyp).
   Regras: cura e escudo respeitam HEAL_CAP_PER_SEC; reviver soma no limite de 1 por onda (G.celRev), exceto a Fênix;
   catalisador não acumula consigo mesmo (dois pais iguais valem um). */
const FROLE={
  // ---- Suporte (cura/escudo/reviver)
  altacleriga:{tr:"SUP",rowHeal:0.12,cd:6,d:"A cada 6 s, cura 12% do PV dos aliados da fileira dela."},
  oraculo:{tr:"SUP",shieldLow:0.15,cd:7,d:"A cada 7 s, escudo de 15% do PV no aliado mais ferido."},
  hierofante:{tr:"SUP",revive:0.40,d:"Levanta o 1º aliado abatido da onda com 40% do PV (1 reviver por onda, somando todas as fontes)."},
  bosque:{tr:"SUP",auraRegen:0.02,d:"Vizinhos recuperam 2% do PV por segundo."},
  druidaV:{tr:"SUP",colHeal:0.06,cd:6,d:"A cada 6 s, cura 6% do PV dos aliados da coluna dele."},
  valquiria:{tr:"A",nbShield:0.12,cd:7,d:"A cada 7 s, investe e dá escudo de 12% do PV aos vizinhos."},
  // ---- Catalisadores (ao fundir)
  forja:{tr:"CAT",catLv:2,d:"Ao fundir: o resultado ganha +2 níveis na partida."},
  vapor:{tr:"CAT",catVapor:1,d:"Ao fundir: os golpes do resultado também aplicam queimadura e lentidão leves."},
  arquimago:{tr:"CAT",catRarUp:1,d:"Ao fundir no nível 4: o resultado sobe 1 raridade (até Lendário)."},
  obsidiana:{tr:"CAT",catBarrier:0.8,d:"Ao fundir: ergue uma Barreira de obsidiana com vida na coluna do resultado, que queima quem bate nela."},
  // ---- Controle
  nevasca:{tr:"CTRL",zoneSlow:0.30,d:"Inimigos na coluna dela e nas vizinhas andam 30% mais devagar enquanto ela estiver de pé."},
  rainhaE:{tr:"CTRL",frontFreeze:1.0,cd:8,d:"A cada 8 s, congela por 1 s os inimigos da fileira da frente (chefe 0,4 s)."},
  furacao:{tr:"CTRL",pull:1,cd:9,d:"A cada 9 s, puxa os inimigos das colunas vizinhas para a coluna dele."},
  sultao:{tr:"CTRL",sand:3,sandMiss:0.30,sandSlow:0.25,cd:10,d:"A cada 10 s, tempestade de areia por 3 s na coluna dele e nas vizinhas: inimigos erram 30% e andam 25% mais devagar."},
  areia:{tr:"CTRL",blindCol:3,blindMiss:0.35,cd:7,d:"A cada 7 s, os inimigos da coluna dele erram 35% dos golpes por 3 s."},
  gelido:{tr:"CTRL",airFreeze:1.0,d:"Inimigos levitando que ele acerta ficam congelados por 1 s."},
  // ---- Utilidade
  inquisidor:{tr:"UTIL",inqAmp:0.20,inqDur:4,d:"Golpes marcam: o alvo recebe +20% de dano de todos os heróis por 4 s."},
  lamina:{tr:"UTIL",killMana:2,d:"Cada abate dela dá +2 de carga ao Arquiteto."},
  juiz:{tr:"UTIL",bossMul:2,bossStun:0.3,d:"Dano ×2 em chefes e brutos, com paralisia de 0,3 s nos golpes neles."},
  ceifador:{tr:"UTIL",killGold:3,d:"Abates dele dão +3 de essência."},
  lich:{tr:"UTIL",drain:0.015,drainRad:1.6,drainHeal:0.30,d:"Inimigos perto dele perdem 1,5% do PV por segundo; os vizinhos curam 30% disso."},
  espectro:{tr:"UTIL",fractHit:1,d:"Golpes aplicam Fratura (o alvo recebe mais dano)."},
  podre:{tr:"UTIL",antiHeal:4,d:"Inimigos que ele acerta não recebem cura por 4 s."},
  eclipse:{tr:"CAT",bridge:1,d:"Golpes contam como Luz e Sombra, disparando as reações das duas."},
  // ---- Invocadores
  feras:{tr:"INV",boar:1.2,boarStun:0.6,cd:12,d:"A cada 12 s, solta um javali na coluna dele, que fere e derruba (0,6 s)."},
  anciao:{tr:"INV",sprout:1,d:"Ao surgir, brota um Druida (1 raridade abaixo) numa casa livre; com o campo cheio, ele nasce no início da próxima onda. O broto não conta como descoberta, mas o que ele gerar numa fusão conta normalmente."},
  // ---- Ataque / tanque
  fenix:{tr:"M",selfRebirth:0.50,rebirthBlast:1.2,d:"Ao cair, renasce 1 vez por onda com 50% do PV e solta uma onda de fogo."},
  tita:{tr:"TANK",hpMul:0.40,burnBack:1,pool:1,cd:8,d:"+40% de PV; quem bate nele queima; a cada 8 s, poça de magma na coluna."},
  colosso:{tr:"TANK",thorns:0.30,thornsNb:0.10,d:"Devolve 30% do dano corpo a corpo com veneno; os vizinhos devolvem 10%."},
  fantasma:{tr:"A",hunt:0.30,d:"Mira o inimigo mais perigoso (chefe, curandeiro, bruto) em qualquer coluna, com +30% de dano nele."},
  solar:{tr:"V",lifesteal:0.10,d:"Cada golpe cura ele mesmo em 10% do dano."},
  cinzas:{tr:"M",ashSpread:1.3,d:"Inimigo com queimadura e veneno espalha os dois aos vizinhos ao morrer."},
  plasma:{tr:"M",chainPlus:1,chainBurn:1,d:"A corrente salta +1 alvo e incendeia cada alvo."},
  magma:{tr:"V",fury:0.40,d:"Abaixo de 50% do PV, +40% de velocidade de ataque."},
  boreal:{tr:"A",flyMul:0.50,d:"+50% de dano em voadores."},
  lanceiroT:{tr:"V",pierceBehind:0.5,d:"A lança atinge também o inimigo logo atrás do alvo (50%), com lentidão e choque."},
  atirador:{tr:"A",split:2,splitPct:0.40,d:"Cada flecha se divide ao acertar: mais 2 alvos próximos com 40% do dano."},
  mongeT:{tr:"V",combo:5,comboStun:0.6,d:"A cada 5 socos seguidos no mesmo alvo, trovão em área com paralisia de 0,6 s."},
  siroco:{tr:"M",liftEvery:4,d:"A cada 4 golpes, o alvo levita 1 s; levitando, a queimadura dói em dobro."},
  // ---- Nível 4 (acréscimos)
  arvoreS:{tr:"SUP",d:""},
  tartaruga:{tr:"TANK",nbShield:0.10,cd:8,d:"A cada 8 s, escudo de 10% do PV nos vizinhos."},
  eclipseL:{tr:"CAT",catGod:1,d:"Ao fundir para Deus: o Deus nasce com escudo e o Arquiteto com carga cheia."},
  avatar:{tr:"CAT",tri:1,reactAmp:0.25,d:"Golpes contam como Fogo, Gelo e Raio; reações dos aliados causam +25% de dano."}
};
