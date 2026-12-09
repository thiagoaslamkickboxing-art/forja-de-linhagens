const QUESTS=[
 // moedas dobradas em 30/11/2026 (compensa o casual pela evolução mais cara nos níveis 7–10 e pela fase repetida a 50%)
 {k:"wins",n:3,t:"Vença 3 fases",c:240},{k:"kills",n:150,t:"Derrote 150 inimigos",c:200},{k:"fuses",n:15,t:"Faça 15 fusões",c:200},
 {k:"stars",n:1,t:"Conclua uma fase com 3 estrelas",c:300},{k:"spells",n:3,t:"Use o Arquiteto 3 vezes",c:180},{k:"chests",n:2,t:"Abra 2 baús",c:160},
 {k:"waves",n:15,t:"Vença 15 ondas",c:200},{k:"t3",n:2,t:"Crie 2 guerreiros de nível 3",c:280}
];
const WEEKLY_Q=[
 {k:"wins",n:15,t:"Vença 15 fases",g:20},
 {k:"fuses",n:60,t:"Faça 60 fusões",g:20},
 {k:"legFuse",n:3,t:"Crie 3 guerreiros Lendários",g:20},
 {k:"bossKills",n:2,t:"Derrote 2 chefes",g:20},
 {k:"chalWins",n:3,t:"Vença 3 desafios",g:20}
];
const CAL_REWS=[
 {day:1,lbl:"100 moedas",coins:100},
 {day:2,lbl:"10 gemas",gems:10},
 {day:3,lbl:"Baú de Madeira + 150 moedas",coins:150,chest:"m"},
 {day:4,lbl:"15 gemas",gems:15},
 {day:5,lbl:"Baú de Prata",chest:"p"},
 {day:6,lbl:"20 gemas + 250 moedas",coins:250,gems:20},
 {day:7,lbl:"Baú de Ouro + 30 gemas",gems:30,chest:"o"}
];
const ACH_CATS=[
 {id:"bat",n:"Batalha"},{id:"fus",n:"Fusões"},{id:"col",n:"Coleção"},{id:"rei",n:"Reinos"},{id:"des",n:"Desafios"}
];
const ACH=[
 // Batalha (9)
 {id:"a_kills",cat:"bat",n:"Exterminador",d:"Derrote inimigos em batalha",g:[1000,10000,50000],r:[15,30,50],v:()=>P.st.kills||0},
 {id:"a_wins",cat:"bat",n:"Veterano de Guerra",d:"Vença batalhas em qualquer modo",g:[10,50,200],r:[10,25,40],v:()=>P.st.wins||0},
 {id:"a_waves",cat:"bat",n:"Muralha de Aço",d:"Vença ondas de inimigos",g:[50,300,1000],r:[10,20,35],v:()=>P.st.waves||0},
 {id:"a_boss",cat:"bat",n:"Caçador de Gigantes",d:"Derrote chefes em batalha",g:[5,25,100],r:[15,30,50],v:()=>P.st.bossKills||0},
 {id:"a_sum",cat:"bat",n:"Chamado às Armas",d:"Invoque heróis durante batalhas",g:[50,300,1500],r:[10,20,35],v:()=>P.st.summons||0},
 {id:"a_met",cat:"bat",n:"Mão do Arquiteto",d:"Use a habilidade do Arquiteto",g:[15,75,250],r:[10,20,35],v:()=>P.st.spells||0},
 {id:"a_ord",cat:"bat",n:"Mestre Arquiteto",d:"Evolua seus Arquitetos (níveis ganhos, somados)",g:[8,30,60],r:[10,20,35],v:()=>{const o=P.arch&&P.arch.own;let s=0;if(o)for(const k in o)s+=Math.max(0,((o[k]&&o[k].lv)||1)-1);return s}},
 {id:"a_perf",cat:"bat",n:"Muralha Intacta",d:"Vença fases com 100% da muralha",g:[5,25,100],r:[15,30,45],v:()=>P.st.perfectWins||0},
 {id:"a_lvl",cat:"bat",n:"Comandante Experiente",d:"Alcance níveis de jogador",g:[5,12,25],r:[15,30,50],v:()=>plvl()},
 // Fusões (9)
 {id:"a_fus",cat:"fus",n:"Mestre da Forja",d:"Realize fusões em batalha",g:[50,300,1500],r:[10,25,45],v:()=>P.st.fuses||0},
 {id:"a_t2",cat:"fus",n:"Segunda Geração",d:"Crie guerreiros de nível 2",g:[25,150,600],r:[10,20,35],v:()=>P.st.t2||0},
 {id:"a_t3",cat:"fus",n:"Terceira Geração",d:"Crie guerreiros de nível 3",g:[10,60,250],r:[15,25,45],v:()=>P.st.t3||0},
 {id:"a_t4",cat:"fus",n:"Ascensão Suprema",d:"Crie guerreiros de nível 4",g:[3,20,80],r:[15,30,50],v:()=>P.st.t4||0},
 {id:"a_rfus",cat:"fus",n:"Forja Rara",d:"Crie guerreiros fundidos Raros",g:[10,50,200],r:[10,20,35],v:()=>P.st.rareFuse||0},
 {id:"a_efus",cat:"fus",n:"Forja Épica",d:"Crie guerreiros fundidos Épicos",g:[5,25,100],r:[15,25,45],v:()=>P.st.epicFuse||0},
 {id:"a_lfus",cat:"fus",n:"Forja Lendária",d:"Crie guerreiros fundidos Lendários",g:[1,10,35],r:[20,35,50],v:()=>P.st.legFuse||0},
 {id:"a_glin",cat:"fus",n:"Linhagens Reveladas",d:"Descubra linhagens fundidas no grimório",g:[48,110,176],r:[15,30,50],v:()=>FUSED.filter(id=>P.found[id]).length}, // Etapa 5: 88→176 fundidos (antes 24/57/88)
 {id:"a_gver",cat:"fus",n:"Enciclopédia da Forja",d:"Descubra versões no grimório",g:[196,456,880],r:[20,35,50],v:()=>foundVerCount()}, // Etapa 5: 440→880 versões (antes 98/228/440)
 // Coleção (8)
 {id:"a_hown",cat:"col",n:"Recrutador",d:"Desbloqueie heróis de nível 1",g:[10,24,37],r:[15,30,50],v:()=>BASES.filter(id=>P.heroes[id]).length},
 {id:"a_hleg",cat:"col",n:"Companhia Lendária",d:"Desbloqueie heróis Lendários",g:[1,2,3],r:[15,30,50],v:()=>BASES.filter(id=>C[id].rar==="L"&&P.heroes[id]).length},
 {id:"a_upg",cat:"col",n:"Treinamento Contínuo",d:"Evolua heróis com cartas e moedas",g:[10,40,120],r:[10,20,40],v:()=>P.st.upgrades||0},
 {id:"a_maxh",cat:"col",n:"Campeões no Topo",d:"Leve heróis ao nível 10",g:[1,5,12],r:[20,35,50],v:()=>BASES.filter(id=>P.heroes[id]&&P.heroes[id].lv>=10).length},
 {id:"a_ch",cat:"col",n:"Caçador de Tesouros",d:"Abra baús de qualquer tipo",g:[10,50,200],r:[10,25,45],v:()=>P.st.chests||0},
 {id:"a_shop",cat:"col",n:"Cliente Fiel",d:"Faça compras na Loja",g:[5,25,100],r:[10,20,35],v:()=>P.st.shopBuys||0},
 {id:"a_schl",cat:"col",n:"Mestre das Escolas",d:"Complete fusões Lendárias de escolas inteiras",g:[1,4,8],r:[20,35,50],v:()=>Object.keys(SCH).filter(s=>schLegDone(s)).length}, // Fase B: 8 escolas (antes 1/3/6)
 {id:"a_log",cat:"col",n:"Guardião Dedicado",d:"Resgate dias no Calendário de Entrada",g:[7,21,50],r:[15,30,50],v:()=>P.st.logins||0},
 // Reinos (8)
 {id:"a_rdon",cat:"rei",n:"Conquistador de Reinos",d:"Conclua reinos no modo Normal",g:[1,3,6],r:[15,30,50],v:()=>REALMS.filter((_,r)=>realmDone(r)).length},
 {id:"a_rhrd",cat:"rei",n:"Senhor do Modo Difícil",d:"Conclua todos os reinos no Difícil",g:[1,3,6],r:[20,35,50],v:()=>REALMS.filter((_,r)=>stageStars(r,10,true)>0).length},
 {id:"a_star",cat:"rei",n:"Constelação",d:"Acumule estrelas nos 6 reinos",g:[30,90,180],r:[15,30,50],v:()=>REALMS.reduce((acc,_,r)=>acc+realmStars(r),0)},
 {id:"a_elit",cat:"rei",n:"Destruidor de Elites",d:"Vença fases Elite no mapa",g:[5,20,60],r:[10,25,40],v:()=>P.st.eliteWins||0},
 {id:"a_trea",cat:"rei",n:"Saqueador Real",d:"Vença fases de Tesouro no mapa",g:[3,12,30],r:[10,20,35],v:()=>P.st.treasureWins||0},
 {id:"a_schl2",cat:"rei",n:"Estrategista",d:"Vença fases Desafio no mapa",g:[3,12,30],r:[15,25,45],v:()=>P.st.stageChalWins||0},
 {id:"a_rchs",cat:"rei",n:"Baús dos Reinos",d:"Resgate baús de estrelas nos reinos",g:[3,10,18],r:[15,30,50],v:()=>Object.keys(P.rChests).length},
 {id:"a_endl",cat:"rei",n:"Sobrevivente da Fenda",d:"Alcance ondas altas na Fenda Sem Fim",g:[10,25,50],r:[15,30,50],v:()=>P.best||0},
 // Desafios (8)
 {id:"a_cwin",cat:"des",n:"Desafiante",d:"Vença partidas na aba Desafios",g:[5,25,80],r:[10,25,45],v:()=>P.st.chalWins||0},
 {id:"a_dwin",cat:"des",n:"Rotina de Aço",d:"Vença Desafios Diários",g:[3,15,45],r:[10,25,45],v:()=>P.st.dailyWins||0},
 {id:"a_wwin",cat:"des",n:"Maratonista",d:"Conclua Desafios Semanais completos",g:[1,4,12],r:[15,30,50],v:()=>P.st.weeklyWins||0},
 {id:"a_puz",cat:"des",n:"Mente Brilhante",d:"Resolva Quebra-cabeças fixos",g:[5,12,20],r:[15,30,50],v:()=>Object.keys(ensureChalState().puzzles).length},
 {id:"a_bhnt",cat:"des",n:"Algoz de Chefes",d:"Vença partidas na Caça ao Chefe",g:[3,12,30],r:[15,25,45],v:()=>P.st.bossHuntWins||0},
 {id:"a_loan",cat:"des",n:"Improvisador",d:"Vença partidas com Deck Emprestado",g:[3,10,25],r:[10,20,35],v:()=>P.st.loanWins||0},
 {id:"a_1hp",cat:"des",n:"Sem Um Arranhão",d:"Vença partidas no modo Sem Margem",g:[2,10,25],r:[15,30,50],v:()=>P.st.oneHpWins||0},
 {id:"a_meds",cat:"des",n:"Colecionador de Medalhas",d:"Acumule níveis de medalha nos Desafios",g:[3,10,21],r:[15,30,50],v:()=>Object.values(ensureChalState().medals).reduce((a,b)=>a+(b||0),0)}
];
