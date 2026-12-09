/* ================= tabelas de combate (editáveis) =================
   Movidas de src/battle/field.js sem alteração. Carregadas logo antes dele (ver src/game.order.json). */
const PH_HP=[1,1.6,2.15,2.75,3.35,4.05,1];
const BAL={hp:128,g:1.165,d:20.5,dg:1.09,eg:1.35};
// Máximo de Deuses (nível 5) em campo ao mesmo tempo (era 1 até 06/12/2026). As auras globais deles somam com teto (field.js).
BAL.maxGods=2;
// Dano de Vanguarda (nível < 4, não-alado) contra voador parado na muralha (Etapa 2, 09/12/2026). Nível ≥ 4 e alados causam 1,0.
BAL.vFlyWallMul=0.5;
// Papel de combate explícito (substitui a inferência pela arma em roleOf; ver docs/PLANO_FAMILIAS.md §1.1 e §2).
const ROLE_OVERRIDE={fundeiro:"A",valquiria:"A",tufao:"A",fantasma:"A",pegaso:"A",serafim:"SUPP",valqC:"SUPP",arcanjoV:"V",colossoOuro:"V"};
// Alados (Etapa 2 + Etapa 5 / PLANO_FAMILIAS §1.3 e §5): Vanguarda com asas/montaria voadora acerta voadores na própria coluna com dano cheio.
const WINGED={alado:1,arcanjoV:1,arcanjo:1,grifo:1,cavaleiroG:1,cavaleiroT:1,cavaleiroFenix:1,escudeiraB:1,guerreiroTufao:1,campeaoAurora:1,guardaFenix:1,lanceiraCel:1,cavaleiroWyrm:1,cavaleiroPegaso:1,guardaSilfide:1};
// Infinito (Fenda): vida = BAL.hp*hp0, multiplicada por g1 por onda até e1, g2 até e2, depois g3. Dano: d0 e dg por onda.
// Chefe do Infinito = vida do inimigo da onda × ET.boss.hp × bossHp.
// 06/12/2026 (evolução sem limite): g2 1,14→1,16 sem a queda para 1,08 na onda 80, e chefe 0,55→0,42.
// Meta: 2–3 níveis do deck ≈ 1 onda (bot: nível 10→30 = 18,7→26,4 ondas; teste-padrão FENDA 13,2→13,7).
// Atraso entre o início do golpe do inimigo e o dano (s), por tipo. Era lido do atlas de animação (frame de impacto),
// então o dano mudava se a animação carregasse ou não; agora é fixo (06/12/2026). g = goblin: frame 3 a 12 qps = 0,25 s.
// Ao animar outro tipo, copie aqui impactFrame/fps do json dele (tools/anim_worker.py) — sem isso o golpe é imediato.
const ENEMY_HIT_DELAY={g:0.25};
// Maestria (07/12/2026): hp0 e d0 ×0,67 (o bot de referência, nível 18, tinha +68% do nível do jogador; perfil novo: coleção 60%).
const ENDLESS={hp0:1.38,g1:1.35,e1:30,g2:1.16,e2:Infinity,g3:1.16,d0:1.03,dg:1.15,bossHp:0.42};
// Multiplicador editável de HP e dano dos inimigos por reino (R1..R6)
// 07/12/2026 (etapa 6): o bot media o reino errado (índice 1..6 em vez de 0..5). Recalibrado com o índice certo:
// era 0,45/0,64/0,83/1,30/1,22/2,35. R1 calibrado para cartas no nível 1 (chefe ~70%), não para o bot (nível 4).
// Maestria (07/12/2026): sem o bônus de nível do jogador, cada valor foi dividido pelo bônus que o bot de referência tinha
// (nível 4+3r: +24%..+84%). Etapa 6 era 0,60/1,04/0,83/1,80/1,80/2,35.
const REALM_MULT=[
  {hp:0.48,d:0.48}, // R1 - Clareira dos Vaga-lumes
  {hp:0.76,d:0.76}, // R2 - Pântano Sussurrante
  {hp:0.90,d:0.90}, // R3 - Ruínas de Areia (07/12/2026: era 0,56, abaixo do R2; teste do dono com conta nova passou R3 8/8. Bot iniciante R3s5: 85% → 60%, entre R2 68% e R4 53%)
  {hp:1.13,d:1.13}, // R4 - Passo Gelado
  {hp:1.20,d:1.20}, // R5 - Forja Vulcânica (08/12/2026: era 1,05, abaixo do R4; o dono passou R5 inteiro com castelo 79–100. Bot com o deck dele: R5s5 100→95%, R5s8 →85%, chefe 30→5%; 1,16 quase não mudava as fases normais)
  {hp:1.28,d:1.28}  // R6 - Portões do Abismo
];
// Fase de chefe da campanha (10/10): ramp = multiplica a fase inteira; hp/dps = só o chefe (src/meta/stages.js)
// ramp 1,38→1,05 em 07/12/2026: o bot morria nas ondas 6–7 da fase 10, antes do chefe (R4–R6 em 0%).
const BOSS_STAGE={ramp:1.05,hp:1.65,dps:1.45};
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
