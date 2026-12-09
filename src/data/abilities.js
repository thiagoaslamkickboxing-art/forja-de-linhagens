/* ================= habilidades (ABIL), reações e linhagens ================= */
const TRIG={
  AO_INVOCAR:{ico:"✦",n:"Ao Invocar",c:"#ffe27a",d:"Dispara ao entrar em campo."},
  AO_FUNDIR:{ico:"❖",n:"Ao Fundir",c:"#c07bff",d:"Dispara ao ser usado numa fusão."},
  ULTIMO_SUSPIRO:{ico:"☠",n:"Último Suspiro",c:"#ff7a5c",d:"Dispara ao ser nocauteado."},
  AURA:{ico:"◎",n:"Aura",c:"#7bffb0",d:"Afeta aliados adjacentes (frente/trás/lados)."},
  ECO:{ico:"↻",n:"Eco",c:"#8fd3ff",d:"Repete o efeito com 50% de força."},
  MARCA:{ico:"⌖",n:"Marca",c:"#ff9ee0",d:"Alvo marcado recebe +25% de dano de todas as fontes."},
  PASSIVA:{ico:"◇",n:"Passiva",c:"#cfe8df",d:"Efeito permanente enquanto está em campo."}
};
const TROLE={
  SUP:{n:"Suporte",c:"#7bffb0"},
  SUPP:{n:"Suporte",c:"#7bffb0"},
  ARM:{n:"Armadilheiro",c:"#ffad5c"},
  INV:{n:"Invocador",c:"#9fd3ff"},
  CAT:{n:"Catalisador",c:"#d79bff"},
  V:{n:"Vanguarda",c:"#ff8a6b"},
  A:{n:"Atirador",c:"#ffe27a"},
  M:{n:"Mago",c:"#b9a3ff"},
  CTRL:{n:"Controle",c:"#a8e4ff"}, // papéis das fusões (FROLE, src/data/fusion-roles.js)
  UTIL:{n:"Utilidade",c:"#e0b27a"},
  TANK:{n:"Tanque",c:"#c9a06a"}
};
// Reações elementais editáveis (cooldown de 1s por inimigo)
const REACT_CFG={
  cd:1.0,
  markDur:3.0,      // duração das marcas ocultas lumen (L) e umbra (S)
  markAmp:0.25,     // MARCA: +25% dano recebido de todas as fontes
  vaporMult:1.5,    // VAPOR: 150% do dano do golpe em área, remove burn + frost/slow
  vaporRad:1.3,
  pragaRad:1.4,     // PRAGA: espalha poison para adjacentes
  shatterMult:2.0,  // ESTILHAÇAR: próximo golpe crítico x2
  eclipseArm:0.30,  // ECLIPSE: -30% armadura (+30% dano e reduz escudo) por 4s
  eclipseDur:4.0,
  prisaoDur:1.5,    // PRISÃO: paralisa 1.5s (0.75s em chefe)
  prisaoBoss:0.75,
  prisaoImmune:5.0,     // imunidade à Prisão (conta a partir do fim da paralisia)
  prisaoRepeatWin:15.0, // janela para repetição: 2ª Prisão em até 15s dura metade
  prisaoRepeatMul:0.5
};
// Fase B: status novos (Ar/Terra), editáveis. Lógica em src/battle/combat.js (applyLift/applyFract).
const STATUS_CFG={
  liftChance0:0.12,liftChanceLv:0.05,liftChanceMax:0.30, // mesma chance do stun: 0.12+0.05×nível, limite 0,3
  liftDur:1.0,      // Levitar: parado 1,0 s (respeita durMult)
  liftBoss:0.4,     // chefe ×0,4
  liftCd:3.5,       // recarga por inimigo (plano: 2,5; ajustado pela simulação)
  liftAmpA:0.25,    // +25% de dano de Atiradores (papel A) em quem levita
  fractDur:4.0,     // Fratura: 4 s, não acumula (renova)
  fractArm:0.20,    // −20% de armadura = +20% de dano recebido
  windFly:0.30      // escola W: +30% de dano em voadores
};
// Fase B: reações novas, verificadas DEPOIS das 5 atuais (mesmo REACT_CFG.cd e mesmo multiplicador rMult)
const REACT_CFG2={
  tornadoMult:1.2,tornadoRows:2.5,tornadoBurn:2, // TORNADO DE FOGO (lift+burn): coluna do alvo até 2,5 fileiras, 120% + burn 2; remove o lift
  nevascaRad:1.4,nevascaSlowF:0.60,nevascaSlowDur:2.5,nevascaMult:0.6, // NEVASCA (lift+slow): raio 1,4, lentidão 60% 2,5 s + 60%
  magmaDur:3.0,magmaDps:0.25,magmaRad:0.5,magmaMax:8, // MAGMA (fract+burn): poça 3 s, 25% do dano/s a quem pisar; remove a fract
  areiaRad:1.5,areiaBlindDur:3.0,areiaMiss:0.35,areiaMult:0.8 // TEMPESTADE DE AREIA (lift+fract): raio 1,5, cego 3 s (35% de errar; plano: 50%, ajustado pela simulação) + 80%
};
// Camada de marcas + 19 reações novas por dupla de escolas (src/battle/reactions-pair.js)
const REACT_PAIR_CFG={markDur:2.5,cd:1.5,splashMarks:false,floatGap:0.4};
const REACT_PAIR_ORD=["F","G","L","N","R","S","T","W"];
const REACT_PAIR={
  FL:{on:1,n:"CHAMA SAGRADA",c:"#ffe08a",fx:"chama_sagrada",fxFb:"vapor",sfx:"re_vapor",mult:1.1,heal:0.03},
  FR:{on:1,n:"SOBRECARGA",c:"#ffb870",fx:"sobrecarga",fxFb:"estilhacar",sfx:"re_estilhacar",nTg:3,rad:1.8,mult:0.6},
  FS:{on:1,n:"PIRA MALDITA",c:"#ff6e8a",fx:"pira",fxFb:"eclipse",sfx:"re_eclipse",dur:3.0,expPct:0.20,rad:1.0,bossMult:0.8},
  GL:{on:1,n:"PRISMA GÉLIDO",c:"#ccf0ff",fx:"prisma",fxFb:"nevasca",sfx:"re_nevasca",nTg:3,mult:0.5,slowF:0.25,slowDur:1.5},
  GN:{on:1,n:"CAÇADA BOREAL",c:"#a8f0b8",fx:"cacada",fxFb:"prisao",sfx:"re_prisao",markDur:4.0,markBoss:2.0,slowF:0.30,slowDur:2.0},
  GS:{on:1,n:"LAMENTO GLACIAL",c:"#b8a8ff",fx:"lamento",fxFb:"eclipse",sfx:"re_eclipse",dur:3.0,red:0.35,redBoss:0.20},
  LN:{on:1,n:"BÊNÇÃO DO BOSQUE",c:"#d6ff9e",fx:"bencao",fxFb:"praga",sfx:"re_praga",heal:0.04},
  LR:{on:1,n:"JUÍZO",c:"#fff099",fx:"juizo",fxFb:"estilhacar",sfx:"re_estilhacar",mult:1.5,stun:0.6,stunBoss:0.25},
  LT:{on:1,n:"BASTIÃO",c:"#f0d08a",fx:"bastiao",fxFb:"areia",sfx:"re_areia",hpPct:0.20},
  LW:{on:1,n:"ASAS DA AURORA",c:"#e6fff7",fx:"asas",fxFb:"nevasca",sfx:"re_nevasca",push:0.8,bossAmpA:0.20,bossDur:2.0},
  NR:{on:1,n:"RAIO VIVO",c:"#c0ff7a",fx:"raio_vivo",fxFb:"estilhacar",sfx:"re_estilhacar",poisMul:2.0,mult:0.6},
  NS:{on:1,n:"PODRIDÃO",c:"#a0d860",fx:"podridao",fxFb:"praga",sfx:"re_praga",noHealDur:5.0,rad:1.2,poisAdd:1},
  NT:{on:1,n:"ESPINHEIRO",c:"#8fc46a",fx:"espinheiro",fxFb:"praga",sfx:"re_praga",dur:3.0,dps:0.15,slowF:0.30},
  NW:{on:1,n:"ESPOROS AO VENTO",c:"#a8f5c0",fx:"esporos",fxFb:"tornado",sfx:"re_tornado",poisAdd:1,push:0.4},
  RS:{on:1,n:"EXECUÇÃO ELÉTRICA",c:"#d89eff",fx:"execucao",fxFb:"eclipse",sfx:"re_eclipse",execTh:0.18,mult:0.7,arcMult:0.4,rad:2.2},
  RT:{on:1,n:"ABALO ELÉTRICO",c:"#d9b8ff",fx:"abalo",fxFb:"estilhacar",sfx:"re_estilhacar",stun:0.5,stunBoss:0.2,rad:1.1,fractDur:4.0},
  RW:{on:1,n:"RELÂMPAGO SECO",c:"#c8f4ff",fx:"relampago_seco",fxFb:"tornado",sfx:"re_tornado",nFly:3,flyMult:1.0,nNear:2,nearMult:0.5},
  ST:{on:1,n:"OSSÁRIO",c:"#d9cfb4",fx:"ossario",fxFb:"areia",sfx:"re_areia",dur:3.0,bossFract:4.0,bossMult:0.6},
  SW:{on:1,n:"SAQUE DO VENTO NEGRO",c:"#c9b2ff",fx:"saque",fxFb:"eclipse",sfx:"re_eclipse",dur:4.0,gold:3,goldBoss:5}
};
// Ressonância: bônus exclusivo para decks com 6 heróis da mesma escola (src/battle/resonance.js)
const RESONANCE={
  F:{on:1,n:"Incêndio",c:"#ff8a3c",fx:"res_incendio",burnMul:2.0,fireChance:0.35,fireDur:2.0,fireDps:0.10,fireMax:6},
  G:{on:1,n:"Inverno Profundo",c:"#8fd3ff",fx:"res_inverno",slowMul:2.0,slowCap:0.80,hitsNeed:3,win:4.0,freezeDur:1.0,freezeBoss:0.4,immune:5.0},
  L:{on:1,n:"Aurora",c:"#ffe27a",fx:"res_aurora",healMul:2.0,buffMul:2.0,capMul:1.5,lumenAmp:0.15},
  N:{on:1,n:"Floresta Viva",c:"#86d957",fx:"res_floresta",maxPois:10,spreadRad:1.3,spreadFrac:0.5},
  R:{on:1,n:"Supercarga",c:"#b9a3ff",fx:"res_supercarga",chainMul:2.0,stunChanceMul:1.5},
  S:{on:1,n:"Noite Eterna",c:"#c06bd9",fx:"res_noite",weakMul:2.0,execTh:0.50},
  T:{on:1,n:"Montanha Viva",c:"#c48a4a",fx:"res_montanha",fractArm:0.40,barrierMul:2.0},
  W:{on:1,n:"Vendaval",c:"#bff6ea",fx:"res_vendaval",liftChanceMul:2.0,liftChanceCap:0.60,liftPush:0.5}
};
// Fase B: Barreira de pedra (bloqueia a passagem na coluna; voadores passam por cima; máx. 1 por coluna)
// Tem vida: o inimigo travado bate nela (mesmo dano que daria num herói; chefe × bossMul) até quebrar. Some no fim da onda.
// hpMul: vida = hpMul × PV máx. de quem criou (totem: PV do herói dono). bone: ossos = bone × PV máx. do inimigo morto.
const BARRIER_CFG={ahead:0.35,bossMul:2,bone:0.3,
  hpMul:{montanha:0.8,behemoth:1.0,guardiaoM:0.6,guardaFarao:0.6,xamaP:1.6,terraD:1.5}}; // ahead: fileiras à frente da formação (y = EROWS − ahead)
