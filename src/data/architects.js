/* ================= Arquitetos (docs/PLANO_ARQUITETOS.md §2) =================
   O Arquiteto é o jogador: não entra em campo, não funde e não ocupa vaga. Cada deck leva 1.
   Ativa: usa a carga de 100 (G.mana, enche com abates e com o tempo). aim:true pede toque no campo.
   Nível 1–10: força da ativa × (1 + ARCH_LV.pw × (nível − 1)); marcos nos níveis 4, 7 e 10.
   Passiva: pequena e sempre ligada. Lógica em src/battle/architect.js (repetível: só rnd()/dpow/dhyp). */
const ARCH_LV={max:10,pw:0.06,marks:[4,7,10]};
const ARCH_ORD=["F","G","L","N","R","S","T","W"];
// Evolução (save v10, P.arch): XP só com o Arquiteto equipado, por partida com recompensa (fase, Fenda, desafio, Escalada).
// Evoluir gasta o XP do nível (need[lv-1]) + moedas no custo dos heróis comuns (upGold, src/data/economy.js).
const ARCH_XP={win:30,loss:10,need:[60,120,200,300,420,560,720,900,1100]};
const archNeed=lv=>lv>=ARCH_LV.max?0:(ARCH_XP.need[lv-1]||ARCH_XP.need[ARCH_XP.need.length-1]);
const archCost=lv=>lv>=ARCH_LV.max?0:upGold(lv);
// Posse: Fogo desde o início; os outros com a escola (REALM_UNLOCK) ou se outro aparelho já tem (P.arch.own).
function archOwned(k){return !!ARCH[k]&&(k==="F"||!!(P.arch&&P.arch.own&&P.arch.own[k])||isSchoolUnlocked(k))}
const ARCH={
  F:{n:"Arquiteto da Brasa",sk:"Meteoro",emo:"☄",aim:true,col:"#ff8a3c",
     rad:1.4,rad7:1.7,dmg:1.6,bossDmg:2,burn:0.15,stun:1.0,poolDps:0.25,poolDur:3,second:0.6,
     d:"Meteoro na área tocada: dano, queimadura e atordoamento.",
     m:["Deixa uma poça de magma","Raio maior (1,7)","Um segundo meteoro menor no inimigo mais forte"],
     p:"Abates de inimigos queimando dão +1 de carga.",
     fala:"A forja acorda — que o céu desça em brasa!"},
  G:{n:"Arquiteta do Gelo",sk:"Inverno Súbito",emo:"❄",aim:true,col:"#a8e4ff",
     dmg:0.6,stun:1.5,bossStun:0.4,bossStun10:1.0,slowF:0.5,slowDur:3,shatter:0.25,slowPass:0.15,
     d:"Congela os inimigos de 2 colunas e deixa todos lentos.",
     m:["Estilhaça comuns abaixo de 25% do PV","3 colunas","Chefes também param 1 s"],
     p:"Lentidão dura 15% a mais.",
     fala:"Silêncio. O inverno não pede passagem."},
  L:{n:"Arquiteto da Aurora",sk:"Santuário",emo:"✚",aim:false,col:"#ffe28a",
     heal:0.35,heal4:0.40,dr:0.40,drDur:6,dmg:0.7,dmgRows:2.5,healPass:0.10,
     d:"Cura todos os heróis, levanta os abatidos (1 vez por onda), reduz o dano sofrido em 40% por 6 s e queima com luz os inimigos perto da linha.",
     m:["Cura 40%","Limpa atordoamento","Segundo reviver por onda"],
     p:"Curas dos heróis +10% (dentro do teto).",
     fala:"Pela Cidadela da Partilha — ergam-se!"},
  N:{n:"Arquiteta do Bosque",sk:"Raízes Antigas",emo:"🌿",aim:true,col:"#86d957",
     rad:1.8,rad7:2.2,dmg:1.5,stun:1.2,bossStun:0.4,poison:3,minHp4:0.30,heal10:0.10,minHpPass:0.15,
     d:"Raízes prendem a área tocada e envenenam (3 acúmulos).",
     m:["Invocados em campo ganham +30% de PV","Raio maior (2,2)","Cura 10% dos heróis perto das raízes"],
     p:"Invocados nascem com +15% de PV.",
     fala:"A raiz lembra de cada passo que pisa o solo."},
  R:{n:"Arquiteto da Tempestade",sk:"Sobrecarga",emo:"⚡",aim:false,col:"#ffe55c",
     dur:4,dur4:5,rateMul:1.6,chain:5,dmg:0.4,stun10:0.5,ratePass:0.03,
     d:"Atiradores, magos e suportes atacam 60% mais rápido por 4 s, e um raio salta por 5 inimigos.",
     m:["Dura 5 s","Vale também para a Vanguarda","O raio atordoa"],
     p:"Heróis atacam 3% mais rápido.",
     fala:"Mais rápido! O trovão não espera ninguém!"},
  S:{n:"Arquiteta das Sombras",sk:"Noite Sem Lua",emo:"🌙",aim:false,col:"#4fd1c5",
     dur:4,dmg:0.45,exec:0.20,exec4:0.25,bossExec10:0.06,gold7:1,boom:0.03,
     d:"Fere e marca todos os inimigos por 4 s e executa os comuns abaixo de 20% do PV.",
     m:["Executa abaixo de 25%","Abates durante a noite dão +1 de essência","Executa chefes abaixo de 6%"],
     p:"Inimigos explodem ao morrer (3% do PV máximo).",
     fala:"Sem lua, ninguém vê o corte que encerra a marcha."},
  T:{n:"Arquiteto da Montanha",sk:"Bastião",emo:"🧱",aim:false,col:"#e0b27a",
     hpBase:2.5,hp7:1.5,dmg:1.2,quake10:0.8,drPass:0.06,
     d:"Tremor que fere e aplica Fratura nos inimigos de chão e ergue uma Barreira de pedra com vida em todas as colunas.",
     m:["Quem bate na barreira sofre Fratura","Barreiras com +50% de vida","Ao quebrar, tremor atordoa a coluna"],
     p:"Heróis da primeira fileira sofrem 6% menos dano.",
     fala:"A pedra segura o peso. Ninguém passa daqui."},
  W:{n:"Arquiteta dos Ventos",sk:"Vendaval",emo:"🌪",aim:false,col:"#7fe0d0",
     push:1.2,push7:1.6,dmg:0.4,flyAmp4:0.40,flyDur:4,silence10:4,dodgePass:0.06,
     d:"Empurra todos os inimigos para trás e os faz levitar.",
     m:["Voadores sofrem +40% de dano por 4 s","Empurrão maior (1,6)","Cala curandeiros e rugidos por 4 s"],
     p:"Todos os heróis com 6% de esquiva.",
     fala:"O vento decide quem fica no chão!"}
};
