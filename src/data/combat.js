/* ================= tabelas de combate (editáveis) =================
   Movidas de src/battle/field.js sem alteração. Carregadas logo antes dele (ver src/game.order.json). */
const PH_HP=[1,1.6,2.15,2.75,3.35,4.05,1];
const BAL={hp:128,g:1.165,d:20.5,dg:1.09,eg:1.35};
// Máximo de Deuses (nível 5) em campo ao mesmo tempo (era 1 até 06/12/2026). As auras globais deles somam com teto (field.js).
BAL.maxGods=2;
// Multiplicador editável de HP e dano dos inimigos por reino (R1..R6)
const REALM_MULT=[
  {hp:0.45,d:0.45}, // R1 - Clareira dos Vaga-lumes
  {hp:0.64,d:0.64}, // R2 - Pântano Sussurrante
  {hp:0.83,d:0.83}, // R3 - Ruínas de Areia
  {hp:1.30,d:1.30}, // R4 - Passo Gelado
  {hp:1.22,d:1.22}, // R5 - Forja Vulcânica
  {hp:2.35,d:2.35}  // R6 - Portões do Abismo
];
const ET={
 g:{n:"soldado",hp:1,dps:1,spd:0.55,sz:1,wall:5,gold:1},
 r:{n:"batedor",hp:0.55,dps:0.7,spd:1.0,sz:0.88,wall:3,gold:1},
 b:{n:"bruto",hp:3,dps:2.4,spd:0.33,sz:1.28,wall:12,gold:2},
 a:{n:"escudeiro",hp:1.5,dps:0.9,spd:0.45,sz:1.05,wall:6,gold:2,shield:1},
 f:{n:"voador",hp:0.7,dps:0.8,spd:0.7,sz:0.95,wall:4,gold:2,fly:1},
 h:{n:"curandeiro",hp:1.1,dps:0.5,spd:0.5,sz:1,wall:4,gold:2,heal:1},
 l:{n:"investidor",hp:1.2,dps:1.2,spd:0.8,sz:1,wall:6,gold:2,charge:1},
 s:{n:"divisor",hp:1.5,dps:1,spd:0.5,sz:1.1,wall:6,gold:2,split:1},
 m:{n:"enxame",hp:0.3,dps:0.4,spd:0.85,sz:0.72,wall:2,gold:0.5},
 boss:{n:"CHEFE",hp:14,dps:5,spd:0.25,sz:1.75,wall:35,gold:12}
};
const XL={a:["orc,elmo,espada",210],f:["goblin,chifres,adaga",270],h:["goblin,folhas,cajado",130],l:["orc,bandana,lanca",15],s:["morto,nenhum,punhos",285]};
const AFF=[
  {n:"Couraça",hp:1.2,desc:"Inimigos com +20% de vida"},
  {n:"Fúria",d:1.2,desc:"Inimigos causam +20% de dano"},
  {n:"Pressa",s:1.1,desc:"Inimigos 10% mais rápidos"},
  {n:"Céu negro",fly:0.15,desc:"+15% de inimigos voadores"},
  {n:"Escudos",shield:0.15,desc:"+15% de escudeiros"}
];
const HEAL_CAP_PER_SEC=0.08; // Teto editável de cura por herói: máx. 8% PV/s (auras + CELESTIAL + habilidades)