// Habilidades editáveis dos 48 heróis-base (role: SUP/ARM/INV/CAT/V/A/M)
const ABIL={
  // 6 SUPORTES (SUP)
  cleriga:   {role:"SUP",trigs:["AURA"],auraSpd:0.14,auraHeal:0.04,desc:"Aura: +14% vel. ataque e cura 4% PV/s nos adjacentes."},
  novica:    {role:"SUP",trigs:["AURA","ECO"],auraSpd:0.10,auraHeal:0.035,echoCd:6,echoPct:0.5,desc:"Aura: +10% vel. e cura 3,5% PV/s; Eco 50% a cada 6 s na linha."},
  bardo:     {role:"SUP",trigs:["AURA"],auraSpd:0.12,auraSlow:0.22,desc:"Aura: +12% vel. ataque; aliados têm 22% de aplicar frost/slow."},
  paladino:  {role:"V",trigs:["AURA"],auraDmg:0.12,auraDr:0.10,desc:"Aura: +12% dano e -10% dano sofrido nos adjacentes."},
  ent:       {role:"SUP",trigs:["AURA","ULTIMO_SUSPIRO"],auraDmg:0.12,auraHeal:0.05,stunDur:1.2,desc:"Aura: cura 5% PV/s e +12% dano; Suspiro prende a coluna (1,2 s)."},
  lanterna:  {role:"SUP",trigs:["AURA","MARCA"],auraDmg:0.12,pulseCd:6.5,markDur:3.5,rad:1.9,desc:"Aura: +12% dano adjacente; pulso (6,5 s) aplica Marca e queimadura."},
  // 5 ARMADILHEIROS (ARM — máx. 2 armadilhas por herói)
  alquimista:{role:"ARM",trigs:["AO_INVOCAR","ECO"],trap:"espinhos",trapCd:8.0,trapMax:2,dmgPct:1.0,burnDur:2.5,echoPct:0.5,rad:1.0,desc:"Planta espinhos flamejantes (máx. 2); explode + Eco 50% em área."},
  yeti:      {role:"ARM",trigs:["AO_INVOCAR"],trap:"mina_gelo",trapCd:8.0,trapMax:2,dmgPct:0.65,slowF:0.40,slowDur:2.5,rad:1.1,desc:"Planta mina de gelo (máx. 2) que congela inimigos em área."},
  cogumelos: {role:"ARM",trigs:["AO_INVOCAR","ULTIMO_SUSPIRO"],trap:"poca",trapCd:7.5,trapMax:2,dmgPct:0.55,poisStacks:2,poisDur:3.5,rad:1.0,desc:"Planta poça tóxica (máx. 2); ao cair, deixa outra poça."},
  runas:     {role:"ARM",trigs:["AO_INVOCAR","ECO"],trap:"runa",trapCd:7.5,trapMax:2,dmgPct:0.9,stunDur:0.85,echoChance:0.30,echoPct:0.5,rad:0.95,desc:"Grava runa de raio (máx. 2, stun elétrico) com 30% de Eco 50%."},
  ladino:    {role:"ARM",trigs:["AO_INVOCAR"],trap:"espinhos",trapCd:8.5,trapMax:2,dmgPct:0.95,gold:2,rad:0.8,desc:"Planta espinhos sombrios (máx. 2); abate rende +2 essência."},
  // 4 INVOCADORES (INV — 1 lacaio temporário em casa vazia até o fim da onda)
  domadora:  {role:"INV",trigs:["AO_INVOCAR"],minion:"lobo",mHp:0.55,mDmg:0.50,mRate:1.1,desc:"Invoca 1 Lobo em casa vazia até o fim da onda (55% PV, 50% dano)."},
  necro:     {role:"INV",trigs:["AO_INVOCAR","ULTIMO_SUSPIRO"],minion:"esqueleto",mHp:0.60,mDmg:0.45,mRate:0.95,markDur:3.5,rad:1.4,desc:"Invoca 1 Esqueleto até o fim da onda; ao cair, aplica Marca em área."},
  gnoma:     {role:"INV",trigs:["AO_INVOCAR"],minion:"torreta",mHp:0.45,mDmg:0.42,mRate:1.0,desc:"Instala 1 Torreta elétrica em casa vazia (corrente +1) até o fim da onda."},
  golemante: {role:"INV",trigs:["AO_INVOCAR"],minion:"golem",mHp:0.90,mDmg:0.35,mRate:0.80,desc:"Ergue 1 Golem de Gelo em casa vazia até o fim da onda; o golem segura a coluna."},
  // 3 CATALISADORES (CAT — bônus ao serem usados em fusões)
  piro:      {role:"CAT",trigs:["AO_FUNDIR"],catLv:1,burnDur:2.0,desc:"Ao fundir: resultado ganha +1 nível na partida e incendeia a coluna."},
  crio:      {role:"CAT",trigs:["AO_FUNDIR"],catLv:1,slowDur:2.0,slowF:0.30,desc:"Ao fundir: resultado ganha +1 nível na partida e desacelera a coluna."},
  mercador:  {role:"CAT",trigs:["AO_FUNDIR"],catRar:10,catGold:12,desc:"Ao fundir: +10% de chance de raridade superior e +12 essência."},
  // 16 ATACANTES COM GATILHOS
  xama:      {role:"M",trigs:["ECO"],echoEvery:3,echoPct:0.5,desc:"A cada 3 ataques, gera Eco (50%) do relâmpago em outro alvo."},
  druida:    {role:"M",trigs:["AO_INVOCAR"],dmgPct:0.6,poisStacks:2,poisDur:3.5,desc:"Ao invocar: vinhas aplicam veneno (2 acúmulos) na coluna."},
  elfa:      {role:"A",trigs:["MARCA"],markEvery:3,markDur:3.5,markBonus:0.12,desc:"A cada 3 flechas, aplica Marca (3,5 s); +12% dano em marcados."},
  anao:      {role:"V",trigs:["ULTIMO_SUSPIRO"],dmgPct:1.4,rad:1.4,knock:0.6,burnDur:2.5,desc:"Suspiro: golpe de machado (140% dano) empurra e queima ao redor."},
  lanceira:  {role:"V",trigs:["AO_INVOCAR"],dmgPct:0.9,slowF:0.35,slowDur:2.2,knock:0.5,desc:"Ao invocar: estocada glacial empurra e desacelera a coluna."},
  monge:     {role:"V",trigs:["ECO"],echoEvery:4,echoPct:0.5,stunChance:0.22,stunDur:0.55,desc:"A cada 4 golpes, Eco 50% elétrico com 22% de stun (raio)."},
  dragonesa: {role:"M",trigs:["AO_INVOCAR","ECO"],dmgPct:1.1,targets:3,burnDur:2.5,echoOnReact:true,echoPct:0.5,desc:"Ao invocar: sopro queima 3 alvos; Eco 50% ao causar Vapor/Praga."},
  rainha:    {role:"M",trigs:["AO_INVOCAR"],dmgPct:0.9,targets:4,slowF:0.48,slowDur:2.5,desc:"Ao invocar: nevasca congela até 4 inimigos avançados."},
  brasa:     {role:"V",trigs:["ULTIMO_SUSPIRO"],dmgPct:1.3,rad:1.3,burnDur:2.5,markDur:3.5,desc:"Suspiro: explode em brasas (130% dano) e aplica Marca próxima."},
  sentinela: {role:"V",trigs:["ULTIMO_SUSPIRO"],dmgPct:1.2,rad:1.4,slowF:0.45,slowDur:2.5,stunDur:0.7,desc:"Suspiro: estilhaça em gelo, desacelerando e atordoando ao redor."},
  cacadora:  {role:"A",trigs:["MARCA"],markChance:0.30,markDur:3.5,execBonus:0.20,desc:"30% de aplicar Marca (3,5 s); +20% execução em marcados (<35% PV)."},
  arcanjo:   {role:"V",trigs:["ULTIMO_SUSPIRO"],healPct:0.20,dmgPct:1.2,rad:1.5,desc:"Suspiro: cura 20% PV nos adjacentes e libera onda de Luz (120%)."},
  grifo:     {role:"V",trigs:["AO_INVOCAR"],dmgPct:1.0,stunDur:0.8,desc:"Ao invocar: mergulho elétrico atordoa o inimigo mais avançado."},
  tempestade:{role:"M",trigs:["AO_INVOCAR","ECO"],dmgPct:1.25,echoOnFuse:true,echoPct:0.5,desc:"Ao invocar: raio global (125%); ao fundir: Eco global de 50%."},
  corvos:    {role:"A",trigs:["MARCA"],markCd:3.5,markDur:3.5,desc:"A cada 3,5 s, corvos aplicam Marca (3,5 s) e Umbra no inimigo de maior PV."},
  sombra:    {role:"V",trigs:["MARCA","ECO"],markDur:3.5,echoPct:0.5,healPct:0.12,desc:"Críticos aplicam Marca; abater marcado gera Eco 50% e cura 12% PV."},
  arqueiraF: {role:"A",trigs:["MARCA"],markChance:0.35,markDur:3.5,desc:"35% de aplicar Marca (3,5 s) junto às flechas incendiárias."},
  serafina:  {role:"M",trigs:["AO_INVOCAR"],dmgPct:1.0,targets:4,weakDur:3.5,weakA:0.25,desc:"Ao invocar: raio da aurora atinge até 4 alvos (100%), enfraquecendo e aplicando Lumen."},
  urso:      {role:"V",trigs:["ULTIMO_SUSPIRO"],dmgPct:1.2,rad:1.4,stunDur:1.2,desc:"Suspiro: raízes prendem os inimigos ao redor (120% dano + stun 1,2 s)."},
  // 11 heróis-base que completam os papéis por escola (30/11/2026)
  fornalha:  {role:"SUP",trigs:["AURA"],auraSpd:0.08,auraBurn:0.18,desc:"Aura: +8% vel. ataque; aliados têm 18% de aplicar queimadura."},
  salamandras:{role:"INV",trigs:["AO_INVOCAR"],minion:"salamandra",mHp:0.60,mDmg:0.65,mRate:1.1,desc:"Invoca 1 Salamandra em casa vazia até o fim da onda (60% PV, 65% dano); os golpes dela queimam."},
  besteira:  {role:"A",trigs:["MARCA"],markChance:0.30,markDur:3.5,desc:"30% de aplicar Marca (3,5 s) com os virotes de gelo."},
  exorcista: {role:"ARM",trigs:["AO_INVOCAR"],trap:"selo",trapCd:8.0,trapMax:2,dmgPct:0.6,weakDur:3.0,weakA:0.15,rad:1.0,desc:"Grava Selo Sagrado (máx. 2): 60% em área, Lumen e Maldição de 15% por 3 s."},
  querubins: {role:"INV",trigs:["AO_INVOCAR"],minion:"querubim",mHp:0.35,mDmg:0.22,mRate:0.85,desc:"Invoca 1 Querubim atirador em casa vazia até o fim da onda (35% PV, 22% dano); as flechas aplicam Lumen."},
  relicario: {role:"CAT",trigs:["AO_FUNDIR"],catLv:1,healPct:0.20,desc:"Ao fundir: resultado ganha +1 nível na partida e cura 20% PV dos aliados vizinhos."},
  esporeira: {role:"CAT",trigs:["AO_FUNDIR"],catLv:1,poisStacks:2,desc:"Ao fundir: resultado ganha +1 nível na partida e envenena a coluna (2 acúmulos)."},
  mosqueteira:{role:"A",trigs:["ECO"],echoEvery:4,echoPct:0.5,desc:"A cada 4 tiros, Eco (50%) ricocheteia em outro alvo."},
  tamboreiro:{role:"SUP",trigs:["AURA"],auraSpd:0.18,auraDmg:0.08,desc:"Aura: +18% vel. ataque e +8% dano nos adjacentes."},
  contrabandista:{role:"CAT",trigs:["AO_FUNDIR"],catLv:1,stunDur:0.6,desc:"Ao fundir: resultado ganha +1 nível na partida e paralisa a coluna (0,6 s)."},
  feiticeira:{role:"M",trigs:["AO_INVOCAR"],dmgPct:0.8,targets:3,weakDur:3.0,weakA:0.20,desc:"Ao invocar: rajada do vazio atinge até 3 alvos (80%), com Maldição de 20% e Umbra."},
  // Fase B: 14 heróis-base de Ar (W) e Terra (T)
  mongeV:    {role:"V",trigs:["PASSIVA"],dodge:0.15,desc:"15% de esquiva: ignora um golpe recebido."},
  aprendizV: {role:"CAT",trigs:["AO_FUNDIR"],catSpd:0.15,desc:"Ao fundir: o resultado ganha +15% de velocidade de ataque nesta partida."},
  arqueiraC: {role:"A",trigs:["PASSIVA"],pierce:2,piercePct:0.45,desc:"A flecha atravessa até 2 inimigos atrás do alvo na coluna (45%); +30% contra voadores (escola Ar)."},
  aeronauta: {role:"ARM",trigs:["AO_INVOCAR"],trap:"mina_vento",trapCd:8.0,trapMax:2,dmgPct:0.7,knock:0.8,rad:1.0,desc:"Planta mina de vento (máx. 2): empurra 0,8 e faz levitar em área."},
  sacerdV:   {role:"SUP",trigs:["AURA"],auraSpd:0.15,auraDodge:0.10,desc:"Aura: +15% vel. ataque e 10% de esquiva nos adjacentes."},
  falcoeira: {role:"INV",trigs:["AO_INVOCAR"],minion:"falcao",mHp:0.40,mDmg:0.22,mRate:0.7,mLift:1,desc:"Invoca 1 Falcão voador até o fim da onda: ataca o inimigo mais avançado de qualquer coluna (22% dano) e pode fazer levitar."},
  djinn:     {role:"M",trigs:["AO_INVOCAR","PASSIVA"],dmgPct:1.0,everyN:6,desc:"Ao invocar e a cada 6 ataques: tornado percorre a coluna (100% + Levitar em todos)."}, // plano: a cada 5; 6 pela simulação
  guardiaoP: {role:"V",trigs:["AO_INVOCAR","PASSIVA"],hpMul:0.30,tauntDur:3.0,desc:"+30% de vida; ao surgir, provoca os inimigos da coluna por 3 s."},
  aprendizT: {role:"CAT",trigs:["AO_FUNDIR"],catShield:0.25,desc:"Ao fundir: o resultado começa com escudo de 25% da vida nesta partida."},
  fundeiro:  {role:"A",trigs:["PASSIVA"],desc:"Pedras de funda com pequena área; os golpes aplicam Fratura."},
  sapadora:  {role:"ARM",trigs:["AO_INVOCAR"],trap:"areia_movedica",trapCd:8.0,trapMax:2,dmgPct:0.55,slowF:0.50,slowDur:2.5,rad:1.0,desc:"Planta areia movediça (máx. 2): lentidão 50% e Fratura em área."},
  geomante:  {role:"M",trigs:["PASSIVA"],everyN:4,nKind:"quake",dmgPct:1.1,rad:1.3,stunDur:0.6,desc:"A cada 4 ataques: terremoto em raio 1,3 (110% + stun 0,6 s)."},
  xamaP:     {role:"INV",trigs:["AO_INVOCAR"],minion:"totem",mHp:0.9,mDmg:0,mRate:0,barrierCd:10,desc:"Invoca 1 Totem parado até o fim da onda: provoca a coluna e ergue Barreira de pedra nela a cada 10 s."},
  montanha:  {role:"SUP",trigs:["AURA","AO_INVOCAR"],auraShield:0.03,barrierAll:1,desc:"Aura: escudo de 3% PV/s nos adjacentes (conta no teto de cura); ao invocar, Barreira de pedra em todas as colunas."},
  // 21 GUERREIROS DE NÍVEL 4 (habilidades únicas fortes, recalibradas)
  dragao:    {role:"V",trigs:["AO_INVOCAR","ECO"],dmgPct:0.95,targets:4,burnDur:3.0,echoEvery:5,echoPct:0.4,rad:1.2,desc:"Ao surgir: labareda queima 4 alvos (95%); a cada 5 ataques, Eco 40% em área."},
  glacial:   {role:"V",trigs:["AURA","ULTIMO_SUSPIRO"],auraDr:0.15,dmgPct:1.6,rad:1.8,slowF:0.55,slowDur:3.0,stunDur:1.0,desc:"Aura: -15% dano sofrido nos adjacentes; Suspiro: avalanche (160% + slow + stun)."},
  vida:      {role:"SUP",trigs:["AURA","ECO"],auraSpd:0.22,auraDmg:0.12,auraHeal:0.05,echoCd:6,echoPct:0.5,desc:"Aura: cura 5% PV/s, +22% vel. e +12% dano adjacentes; Eco 50% de cura na linha (6 s)."},
  trovao:    {role:"M",trigs:["ECO"],echoEvery:6,echoPct:0.35,stunDur:0.5,targets:2,desc:"A cada 6 ataques, Eco 35% elétrico em cadeia (2 alvos + stun raio 0,5 s)."},
  abismo:    {role:"V",trigs:["MARCA","ULTIMO_SUSPIRO"],markChance:0.65,markDur:4.5,dmgPct:2.3,rad:2.2,desc:"65% de aplicar Marca (4,5 s) + Umbra; Suspiro: explosão abissal (230%) marca área."},
  avatar:    {role:"M",trigs:["AO_INVOCAR","ECO"],dmgPct:0.65,targets:3,echoEvery:7,echoPct:0.30,desc:"Ao surgir: fogo+gelo+raio em 3 alvos (65%); a cada 7 ataques, Eco 30% elemental."},
  serafim:   {role:"SUP",trigs:["AURA","ULTIMO_SUSPIRO"],auraDmg:0.25,auraSpd:0.12,auraHeal:0.05,dmgPct:2.0,healPct:0.30,rad:2.0,desc:"Aura: +25% dano, +12% vel. e cura 5% PV/s adjacentes; Suspiro: pulso solar (200% + cura 30%)."},
  fenixI:    {role:"M",trigs:["AO_INVOCAR","ULTIMO_SUSPIRO"],dmgPct:0.60,targets:2,rebirthHp:0.25,blastPct:0.55,rad:1.3,desc:"Ao surgir: chamas solares em 2 alvos (60%); ao cair, renasce 1×/onda (25% PV + 55%)."},
  vulcano:   {role:"ARM",trigs:["AO_INVOCAR","ULTIMO_SUSPIRO"],trap:"espinhos",trapCd:10.0,trapMax:2,dmgPct:0.80,burnDur:2.5,poisStacks:1,rad:1.2,blastPct:1.25,desc:"Planta fissuras de lava+veneno (máx. 2, 80%); Suspiro: erupção (125%, raio 1,6)."},
  supernova: {role:"M",trigs:["AO_INVOCAR","ECO"],dmgPct:0.75,targets:3,echoEvery:6,echoPct:0.35,rad:1.1,desc:"Ao surgir: onda estelar em 3 alvos (75% + burn); a cada 6 ataques, Eco 35% explosivo."},
  inferno:   {role:"V",trigs:["MARCA","ULTIMO_SUSPIRO"],markChance:0.60,markDur:4.0,dmgPct:2.2,rad:2.2,burnDur:4.0,desc:"60% de aplicar Marca (4 s) + Umbra + burn; Suspiro: fenda infernal (220% + burn)."},
  valqC:     {role:"SUP",trigs:["AURA","AO_INVOCAR"],auraSpd:0.25,auraDmg:0.20,auraDr:0.20,auraHeal:0.04,dmgPct:2.0,slowF:0.55,slowDur:3.5,desc:"Aura: +25% vel., +20% dano, -20% dano sofrido e cura 4% PV/s; ao surgir: investida glacial+Lumen (200%)."},
  mamute:    {role:"V",trigs:["AO_INVOCAR","ULTIMO_SUSPIRO"],auraDr:0.14,dmgPct:1.7,slowF:0.55,slowDur:3.0,knock:0.8,blastPct:1.9,stunDur:1.3,rad:1.9,desc:"Aura: -14% dano sofrido; ao surgir: pisoteio glacial (170% + empurrão); Suspiro: tremor (190% + stun)."},
  leviata:   {role:"M",trigs:["ECO"],echoEvery:5,echoPct:0.35,slowF:0.42,slowDur:2.2,stunDur:0.6,targets:2,desc:"A cada 5 ataques, maremoto elétrico Eco 35% (slow + stun raio em 2 alvos -> Estilhaçar)."},
  banshee:   {role:"M",trigs:["AO_INVOCAR","MARCA"],dmgPct:0.8,targets:3,markCd:6.5,markDur:3.5,slowF:0.42,slowDur:2.2,desc:"Ao surgir: lamento congela e marca 3 alvos (80%); a cada 6,5 s, marca o mais forte."},
  arvoreS:   {role:"INV",trigs:["AURA","AO_INVOCAR"],auraDmg:0.19,auraSpd:0.10,auraHeal:0.05,minion:"broto",mHp:0.75,mDmg:0.68,mRate:1.2,desc:"Aura: cura 5% PV/s, +19% dano e +10% vel. adjacentes; invoca 1 Broto Guardião em casa vazia."},
  arcanjoR:  {role:"V",trigs:["AO_INVOCAR","ECO"],dmgPct:1.10,targets:3,stunDur:0.7,echoEvery:5,echoPct:0.40,desc:"Ao surgir: trovão dourado em 3 alvos (110% + Lumen + stun); a cada 5 ataques, Eco 40%."},
  eclipseL:  {role:"V",trigs:["MARCA","ECO"],markChance:0.50,markDur:4.0,echoEvery:3,echoPct:0.55,rad:1.4,dualMark:true,desc:"Golpes aplicam Lumen+Umbra (forçando Eclipse) e 50% Marca; a cada 3 ataques, Eco 55%."},
  hidra:     {role:"A",trigs:["ECO"],echoEvery:7,echoPct:0.30,targets:1,poisStacks:1,desc:"A cada 7 ataques, cabeça extra dispara Eco 30% com veneno e raio no alvo."},
  praga:     {role:"ARM",trigs:["AO_INVOCAR","ULTIMO_SUSPIRO"],trap:"poca",trapCd:9.0,trapMax:2,dmgPct:0.7,poisStacks:2,poisDur:3.5,rad:1.2,blastRad:1.7,desc:"Planta poças pestilentas (máx. 2, 2 poison + Umbra); Suspiro: espalha praga (raio 1,7)."},
  ninjaR:    {role:"V",trigs:["MARCA","ECO"],markDur:4.0,echoPct:0.40,healPct:0.10,desc:"Críticos aplicam Marca (4 s) + Umbra; abater marcado dispara Eco 40% em cadeia + cura 10%."},
  // Fase B — nível 2 (os "Favorece X" ficam só nos efeitos: areia, siroco, gelido, druidaV, obsidiana)
  ventania:  {role:"V",trigs:["PASSIVA"],everyN:3,nKind:"spin",dmgPct:0.6,rad:1.3,desc:"A cada 3 ataques, golpe giratório (60%) que faz levitar em volta do alvo."},
  rochedo:   {role:"V",trigs:["PASSIVA"],hpMul:0.35,desc:"+35% de vida; os golpes aplicam Fratura."},
  alado:     {role:"V",trigs:["PASSIVA"],flyBonus:0.30,desc:"+30% de dano contra voadores."},
  cacadorT:  {role:"A",trigs:["PASSIVA"],chainLift:true,desc:"A corrente faz levitar o último alvo atingido."},
  sussurro:  {role:"V",trigs:["PASSIVA"],dodge:0.20,critLift:true,desc:"20% de esquiva; o crítico faz levitar."},
  permafrost:{role:"V",trigs:["PASSIVA"],hpMul:0.25,desc:"+25% de vida."},
  templario: {role:"V",trigs:["AURA"],auraDr:0.08,desc:"Aura: −8% de dano sofrido nos adjacentes."},
  raizes:    {role:"V",trigs:["PASSIVA"],hitSlow:0.55,hitSlowDur:1.8,desc:"Raízes prendem: lentidão forte (55%) ao acertar."},
  sismico:   {role:"V",trigs:["PASSIVA"],everyN:4,nKind:"quake",dmgPct:0.6,rad:1.2,stunDur:0.5,desc:"A cada 4 ataques: tremor em área (60% + stun 0,5 s)."},
  cripta:    {role:"V",trigs:["ULTIMO_SUSPIRO"],deathFract:true,dmgPct:1.0,rad:1.5,desc:"Último suspiro: explode em Fratura em área (100%)."},
  // Fase B — nível 3 (sultao fica só nos efeitos)
  tufao:     {role:"A",trigs:["PASSIVA"],everyN:4,nKind:"sweep",dmgPct:0.8,desc:"A cada 4 ataques, tufão na coluna do alvo (80% + Levitar em todos)."},
  arcanjoV:  {role:"V",trigs:["AURA","PASSIVA"],auraDmg:0.10,flyBonus:0.30,desc:"Aura: +10% de dano nos adjacentes; +30% contra voadores."},
  guardiaoM: {role:"V",trigs:["PASSIVA"],hpMul:0.40,barrierCd:12,desc:"+40% de vida; Barreira de pedra na própria coluna a cada 12 s."},
  // Fase B — nível 4 (habilidades únicas fortes)
  roc:       {role:"V",trigs:["AO_INVOCAR","PASSIVA"],dmgPct:0.8,gust:0.8,diveCd:5,diveDmg:1.2,desc:"Ao invocar: rajada que empurra e faz levitar todos (80%); a cada 5 s, mergulho na coluna mais cheia (120% + Levitar)."},
  behemoth:  {role:"V",trigs:["AO_INVOCAR","ULTIMO_SUSPIRO"],hpMul:0.60,barrierAll:1,deathQuake:1.0,dmgPct:1.2,desc:"+60% de vida; ao invocar, Barreira de pedra em todas as colunas; último suspiro: terremoto global (120% + stun 1 s)."},
  farao:     {role:"M",trigs:["PASSIVA"],stormCd:6,stormDmg:1.0,desc:"A cada 6 s: Tempestade de Areia na coluna mais cheia, sem precisar dos dois status (100%)."},
  ifrit:     {role:"V",trigs:["PASSIVA"],forceLift:true,desc:"Os ataques aplicam Levitar e queimadura juntos (Tornado de Fogo frequente)."},
  wyrm:      {role:"M",trigs:["PASSIVA"],everyN:4,nKind:"nevasca",dmgPct:1.0,desc:"A cada 4 ataques: sopro com Nevasca garantida no alvo (100%)."},
  pegaso:    {role:"A",trigs:["AURA","PASSIVA"],auraSpd:0.15,auraDodge:0.10,everyN:4,nKind:"charge",dmgPct:0.8,desc:"Aura: +15% vel. e 10% de esquiva nos adjacentes; a cada 4 ataques, investida que atravessa a coluna (80%)."},
  silfide:   {role:"M",trigs:["PASSIVA"],jump:2,desc:"Cada inimigo envenenado que morre passa o veneno para 2 inimigos próximos."},
  passaroT:  {role:"V",trigs:["PASSIVA"],chainLiftAll:true,flyBonus:0.40,desc:"Os raios em cadeia fazem levitar; +40% contra voadores."},
  ventoNegro:{role:"V",trigs:["PASSIVA"],dodge:0.25,critInvis:2.0,desc:"25% de esquiva; abater com crítico o deixa invisível por 2 s (não é atacado)."},
  senhorObs: {role:"V",trigs:["PASSIVA"],poolMax:3,desc:"Cada golpe deixa uma poça de Magma (máx. 3 dele no campo)."},
  gigantG:   {role:"V",trigs:["PASSIVA"],hpMul:0.50,frostFractStun:0.8,desc:"+50% de vida; inimigo congelado com Fratura fica atordoado 0,8 s."},
  colossoOuro:{role:"V",trigs:["AURA","AO_INVOCAR"],auraShield:0.03,purify:true,desc:"Aura: escudo de 3% PV/s nos adjacentes (teto de cura); ao invocar, purifica os aliados."},
  tartaruga: {role:"V",trigs:["AURA","PASSIVA"],hpMul:0.70,taunt:true,auraHeal:0.04,desc:"+70% de vida; provoca a coluna; a ilha nas costas cura 4% PV/s dos adjacentes (teto de cura)."},
  golemT:    {role:"V",trigs:["PASSIVA"],everyN:4,nKind:"stomp",dmgPct:1.0,rad:1.3,stunDur:0.6,desc:"A cada 4 ataques: pisada elétrica em área (100% + stun 0,6 s + Fratura)."},
  cripta4:   {role:"V",trigs:["PASSIVA"],desc:"Inimigos mortos viram Barreira de ossos (30% do PV deles) na coluna deles."},
  // 6 DEUSES DE NÍVEL 5 (habilidade divina AO_INVOCAR global + 1 passiva forte; respeitam teto 8% PV/s e 1 reviver/onda)
  solD:      {role:"SUP",trigs:["AO_INVOCAR","AURA"],dmgPct:1.35,markDur:5.0,globalDmg:0.12,globalSpd:0.10,globalHeal:0.04,desc:"Ao invocar: Alvorada global (135% + Lumen + Marca 5 s + cura aliados). Passiva: todos aliados +12% dano, +10% vel. e cura 4% PV/s (teto 8%/s)."},
  infernoD:  {role:"V",trigs:["AO_INVOCAR","ECO"],dmgPct:1.55,burnDur:4.0,knock:0.6,echoEvery:4,echoPct:0.55,rad:2.1,reactBonus:0.25,desc:"Ao invocar: Cataclismo global (155% + burn + empurrão). Passiva: a cada 4 ataques, explosão flamejante (55%, raio 2,1) e +25% dano em VAPOR/PRAGA."},
  invernoD:  {role:"M",trigs:["AO_INVOCAR","ECO"],dmgPct:1.05,slowF:0.55,slowDur:3.5,stunDur:1.0,frostVuln:0.18,echoEvery:6,echoPct:0.35,targets:2,desc:"Ao invocar: Zero Absoluto global (105% + slow 55% 3,5 s + stun 1,0 s). Passiva: inimigos lentos levam +18% dano de todos; a cada 6 ataques, Eco glacial em 2 alvos."},
  gaiaD:     {role:"SUP",trigs:["AO_INVOCAR","AURA"],dmgPct:1.15,poisStacks:3,stunDur:1.0,globalDr:0.12,globalHeal:0.04,pulseCd:6.0,desc:"Ao invocar: Despertar global (115% + 3 poison + stun 1 s + ergue abatidos, máx. 1 reviver/onda). Passiva: aliados -12% dano sofrido, cura 4% PV/s e esporos a cada 6 s."},
  trovaoD:   {role:"M",trigs:["AO_INVOCAR","ECO"],dmgPct:1.15,stunDur:0.7,echoEvery:6,echoPct:0.35,targets:2,desc:"Ao invocar: Juízo dos Céus global (115% + stun elétrico 0,7 s em todos). Passiva: a cada 6 ataques, relâmpagos em 2 alvos (35% + stun elétrico 0,6 s)."},
  abismoD:   {role:"V",trigs:["AO_INVOCAR","MARCA"],dmgPct:1.25,markDur:4.5,markChance:0.50,execTh:0.15,desc:"Ao invocar: Fenda do Vazio global (125% + Umbra + Marca 4,5 s + fraqueza em todos). Passiva: golpes aplicam Umbra + 50% Marca e executam inimigos comuns <15% PV."},
  // Fase B — Deuses de Ar e Terra
  ventosD:   {role:"M",trigs:["AO_INVOCAR","AURA"],dmgPct:1.15,gust:1.0,globalDodge:0.15,desc:"Ao invocar: vendaval global (115% + empurra 1,0 + Levitar em todos). Passiva: todos os aliados têm 15% de esquiva."},
  terraD:    {role:"V",trigs:["AO_INVOCAR","AURA"],dmgPct:1.15,barrierAll:1,quakeAll:1.0,globalDr:0.15,desc:"Ao invocar: Barreira de pedra em todas as colunas (vida 1,5× a dele) + terremoto global (115% + stun 1 s). Passiva: todos os aliados sofrem −15% de dano."},
  // Etapa 5 — Famílias de Fusão (09/12/2026)
  artilheira:{"role":"A","trigs":["ECO"],"echoEvery":4,"echoPct":0.5,"desc":"A cada 4 tiros, a runa explode de novo (Eco 50%)."},
  magoSolar:{"role":"M","trigs":["AO_INVOCAR"],"dmgPct":0.8,"targets":3,"weakDur":3,"weakA":0.15,"desc":"Ao chegar, raio solar em 3 alvos (80%) com Maldição de 15%."},
  xamaMagma:{"role":"M","trigs":["AO_INVOCAR"],"dmgPct":0.9,"targets":3,"burnDur":2.5,"desc":"Ao chegar, chuva de magma em 3 alvos (90% + queimadura)."},
  besteiraT:{"role":"A","trigs":["PASSIVA"],"pierce":1,"piercePct":0.5,"desc":"O virote atravessa 1 inimigo atrás do alvo (50%)."},
  carpideira:{"role":"M","trigs":["AO_INVOCAR"],"dmgPct":0.8,"targets":3,"slowF":0.4,"slowDur":2.2,"weakDur":3,"weakA":0.15,"desc":"Ao chegar, lamento gela e amaldiçoa 3 alvos (80%)."},
  cacadoraF:{"role":"A","trigs":["MARCA"],"markEvery":3,"markDur":3.5,"markBonus":0.12,"desc":"A cada 3 flechas, Marca (3,5 s); +12% de dano em marcados."},
  arqueiroT:{"role":"A","trigs":["ECO"],"echoEvery":4,"echoPct":0.5,"stunChance":0.2,"stunDur":0.5,"desc":"A cada 4 tiros, Eco 50% elétrico com 20% de paralisia."},
  arqueiraV:{"role":"A","trigs":["PASSIVA"],"pierce":1,"piercePct":0.45,"desc":"A flecha atravessa 1 inimigo atrás (45%)."},
  zarabatana:{"role":"A","trigs":["PASSIVA"],"critLift":true,"desc":"O crítico faz levitar."},
  vidreira:{"role":"M","trigs":["PASSIVA"],"everyN":4,"nKind":"quake","dmgPct":0.8,"rad":1,"stunDur":0.3,"desc":"A cada 4 ataques, estilhaços de vidro vulcânico em área (80% + paralisia 0,3 s)."},
  arpoadora:{"role":"A","trigs":["MARCA"],"markChance":0.3,"markDur":3.5,"desc":"30% de aplicar Marca (3,5 s)."},
  ressoadora:{"role":"M","trigs":["PASSIVA"],"everyN":4,"nKind":"quake","dmgPct":0.7,"rad":1.2,"stunDur":0.4,"desc":"A cada 4 ataques, tremor à distância (70% + paralisia 0,4 s)."},
  necrolatra:{"role":"INV","trigs":["AO_INVOCAR"],"minion":"esqueleto","mHp":0.5,"mDmg":0.4,"mRate":0.95,"desc":"Invoca 1 Esqueleto até o fim da onda."},
  arqueiraAlada:{"role":"A","trigs":["PASSIVA"],"flyBonus":0.3,"desc":"+30% de dano contra voadores."},
  caldeireiro:{"role":"V","trigs":["ULTIMO_SUSPIRO"],"dmgPct":1.1,"rad":1.3,"slowF":0.4,"slowDur":2.2,"burnDur":2,"desc":"Ao cair, explode em vapor (110% + lentidão + queimadura)."},
  lenhador:{"role":"V","trigs":["PASSIVA"],"hpMul":0.2,"desc":"+20% de vida."},
  guardaNevasca:{"role":"V","trigs":["AO_INVOCAR"],"dmgPct":0.9,"slowF":0.4,"slowDur":2.2,"knock":0.4,"desc":"Ao chegar, estocada que empurra e desacelera a coluna."},
  laminaCristal:{"role":"V","trigs":["PASSIVA"],"dodge":0.12,"desc":"12% de esquiva."},
  ursoBoreal:{"role":"V","trigs":["PASSIVA"],"hpMul":0.3,"desc":"+30% de vida."},
  cruzada:{"role":"V","trigs":["AURA"],"auraDr":0.08,"desc":"Aura: −8% de dano sofrido nos adjacentes."},
  sentinelaB:{"role":"V","trigs":["AO_INVOCAR","PASSIVA"],"hpMul":0.2,"tauntDur":2.5,"desc":"+20% de vida; ao surgir, provoca a coluna por 2,5 s."},
  dervixe:{"role":"V","trigs":["PASSIVA"],"everyN":3,"nKind":"spin","dmgPct":0.6,"rad":1.3,"desc":"A cada 3 ataques, giro de fogo (60%) que faz levitar em volta."},
  cavaleiroG:{"role":"V","trigs":["PASSIVA"],"flyBonus":0.3,"desc":"+30% de dano contra voadores."},
  guardaVento:{"role":"V","trigs":["PASSIVA"],"dodge":0.15,"desc":"15% de esquiva."},
  cavaleiroT:{"role":"V","trigs":["AO_INVOCAR"],"dmgPct":1,"stunDur":0.6,"desc":"Ao chegar, mergulho que paralisa o inimigo mais avançado."},
  canhoneira:{"role":"A","trigs":["ECO"],"echoEvery":4,"echoPct":0.5,"desc":"A cada 4 tiros, Eco 50%."},
  espinheira:{"role":"A","trigs":["PASSIVA"],"pierce":2,"piercePct":0.45,"desc":"A flecha atravessa até 2 inimigos atrás (45%)."},
  guardiaoArc:{"role":"V","trigs":["PASSIVA"],"everyN":4,"nKind":"stomp","dmgPct":0.9,"rad":1.2,"stunDur":0.5,"desc":"A cada 4 ataques, pisada elétrica em área (90% + paralisia 0,5 s)."},
  escudeiraB:{"role":"V","trigs":["PASSIVA"],"flyBonus":0.3,"hpMul":0.2,"desc":"+20% de vida; +30% contra voadores."},
  entGuerreiro:{"role":"V","trigs":["PASSIVA","ULTIMO_SUSPIRO"],"hpMul":0.35,"dmgPct":1.2,"rad":1.4,"stunDur":1,"desc":"+35% de vida; ao cair, raízes prendem em volta (120% + paralisia 1 s)."},
  campeaoD:{"role":"V","trigs":["AURA"],"auraDmg":0.1,"auraDr":0.08,"desc":"Aura: +10% de dano e −8% de dano sofrido nos adjacentes."},
  espadachimF:{"role":"V","trigs":["PASSIVA"],"dodge":0.2,"desc":"20% de esquiva."},
  guerreiroTufao:{"role":"V","trigs":["PASSIVA"],"everyN":3,"nKind":"spin","dmgPct":0.7,"rad":1.3,"desc":"A cada 3 ataques, giro (70%) que faz levitar em volta."},
  dragoaArq:{"role":"A","trigs":["AO_INVOCAR","ECO"],"dmgPct":0.8,"targets":4,"burnDur":3,"echoEvery":5,"echoPct":0.4,"desc":"Ao surgir, chuva de flechas em 4 alvos (80% + queimadura); a cada 5 tiros, Eco 40%."},
  xamaGlacial:{"role":"M","trigs":["ECO"],"echoEvery":5,"echoPct":0.35,"slowF":0.42,"slowDur":2.2,"stunDur":0.6,"targets":2,"desc":"A cada 5 ataques, avalanche Eco 35% em 2 alvos (lentidão + paralisia)."},
  arautoAbismo:{"role":"M","trigs":["AO_INVOCAR","MARCA"],"dmgPct":0.9,"targets":3,"markCd":6,"markDur":3.5,"desc":"Ao surgir, fenda em 3 alvos (90%); a cada 6 s, marca o mais forte."},
  artilheiroV:{"role":"A","trigs":["PASSIVA"],"pierce":2,"piercePct":0.5,"desc":"O tiro atravessa até 2 inimigos atrás (50%)."},
  bruxaInferno:{"role":"M","trigs":["AO_INVOCAR","MARCA"],"dmgPct":1,"targets":3,"burnDur":3,"markChance":0.4,"markDur":4,"desc":"Ao surgir, fogo infernal em 3 alvos (100%); 40% de aplicar Marca."},
  cacadorMamute:{"role":"A","trigs":["MARCA"],"markChance":0.35,"markDur":3.5,"desc":"35% de aplicar Marca (3,5 s)."},
  profetaRel:{"role":"M","trigs":["AO_INVOCAR","ECO"],"dmgPct":1,"targets":3,"stunDur":0.6,"echoEvery":5,"echoPct":0.4,"desc":"Ao surgir, trovão dourado em 3 alvos (100% + paralisia); a cada 5 ataques, Eco 40%."},
  arqueiraRoc:{"role":"A","trigs":["PASSIVA"],"pierce":2,"piercePct":0.5,"flyBonus":0.2,"desc":"Atravessa até 2 inimigos (50%); +20% contra voadores."},
  geomanteAnc:{"role":"M","trigs":["PASSIVA"],"everyN":4,"nKind":"quake","dmgPct":1.2,"rad":1.4,"stunDur":0.7,"desc":"A cada 4 ataques, terremoto (120% + paralisia 0,7 s)."},
  atiradoraTrov:{"role":"A","trigs":["PASSIVA"],"chainLift":true,"flyBonus":0.3,"desc":"A corrente faz levitar o último alvo; +30% contra voadores."},
  feitVentoNegro:{"role":"M","trigs":["PASSIVA"],"everyN":4,"nKind":"sweep","dmgPct":0.8,"desc":"A cada 4 ataques, vento negro na coluna do alvo (80% + Levitar em todos)."},
  runistaTrov:{"role":"ARM","trigs":["AO_INVOCAR","ECO"],"trap":"runa","trapCd":7.5,"trapMax":2,"dmgPct":1,"stunDur":0.8,"echoChance":0.3,"echoPct":0.5,"rad":1,"desc":"Grava runas de raio (máx. 2, paralisia) com 30% de Eco 50%."},
  senhoraCripta:{"role":"INV","trigs":["AO_INVOCAR"],"minion":"esqueleto","mHp":0.8,"mDmg":0.6,"mRate":1,"desc":"Invoca 1 Esqueleto forte até o fim da onda."},
  marteloTrov:{"role":"V","trigs":["PASSIVA"],"everyN":4,"nKind":"stomp","dmgPct":1,"rad":1.3,"stunDur":0.6,"desc":"A cada 4 ataques, pisada elétrica em área (100% + paralisia 0,6 s)."},
  paiFloresta:{"role":"V","trigs":["AURA","PASSIVA"],"hpMul":0.5,"auraHeal":0.03,"desc":"+50% de vida; cura 3% do PV/s dos adjacentes (teto de cura)."},
  campeaoAurora:{"role":"V","trigs":["AURA","ULTIMO_SUSPIRO"],"auraDmg":0.15,"dmgPct":1.8,"healPct":0.2,"rad":1.8,"desc":"Aura: +15% de dano; ao cair, pulso solar (180% + cura 20%)."},
  lanceiraCel:{"role":"V","trigs":["AO_INVOCAR","PASSIVA"],"dmgPct":1.8,"slowF":0.5,"slowDur":3,"flyBonus":0.3,"desc":"Ao surgir, investida glacial (180% + lentidão); +30% contra voadores."},
  cavaleiraBanshee:{"role":"V","trigs":["MARCA","ULTIMO_SUSPIRO"],"markChance":0.5,"markDur":4,"dmgPct":1.8,"rad":1.8,"desc":"50% de aplicar Marca (4 s); ao cair, grito que fere em volta (180%)."},
  guardiaoRaiz:{"role":"V","trigs":["AO_INVOCAR","PASSIVA"],"hpMul":0.6,"tauntDur":3,"desc":"+60% de vida; ao surgir, provoca a coluna por 3 s."},
  guardaFarao:{"role":"V","trigs":["PASSIVA"],"hpMul":0.5,"barrierCd":12,"desc":"+50% de vida; Barreira de pedra na própria coluna a cada 12 s."},
  cavaleiroWyrm:{"role":"V","trigs":["PASSIVA"],"everyN":4,"nKind":"nevasca","dmgPct":0.9,"desc":"A cada 4 ataques, golpe com Nevasca garantida no alvo (90%)."},
  cavaleiroPegaso:{"role":"V","trigs":["PASSIVA"],"everyN":4,"nKind":"charge","dmgPct":0.9,"desc":"A cada 4 ataques, investida que atravessa a coluna (90%)."},
  guardaSilfide:{"role":"V","trigs":["PASSIVA"],"dodge":0.2,"flyBonus":0.2,"desc":"20% de esquiva; +20% contra voadores."}
};
// Linhagens editáveis: limiares [2, 3, 4] heróis DIFERENTES em campo
const LINEAGE_META={
  ARCANO:   {ico:"✧",n:"Arcano",   c:"#b9a3ff",th:[2,3,4],v:[0.10,0.20,0.35],b4:1,   d:"Dano mágico +10/20/35%; no 4: ataques encadeiam +1 alvo."},
  GUERREIRO:{ico:"⚔",n:"Guerreiro",c:"#ff8a6b",th:[2,3,4],v:[0.15,0.25,0.40],b4:0.15,d:"HP +15/25/40%; no 4: 15% de chance de bloquear golpe."},
  FERA:     {ico:"🐾",n:"Fera",    c:"#86d957",th:[2,3,4],v:[0.10,0.20,0.30],b4:0.08,d:"Vel. ataque +10/20/30%; no 4: golpes aplicam sangramento."},
  CELESTIAL:{ico:"☀",n:"Celestial",c:"#ffe27a",th:[2,3,4],v:[0.02,0.03,0.05],b4:1,   d:"Cura aliados 2/3/5% HP/s; no 4: 1 reviver por onda."},
  SOMBRIO:  {ico:"☾",n:"Sombrio",  c:"#c06bd9",th:[2,3,4],v:[0.05,0.10,0.15],b4:0.12,d:"Inimigos mortos explodem 5/10/15% HP máx.; no 4: executa <12% HP."},
  ELEMENTAL:{ico:"◈",n:"Elemental",c:"#6ee7ff",th:[2,3,4],v:[0.20,0.35,0.50],b4:0.50,d:"Status duram +20/35/50%; no 4: reações causam +50% dano."}
};
const LINEAGE_ORD=["ARCANO","GUERREIRO","FERA","CELESTIAL","SOMBRIO","ELEMENTAL"];
// Tabela editável de tags de linhagem por herói (todos os 72 heróis; ELEMENTAL = 20)
const LINEAGES={
  // Nível 1 (37)
  piro:["ARCANO","ELEMENTAL"], crio:["ARCANO","ELEMENTAL"], xama:["ARCANO"], druida:["ARCANO","FERA"],
  ladino:["SOMBRIO"], cleriga:["CELESTIAL"], elfa:["FERA"], anao:["GUERREIRO"],
  necro:["ARCANO","SOMBRIO"], lanceira:["GUERREIRO"], monge:["GUERREIRO"], dragonesa:["FERA","ELEMENTAL"],
  paladino:["GUERREIRO","CELESTIAL"], rainha:["ARCANO","ELEMENTAL"], alquimista:["ARCANO"], brasa:["GUERREIRO"],
  arqueiraF:["ELEMENTAL","FERA"],
  yeti:["FERA","GUERREIRO"], bardo:["CELESTIAL"], sentinela:["GUERREIRO","ELEMENTAL"], golemante:["ARCANO","GUERREIRO"],
  novica:["CELESTIAL"], cacadora:["CELESTIAL","SOMBRIO"], arcanjo:["CELESTIAL","GUERREIRO"], serafina:["CELESTIAL","ARCANO"],
  domadora:["FERA"], cogumelos:["FERA","SOMBRIO"], urso:["FERA","GUERREIRO"], ent:["FERA","CELESTIAL"],
  gnoma:["ARCANO"], grifo:["GUERREIRO","FERA"], tempestade:["ELEMENTAL","ARCANO"],
  mercador:["SOMBRIO"], corvos:["SOMBRIO","FERA"], runas:["ARCANO"], sombra:["SOMBRIO","GUERREIRO"],
  lanterna:["SOMBRIO","ARCANO"],
  fornalha:["ELEMENTAL","CELESTIAL"], salamandras:["ELEMENTAL","FERA"], besteira:["ELEMENTAL","SOMBRIO"],
  exorcista:["CELESTIAL","SOMBRIO"], querubins:["CELESTIAL","FERA"], relicario:["CELESTIAL","GUERREIRO"],
  esporeira:["FERA","ELEMENTAL"], mosqueteira:["GUERREIRO","SOMBRIO"], tamboreiro:["CELESTIAL","ELEMENTAL"],
  contrabandista:["ELEMENTAL","SOMBRIO"], feiticeira:["SOMBRIO","ARCANO"],
  // Fase B — nível 1 (14)
  mongeV:["GUERREIRO","ELEMENTAL"], aprendizV:["ARCANO","CELESTIAL"], arqueiraC:["GUERREIRO","FERA"], aeronauta:["ARCANO","GUERREIRO"],
  sacerdV:["CELESTIAL","ARCANO"], falcoeira:["FERA","GUERREIRO"], djinn:["ELEMENTAL","ARCANO"],
  guardiaoP:["GUERREIRO","ELEMENTAL"], aprendizT:["ARCANO","ELEMENTAL"], fundeiro:["GUERREIRO","SOMBRIO"], sapadora:["GUERREIRO","SOMBRIO"],
  geomante:["ARCANO","ELEMENTAL"], xamaP:["SOMBRIO","ELEMENTAL"], montanha:["CELESTIAL","ELEMENTAL"],
  // Nível 2 (21)
  forja:["GUERREIRO","ELEMENTAL"], vapor:["ARCANO","ELEMENTAL"], solar:["GUERREIRO","CELESTIAL"],
  cinzas:["ARCANO","FERA"], plasma:["ARCANO","ELEMENTAL"], magma:["GUERREIRO","ELEMENTAL"],
  nevasca:["ARCANO","ELEMENTAL"], oraculo:["ARCANO","CELESTIAL"], boreal:["FERA","GUERREIRO"],
  lanceiroT:["GUERREIRO","ARCANO"], espectro:["SOMBRIO"], altacleriga:["CELESTIAL"],
  bosque:["CELESTIAL","FERA"], juiz:["GUERREIRO","CELESTIAL"], inquisidor:["CELESTIAL","SOMBRIO"],
  feras:["FERA","GUERREIRO"], atirador:["FERA","ARCANO"], podre:["SOMBRIO","FERA"],
  mongeT:["GUERREIRO","ARCANO"], lamina:["SOMBRIO","GUERREIRO"], ceifador:["SOMBRIO","ARCANO"],
  // Nível 3 (12)
  tita:["GUERREIRO","ELEMENTAL"], fenix:["CELESTIAL","ELEMENTAL"], arquimago:["ARCANO","ELEMENTAL"],
  rainhaE:["ARCANO","ELEMENTAL"], valquiria:["GUERREIRO","CELESTIAL"], furacao:["FERA","ELEMENTAL"],
  anciao:["FERA","CELESTIAL"], colosso:["GUERREIRO","FERA"], hierofante:["CELESTIAL","ARCANO"],
  eclipse:["CELESTIAL","SOMBRIO"], lich:["SOMBRIO","ARCANO"], fantasma:["SOMBRIO","GUERREIRO"],
  // Nível 4 (21 — 1 por dupla de escolas)
  avatar:["ARCANO","ELEMENTAL"], dragao:["FERA","ELEMENTAL"], glacial:["GUERREIRO","ELEMENTAL"],
  trovao:["CELESTIAL","ARCANO"], vida:["CELESTIAL","FERA"], abismo:["SOMBRIO","ARCANO"],
  serafim:["CELESTIAL","GUERREIRO"], fenixI:["CELESTIAL","FERA"], vulcano:["GUERREIRO","ELEMENTAL"],
  supernova:["ARCANO","ELEMENTAL"], inferno:["SOMBRIO","GUERREIRO"], valqC:["CELESTIAL","GUERREIRO"],
  mamute:["FERA","GUERREIRO"], leviata:["FERA","ELEMENTAL"], banshee:["SOMBRIO","ARCANO"],
  arvoreS:["CELESTIAL","FERA"], arcanjoR:["CELESTIAL","ARCANO"], eclipseL:["CELESTIAL","SOMBRIO"],
  hidra:["FERA","ARCANO"], praga:["SOMBRIO","FERA"], ninjaR:["SOMBRIO","GUERREIRO"],
  // Fase B — nível 2 (15), nível 3 (4) e nível 4 (15)
  ventania:["GUERREIRO","FERA"], rochedo:["GUERREIRO","CELESTIAL"], areia:["SOMBRIO","ELEMENTAL"], siroco:["ARCANO","ELEMENTAL"],
  gelido:["ARCANO","SOMBRIO"], alado:["GUERREIRO","CELESTIAL"], druidaV:["FERA","ARCANO"], cacadorT:["FERA","ARCANO"],
  sussurro:["SOMBRIO","FERA"], obsidiana:["GUERREIRO","ELEMENTAL"], permafrost:["GUERREIRO","FERA"], templario:["CELESTIAL","GUERREIRO"],
  raizes:["FERA","CELESTIAL"], sismico:["GUERREIRO","ARCANO"], cripta:["SOMBRIO","GUERREIRO"],
  tufao:["ARCANO","ELEMENTAL"], arcanjoV:["CELESTIAL","FERA"], guardiaoM:["GUERREIRO","CELESTIAL"], sultao:["SOMBRIO","ARCANO"],
  roc:["FERA","ELEMENTAL"], behemoth:["GUERREIRO","FERA"], farao:["ARCANO","SOMBRIO"], ifrit:["ELEMENTAL","ARCANO"],
  wyrm:["FERA","ARCANO"], pegaso:["CELESTIAL","FERA"], silfide:["FERA","CELESTIAL"], passaroT:["FERA","ARCANO"],
  ventoNegro:["SOMBRIO","FERA"], senhorObs:["GUERREIRO","ARCANO"], gigantG:["GUERREIRO","FERA"], colossoOuro:["CELESTIAL","GUERREIRO"],
  tartaruga:["FERA","CELESTIAL"], golemT:["GUERREIRO","ARCANO"], cripta4:["SOMBRIO","ARCANO"],
  // Nível 5 — Deuses (6 — 2 tags por Deus)
  solD:["CELESTIAL","ARCANO"], infernoD:["ELEMENTAL","GUERREIRO"], invernoD:["ELEMENTAL","ARCANO"],
  gaiaD:["CELESTIAL","FERA"], trovaoD:["ELEMENTAL","CELESTIAL"], abismoD:["SOMBRIO","GUERREIRO"],
  ventosD:["CELESTIAL","FERA"], terraD:["GUERREIRO","ELEMENTAL"],
  // Etapa 5 — Famílias de Fusão (88 novos)
  artilheira:["ARCANO","ELEMENTAL"],
  magoSolar:["CELESTIAL","FERA"],
  xamaMagma:["SOMBRIO","ELEMENTAL"],
  besteiraT:["FERA","ELEMENTAL"],
  carpideira:["SOMBRIO","ARCANO"],
  arautoJ:["CELESTIAL","GUERREIRO"],
  cacadoraF:["FERA","SOMBRIO"],
  pestilente:["SOMBRIO","ELEMENTAL"],
  arqueiroT:["ELEMENTAL","ARCANO"],
  facaS:["SOMBRIO","FERA"],
  bruxaCrep:["SOMBRIO","ARCANO"],
  arqueiraV:["FERA","ELEMENTAL"],
  fundibularia:["GUERREIRO","ELEMENTAL"],
  miragem:["ARCANO","SOMBRIO"],
  zarabatana:["SOMBRIO","FERA"],
  vidreira:["ELEMENTAL","ARCANO"],
  arpoadora:["FERA","GUERREIRO"],
  capelao:["CELESTIAL","GUERREIRO"],
  musgo:["CELESTIAL","FERA"],
  ressoadora:["ARCANO","ELEMENTAL"],
  necrolatra:["SOMBRIO","GUERREIRO"],
  arqueiraAlada:["ARCANO","CELESTIAL"],
  caldeireiro:["GUERREIRO","ELEMENTAL"],
  lenhador:["FERA","SOMBRIO"],
  punhoPlasma:["GUERREIRO","ELEMENTAL"],
  guardaNevasca:["ARCANO","CELESTIAL"],
  laminaCristal:["CELESTIAL","FERA"],
  ursoBoreal:["FERA","GUERREIRO"],
  cruzada:["CELESTIAL","ARCANO"],
  sentinelaB:["FERA","CELESTIAL"],
  carrasco:["SOMBRIO","GUERREIRO"],
  lanceiroR:["FERA","GUERREIRO"],
  dervixe:["ELEMENTAL","FERA"],
  cavaleiroG:["GUERREIRO","ELEMENTAL"],
  guardaVento:["FERA","CELESTIAL"],
  cavaleiroT:["GUERREIRO","CELESTIAL"],
  canhoneira:["GUERREIRO","ELEMENTAL"],
  atiradorF:["FERA","ELEMENTAL"],
  espinheira:["FERA","SOMBRIO"],
  arqueiraEcl:["CELESTIAL","SOMBRIO"],
  profetisaV:["CELESTIAL","ARCANO"],
  balestreira:["GUERREIRO","ARCANO"],
  vizir:["ARCANO","SOMBRIO"],
  cavaleiroFenix:["CELESTIAL","ARCANO"],
  guardiaoArc:["ARCANO","ELEMENTAL"],
  cavaleiroE:["GUERREIRO","ELEMENTAL"],
  escudeiraB:["GUERREIRO","CELESTIAL"],
  entGuerreiro:["FERA","GUERREIRO"],
  campeaoD:["CELESTIAL","ARCANO"],
  cavaleiroLich:["SOMBRIO","GUERREIRO"],
  espadachimF:["SOMBRIO","FERA"],
  guerreiroTufao:["GUERREIRO","ELEMENTAL"],
  dragoaArq:["FERA","ELEMENTAL"],
  xamaGlacial:["ARCANO","ELEMENTAL"],
  arautoAbismo:["SOMBRIO","ARCANO"],
  artilheiroV:["GUERREIRO","ELEMENTAL"],
  bruxaInferno:["SOMBRIO","ELEMENTAL"],
  cacadorMamute:["FERA","GUERREIRO"],
  profetaRel:["CELESTIAL","ARCANO"],
  oraculoEcl:["CELESTIAL","SOMBRIO"],
  shuriken:["SOMBRIO","FERA"],
  arqueiraRoc:["FERA","ELEMENTAL"],
  geomanteAnc:["ARCANO","ELEMENTAL"],
  djinnaBrasa:["ELEMENTAL","ARCANO"],
  atiradoraTrov:["FERA","ARCANO"],
  feitVentoNegro:["SOMBRIO","ELEMENTAL"],
  balistaObs:["GUERREIRO","ELEMENTAL"],
  bruxaPermafrost:["ARCANO","SOMBRIO"],
  sacerdOuro:["CELESTIAL","ARCANO"],
  xamaIlha:["CELESTIAL","ARCANO"],
  runistaTrov:["ARCANO","GUERREIRO"],
  senhoraCripta:["SOMBRIO","ARCANO"],
  campeaoElem:["ELEMENTAL","GUERREIRO"],
  marteloTrov:["ARCANO","CELESTIAL"],
  paiFloresta:["FERA","CELESTIAL"],
  campeaoAurora:["CELESTIAL","GUERREIRO"],
  guardaFenix:["CELESTIAL","ARCANO"],
  cometa:["ELEMENTAL","GUERREIRO"],
  lanceiraCel:["CELESTIAL","GUERREIRO"],
  guerreiroLev:["ARCANO","GUERREIRO"],
  cavaleiraBanshee:["SOMBRIO","GUERREIRO"],
  guardiaoRaiz:["FERA","CELESTIAL"],
  hidraGuerra:["FERA","SOMBRIO"],
  cavaleiroPraga:["SOMBRIO","FERA"],
  guardaFarao:["GUERREIRO","SOMBRIO"],
  cavaleiroWyrm:["FERA","ELEMENTAL"],
  cavaleiroPegaso:["CELESTIAL","FERA"],
  guardaSilfide:["ARCANO","CELESTIAL"]
};
const heroTags=id=>LINEAGES[id]||[];
const heroTRole=id=>(typeof FROLE!=="undefined"&&FROLE[id]&&FROLE[id].tr)||(ABIL[id]&&ABIL[id].role)||(C[id]&&C[id].role)||"V"; // papel mostrado: FROLE > ABIL > classe
// Texto da função da fusão (FROLE), ou ""
const heroFroleDesc=id=>(typeof FROLE!=="undefined"&&FROLE[id]&&FROLE[id].d)||"";
const FUSED_BY_SCH={};for(const s in SCH)FUSED_BY_SCH[s]=FUSED.filter(id=>C[id].s===s);
function unitName(c,rar){if(c.tier<2||c.tier===5)return c.n;if(rar==="E")return c.n+" Veterano";if(rar==="L")return c.n+" Desperto";if(rar==="S")return c.n+" Supremo";return c.n}
function unitFx(u){const c=C[u.cls];if(c.tier>=2&&(u.rar==="L"||u.rar==="S"||u.rar==="D")&&c.fx.length){const o=c.fx.map(f=>[f[0],f[1]]);o[0][1]=Math.min(6,o[0][1]+1);return o}return c.fx}
function unitFxm(u){const c=C[u.cls];if(c.tier>=2&&(u.rar==="L"||u.rar==="S"||u.rar==="D")&&c.fx.length){const m={...c.fxm};m[c.fx[0][0]]=Math.min(6,c.fx[0][1]+1);return m}return c.fxm}
const FUSE_LV={2:1,3:3,4:6,5:6};
