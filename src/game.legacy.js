"use strict";
const $=id=>document.getElementById(id);
const _WARNED=new Set();
function warnOnce(k,msg){if(_WARNED.has(k))return;_WARNED.add(k);console.warn("[Forja]",msg||k)}
function safeEntry(tbl,k,tName,fb){
  if(tbl&&k!=null&&Object.prototype.hasOwnProperty.call(tbl,k))return tbl[k];
  warnOnce(tName+":"+k,"Entrada ausente em "+tName+": "+k);
  return fb;
}

/* ================= dados ================= */
const FX={
  burn:{n:"Queimadura",d:"dano contínuo de fogo que se alastra para inimigos próximos"},
  slow:{n:"Lentidão",d:"gelo que reduz a velocidade do alvo"},
  stun:{n:"Paralisia",d:"chance de choque que paralisa por um instante"},
  poison:{n:"Veneno",d:"dano contínuo que acumula a cada acerto"},
  splash:{n:"Explosão",d:"dano em área ao redor do alvo"},
  chain:{n:"Corrente",d:"o ataque salta para outros inimigos"},
  crit:{n:"Crítico",d:"chance de causar dano triplo"},
  gold:{n:"Saque",d:"ouro extra ao abater"},
  weaken:{n:"Maldição",d:"o alvo passa a sofrer mais dano de todos"},
  knock:{n:"Empurrão",d:"chance de jogar o alvo para trás no caminho"},
  buff:{n:"Bênção",d:"aliados vizinhos atacam mais rápido"},
  exec:{n:"Execução",d:"dano extra contra inimigos com pouca vida"},
  frost:{n:"Caça ao lento",d:"dano extra contra inimigos lentos"}
};
const SCH={F:{n:"Fogo",c:"#ff8a3c"},G:{n:"Gelo",c:"#8fd3ff"},L:{n:"Luz",c:"#ffe27a"},N:{n:"Natureza",c:"#86d957"},R:{n:"Raio",c:"#b9a3ff"},S:{n:"Sombra",c:"#c06bd9"}};
const RAR={C:{n:"Comum",c:"#b8c0b8",m:1,k:1},R:{n:"Raro",c:"#5aa9ff",m:1.12,k:0.55},E:{n:"Épico",c:"#c07bff",m:1.25,k:0.3},L:{n:"Lendário",c:"#ffb83d",m:1.4,k:0.15},S:{n:"Supremo",c:"#fff3b0",m:1.89,k:0.15},D:{n:"Divino",c:"#fff0a6",m:1.20,k:0.1}};
// [id, nível de fusão, escola, nome, "raça,cabeça,arma,barba", matiz, matiz2, dano, cadência, alcance, efeitos, descrição, raridade (nível 1) ou receitas]
const ROSTER=[
 ["piro",1,"F","Piromante","humano,chapeu,cajado,0",14,42,3,2,3,[["burn",2]],"As chamas pulam de um inimigo para o outro.","C"],
 ["crio",1,"G","Criomante","humano,capuz,orbe,0",205,190,2,3,3,[["slow",2]],"Cada acerto deixa o alvo lento.","C"],
 ["xama",1,"R","Xamã da Tempestade","goblin,bandana,cajado,0",255,55,2,3,3,[["chain",1],["stun",1]],"O choque salta e às vezes paralisa.","C"],
 ["druida",1,"N","Druida","humano,folhas,cajado,1",120,90,2,3,3,[["poison",2]],"Espinhos venenosos que acumulam.","C"],
 ["ladino",1,"S","Ladino Halfling","halfling,capuz,adaga,0",285,45,2,5,1,[["gold",1]],"Ataques rápidos. Abates rendem ouro extra.","C"],
 ["cleriga",1,"L","Clérigo Real","humano,coroa,maca,0",45,200,1,3,2,[["buff",2]],"Acelera os aliados nas casas vizinhas.","C"],
 ["elfa",1,"N","Arqueira Élfica","elfo,capuz,arco,0",150,45,3,2,5,[["crit",2]],"Alcance enorme e flechas certeiras.","R"],
 ["anao",1,"F","Guerreiro Anão","anao,elmo,machado,1",28,45,4,2,1,[["splash",2],["knock",1]],"Golpes curtos que atingem todos em volta.","R"],
 ["necro",1,"S","Necromante","morto,capuz,foice,0",268,110,2,2,4,[["weaken",2],["poison",1]],"Amaldiçoa o alvo, que sofre mais dano de todos.","R"],
 ["lanceira",1,"G","Lanceira Glacial","elfo,elmo,lanca,0",195,200,3,3,2,[["slow",2],["knock",1]],"Estocadas geladas que seguram a fila.","R"],
 ["monge",1,"R","Monge do Trovão","humano,bandana,punhos,0",40,255,2,5,1,[["stun",2]],"Socos em rajada que atordoam.","R"],
 ["dragonesa",1,"F","Dragonesa Rubra","draconato,coroa,cajado,0",0,35,4,2,3,[["burn",3],["splash",2]],"Sopro de dragão em forma de feitiço.","E"],
 ["paladino",1,"L","Paladino","humano,elmo,espada,0",50,200,4,2,2,[["splash",2],["buff",2],["crit",1]],"Golpes sagrados em área e aura de combate.","E"],
 ["rainha",1,"G","Rainha do Inverno","elfo,coroa,orbe,0",212,180,3,3,3,[["slow",3],["splash",2]],"Congela grupos inteiros de uma vez.","E"],
 ["alquimista",1,"F","Alquimista Goblin","goblin,nenhum,orbe,0",25,40,3,3,3,[["splash",2],["burn",1]],"Arremessa frascos que explodem em chamas.","C"],
 ["brasa",1,"F","Cavaleira de Brasa","humano,elmo,espada,0",14,40,4,2,1,[["burn",2],["crit",2]],"Espada em brasa que incendeia quem enfrenta a linha.","R"],
 ["yeti",1,"G","Caçador de Yetis","humano,nenhum,arco,1",200,195,3,2,5,[["frost",2],["knock",1]],"Arpão de gelo: dano dobrado em inimigos lentos.","C"],
 ["bardo",1,"G","Bardo da Geada","humano,chapeu,livro,0",205,190,1,3,3,[["buff",3],["slow",1]],"Canções geladas que curam e apressam os vizinhos.","R"],
 ["sentinela",1,"G","Sentinela de Cristal","anao,nenhum,punhos,0",195,190,3,2,1,[["slow",3],["knock",1]],"Golem de gelo que segura a frente e deixa lento quem enfrenta.","E"],
 ["novica",1,"L","Noviça do Sino","humano,capuz,maca,0",48,50,1,3,2,[["buff",3]],"O sino sagrado cura e apressa os vizinhos.","C"],
 ["cacadora",1,"L","Caçadora de Bruxas","humano,chapeu,arco,0",30,50,3,2,4,[["crit",2],["exec",1],["weaken",1]],"Virotes de prata que marcam e executam.","R"],
 ["arcanjo",1,"L","Arcanjo Caído","humano,nenhum,lanca,0",45,55,4,2,2,[["splash",2],["crit",2]],"Uma vez por onda, destrói o primeiro inimigo que alcança a muralha.","E"],
 ["domadora",1,"N","Domadora de Lobos","humano,capuz,punhos,0",30,95,3,3,1,[["crit",1],["knock",2]],"Seu lobo morde e derruba quem chega perto.","C"],
 ["cogumelos",1,"N","Xamã dos Cogumelos","goblin,folhas,cajado,0",10,110,2,3,3,[["poison",3]],"Inimigos envenenados soltam esporos nos vizinhos ao morrer.","R"],
 ["ent",1,"N","Rei Ent Ancestral","elfo,folhas,cajado,0",90,60,2,3,3,[["buff",4],["stun",2],["poison",1]],"Raízes que prendem inimigos e curam muito os vizinhos.","L"],
 ["gnoma",1,"R","Engenhoqueira Gnoma","halfling,bandana,arco,0",30,200,2,4,4,[["chain",1]],"Torreta elétrica: a cada 4 ataques, dispara duas vezes.","C"],
 ["grifo",1,"R","Cavaleiro-Grifo","humano,nenhum,lanca,0",30,210,4,2,2,[["stun",2],["splash",1]],"Mergulho com lança de raio que atordoa a fila.","R"],
 ["tempestade",1,"R","Tempestade Viva","morto,nenhum,orbe,0",220,200,3,3,3,[["chain",3],["stun",1]],"Ao ser invocada, lança um raio em todos os inimigos.","E"],
 ["mercador",1,"S","Mercador Sombrio","humano,capuz,adaga,0",270,45,2,4,1,[["gold",2],["crit",1]],"Lâminas e lábia: cada abate rende ouro extra.","C"],
 ["corvos",1,"S","Lorde dos Corvos","morto,capuz,arco,0",260,300,3,2,5,[["weaken",3],["crit",1]],"Seus corvos marcam o inimigo mais forte da tela.","E"],
 ["runas",1,"R","Mestre das Runas","anao,chapeu,livro,1",240,55,3,3,4,[["chain",3],["crit",2],["stun",1]],"Cada runa lida é um relâmpago em cadeia.","L"],
 ["sombra",1,"S","Conde Vampiro","morto,capuz,espada,0",300,350,4,4,1,[["crit",3],["exec",2],["gold",1]],"Florete veloz e sede de sangue: termina quem está fraco.","L"],
 ["lanterna",1,"S","Bruxa da Lanterna","humano,chapeu,orbe,0",275,30,3,3,3,[["weaken",2],["burn",1]],"A chama da lanterna amaldiçoa e queima quem chega perto.","E"],

 ["forja",2,"F","Forjador Rúnico","anao,bandana,martelo,1",24,48,4,2,2,[["splash",3],["burn",2]],"Marteladas que espalham fagulhas em área.","FF"],
 ["vapor",2,"G","Mago do Vapor","humano,chapeu,orbe,0",190,20,3,3,3,[["splash",2],["slow",3]],"Nuvens escaldantes que atrasam grupos.","FG"],
 ["solar",2,"L","Cavaleiro Solar","humano,elmo,espada,0",42,15,4,2,2,[["burn",2],["crit",3]],"Lâmina em brasa abençoada pelo sol.","FL"],
 ["cinzas",2,"N","Druida das Cinzas","humano,folhas,cajado,1",40,20,3,3,3,[["burn",3],["poison",3]],"Queimada controlada: fogo e toxina juntos.","FN"],
 ["plasma",2,"R","Arauto do Plasma","goblin,chapeu,cajado,0",255,30,3,3,3,[["burn",2],["chain",3]],"Raios incandescentes que saltam e incendeiam.","FR"],
 ["magma",2,"F","Berserker de Magma","orc,bandana,punhos,0",6,35,5,2,1,[["burn",3],["knock",2]],"Punhos de lava que jogam o inimigo para trás.","FS"],
 ["nevasca",2,"G","Bruxa da Nevasca","humano,capuz,orbe,0",215,195,2,4,3,[["slow",3],["stun",2]],"Granizo que quase não deixa ninguém andar.","GG"],
 ["oraculo",2,"L","Oráculo de Cristal","elfo,coroa,livro,0",185,50,2,3,3,[["slow",2],["buff",3]],"Lê o futuro no gelo e apressa os aliados.","GL"],
 ["boreal",2,"N","Caçadora Boreal","elfo,chifres,arco,0",175,200,3,2,5,[["slow",2],["crit",3]],"Flechas de gelo com mira impecável.","GN"],
 ["lanceiroT",2,"R","Lanceiro da Tormenta","goblin,capuz,lanca,0",225,55,3,3,2,[["slow",2],["chain",3]],"Granizo e faísca na ponta da lança.","GR"],
 ["espectro",2,"S","Espectro Gélido","morto,capuz,adaga,0",250,190,3,4,1,[["slow",3],["weaken",2]],"O toque dele gela e fragiliza.","GS"],
 ["altacleriga",2,"L","Alta Clériga","humano,coroa,maca,0",52,45,2,3,2,[["buff",4],["stun",1]],"A bênção mais forte do nível 2.","LL"],
 ["bosque",2,"N","Guardiã do Bosque","elfo,coroa,cajado,0",105,50,2,3,3,[["buff",3],["poison",2]],"Abençoa todos os aliados em volta.","LN"],
 ["juiz",2,"L","Juiz do Trovão","anao,elmo,martelo,1",55,235,4,2,2,[["stun",3],["splash",2]],"A sentença cai como um raio sobre o grupo.","LR"],
 ["inquisidor",2,"S","Inquisidor Cinzento","humano,capuz,livro,0",265,45,3,2,4,[["weaken",3],["crit",2]],"Marca os condenados de longe.","LS"],
 ["feras",2,"N","Senhor das Feras","orc,folhas,lanca,0",95,30,4,2,2,[["poison",3],["knock",2]],"Lança envenenada com força de javali.","NN"],
 ["atirador",2,"R","Atirador Relâmpago","elfo,elmo,arco,0",60,250,3,3,4,[["chain",3],["crit",2]],"Uma flecha, vários alvos.","NR"],
 ["podre",2,"S","Senhor da Podridão","morto,folhas,foice,0",290,100,2,3,4,[["poison",3],["weaken",3]],"Esporos que apodrecem e fragilizam.","NS"],
 ["mongeT",2,"R","Monge da Tempestade","humano,bandana,punhos,1",235,55,3,5,1,[["stun",3],["chain",2]],"Cada soco descarrega um trovão.","RR"],
 ["lamina",2,"S","Lâmina Relâmpago","halfling,bandana,adaga,0",262,55,3,5,1,[["chain",2],["crit",3]],"Cortes tão rápidos que faíscam entre os alvos.","RS"],
 ["ceifador",2,"S","Ceifador do Crepúsculo","morto,coroa,foice,0",255,350,4,2,3,[["weaken",3],["crit",3],["gold",2]],"Marca, executa e recolhe o espólio.","SS"],

 ["tita",3,"F","Titã de Magma","orc,chifres,martelo,0",8,40,5,2,2,[["splash",4],["burn",4],["knock",3]],"Cada impacto é uma erupção.","FF FS"],
 ["fenix",3,"F","Invocador da Fênix","draconato,chapeu,cajado,0",20,50,4,3,3,[["burn",4],["crit",3],["splash",3]],"Chamas sagradas que renascem a cada golpe.","FL"],
 ["arquimago",3,"R","Arquimago da Tempestade","humano,chapeu,cajado,1",225,55,3,3,4,[["chain",4],["stun",3],["burn",2]],"Comanda raio e fogo ao mesmo tempo.","FR RR"],
 ["rainhaE",3,"G","Rainha do Gelo Eterno","elfo,coroa,orbe,0",200,185,3,3,4,[["slow",4],["splash",3],["stun",2]],"Onde ela olha, o caminho congela.","FG GG"],
 ["valquiria",3,"G","Valquíria Boreal","humano,elmo,espada,0",198,48,4,3,2,[["crit",4],["slow",3],["splash",2]],"Lâmina de gelo que varre a linha de frente.","GL GN"],
 ["furacao",3,"R","Senhor dos Furacões","goblin,chifres,lanca,0",245,60,3,4,2,[["chain",4],["slow",3],["crit",3]],"Vento, granizo e faísca num só golpe.","GR NR"],
 ["anciao",3,"N","Arquidruida Ancião","elfo,folhas,cajado,1",115,60,2,4,3,[["poison",4],["buff",4],["knock",2]],"A floresta inteira luta ao lado dele.","LN NN"],
 ["colosso",3,"N","Colosso de Espinhos","orc,folhas,punhos,0",80,20,5,2,1,[["poison",4],["burn",3],["splash",3]],"Punhos de sarça ardente.","FN"],
 ["hierofante",3,"L","Hierofante Dourado","humano,coroa,livro,1",48,200,2,3,3,[["buff",5],["stun",3],["splash",2]],"A maior bênção do jogo.","LL LR"],
 ["eclipse",3,"L","Arcanista do Eclipse","elfo,capuz,espada,0",280,48,4,3,2,[["weaken",4],["crit",4],["burn",2]],"Luz e sombra na mesma lâmina.","LS"],
 ["lich",3,"S","Rei Lich","morto,coroa,orbe,0",275,120,3,3,3,[["weaken",4],["poison",3],["gold",3]],"Tudo que ele toca definha e vira tesouro.","NS SS"],
 ["fantasma",3,"S","Assassino Fantasma","halfling,capuz,adaga,0",255,190,4,5,1,[["crit",5],["exec",3],["slow",2]],"Aparece só para terminar o serviço.","GS RS"],

 ["avatar",4,"R","Avatar dos Elementos","elfo,coroa,orbe,0",48,190,3,3,4,[["burn",2],["chain",2],["slow",2]],"Fogo, gelo e raio numa só entidade.","FG"],
 ["dragao",4,"F","Imperador Dragão","draconato,coroa,lanca,0",5,45,4,2,3,[["burn",4],["splash",3],["knock",4]],"O campo inteiro vira brasa.","FF"],
 ["glacial",4,"G","Titã Glacial","humano,chifres,martelo,1",205,185,5,2,2,[["slow",5],["splash",4],["stun",3]],"Cada martelada é uma avalanche.","GG"],
 ["trovao",4,"R","Senhor do Trovão","anao,coroa,livro,1",235,55,2,3,4,[["chain",2],["stun",2],["crit",3]],"O céu obedece a cada palavra.","RR"],
 ["vida",4,"N","Mãe da Floresta","elfo,folhas,cajado,0",100,48,4,4,1,[["buff",5],["poison",5],["crit",4]],"Tudo em volta dela cresce e ataca mais rápido.","NN"],
 ["abismo",4,"S","Soberano do Abismo","morto,chifres,foice,0",300,350,5,3,1,[["weaken",5],["crit",5],["exec",4],["splash",3]],"Onde ele aponta, nada sobrevive.","SS"],
 ["serafim",4,"L","Serafim da Aurora","humano,coroa,espada,0",46,56,5,4,0,[["buff",4],["splash",5],["crit",4]],"Asas de ouro que curam aliados e purificam a linha.","LL"],
 ["fenixI",4,"F","Fênix Imperial","draconato,coroa,cajado,0",18,52,3,3,3,[["burn",2],["crit",2],["splash",2]],"Chamas imperiais que renascem das próprias cinzas.","FL"],
 ["vulcano",4,"F","Colosso Vulcânico","orc,chifres,martelo,0",10,32,3,2,3,[["burn",3],["poison",2],["splash",2]],"Abre fissuras de lava e cinza tóxica sob os inimigos.","FN"],
 ["supernova",4,"R","Arauto da Supernova","humano,chapeu,orbe,0",28,255,3,3,4,[["burn",3],["chain",2],["stun",2]],"Libera descargas estelares de fogo e relâmpago.","FR"],
 ["inferno",4,"F","Senhor do Inferno","morto,chifres,espada,0",2,330,5,3,1,[["burn",5],["weaken",4],["exec",4],["splash",3]],"Lâmina maldita que marca e incinera os condenados.","FS"],
 ["valqC",4,"G","Valquíria Celestial","humano,elmo,lanca,0",196,52,5,4,0,[["slow",5],["crit",5],["buff",5],["splash",3]],"Investida sagrada de gelo que protege os aliados vizinhos.","GL"],
 ["mamute",4,"G","Mamute Ancestral","orc,chifres,punhos,0",208,180,5,4,0,[["slow",5],["knock",4],["splash",4]],"Colosso da tundra cujos passos congelam e derrubam a fila.","GN"],
 ["leviata",4,"G","Leviatã da Tormenta","draconato,chifres,orbe,0",214,240,4,3,3,[["slow",4],["chain",3],["stun",3]],"Convoca mares gelados e raios que estilhaçam o campo.","GR"],
 ["banshee",4,"S","Rainha Banshee","morto,coroa,orbe,0",262,195,3,3,4,[["slow",4],["weaken",4],["crit",3]],"Lamento glacial que marca e fragiliza os mais fortes.","GS"],
 ["arvoreS",4,"N","Guardião da Árvore Sagrada","elfo,folhas,cajado,1",112,52,3,4,2,[["buff",5],["stun",3],["poison",4],["splash",2]],"Raízes sagradas que fortalecem a linha e despertam brotos.","LN"],
 ["arcanjoR",4,"L","Arcanjo do Relâmpago","humano,coroa,lanca,0",52,235,4,3,3,[["chain",3],["stun",3],["crit",3]],"Mergulha dos céus num trovão dourado em cadeia.","LR"],
 ["eclipseL",4,"L","Senhor do Eclipse","elfo,capuz,espada,0",286,48,4,4,1,[["weaken",4],["crit",5],["exec",4],["splash",4]],"Unifica luz e sombra na mesma lâmina, forçando Eclipse.","LS"],
 ["hidra",4,"N","Hidra da Tempestade","draconato,chifres,arco,0",132,245,2,2,4,[["poison",2],["chain",2],["crit",2]],"Múltiplas cabeças que cospem toxina e relâmpago sem pausa.","NR"],
 ["praga",4,"S","Matriarca da Praga","morto,folhas,cajado,0",294,108,3,3,4,[["poison",4],["weaken",4],["splash",3]],"Semeia poças pestilentas que se alastram sem cessar.","NS"],
 ["ninjaR",4,"S","Imperador das Sombras Elétricas","halfling,bandana,adaga,0",258,56,3,4,1,[["chain",3],["crit",4],["exec",3]],"Cortes relâmpago que marcam, executam e encadeiam.","RS"],

 ["solD",5,"L","Deus do Sol","humano,coroa,cajado,0",48,54,5,4,0,[["buff",5],["splash",4],["crit",4]],"O soberano da aurora que ilumina e fortalece todo o campo.","LL FL LR LN"],
 ["infernoD",5,"F","Deus das Chamas","draconato,coroa,martelo,0",10,36,5,3,1,[["burn",5],["splash",4],["knock",3]],"Senhor primordial do fogo que incinera a linha inteira.","FF FG FR"],
 ["invernoD",5,"G","Deusa do Inverno","elfo,coroa,orbe,0",198,210,3,3,3,[["slow",4],["splash",3],["frost",3]],"Soberana do gelo eterno que paralisa exércitos inteiros.","GG GL GR"],
 ["gaiaD",5,"N","Gaia","elfo,folhas,cajado,0",112,52,5,4,0,[["buff",5],["poison",5],["stun",3]],"A mãe viva da natureza que ergue aliados e enraíza invasores.","NN FN GN NS"],
 ["trovaoD",5,"R","Deus da Tempestade","humano,coroa,orbe,0",238,56,3,3,3,[["chain",3],["stun",3],["crit",3]],"Comanda os céus em relâmpagos incessantes por todo o campo.","RR NR RS"],
 ["abismoD",5,"S","Deus do Abismo","morto,chifres,foice,0",286,340,4,3,2,[["weaken",4],["crit",4],["exec",4],["splash",3]],"Entidade do vazio que marca, enfraquece e ceifa os fracos.","SS FS GS LS"]
];
const C={},RES={2:{},3:{},4:{},5:{}},ORDER=[];
for(const r of ROSTER){
  const[id,tier,s,n,lk,h,h2,d0,c0,a0,fx,desc,rec]=r;
  let d=d0,c=c0,a=a0;const sum=d+c+a;if(sum>9){const k=9/sum;d*=k;c*=k;a*=k}
  const p=lk.split(",");
  C[id]={id,tier,s,n,h,h2,fx,desc,rec:tier>1?rec:"",rar:tier===1?rec:(tier===5?"D":""),look:{r:p[0],c:p[1],a:p[2],b:p[3]==="1",t:tier},
    dmg:10*(0.5+0.25*d)*Math.pow(2.3,tier-1),rate:0.5+0.3*c,range:1.2+0.35*a,fxm:Object.fromEntries(fx)};
  ORDER.push(id);
  if(tier>1)for(const k of rec.split(" "))RES[tier][k]=id;
}
const BASES=ORDER.filter(id=>C[id].tier===1);
const FUSED=ORDER.filter(id=>C[id].tier>1&&C[id].tier<5);
const GODS=ORDER.filter(id=>C[id].tier===5);
const RAR_ORD=["C","R","E","L","S"],RAR_V={C:1,R:2,E:3,L:4,S:5,D:6};
// Tabela editável de raridade quando os 2 heróis fundidos têm a MESMA raridade (regra do piso: nunca cai abaixo)
// Ordem em %: [C, R, E, L, S]
const FUSION_SAME={
  C:[70,25,4,1,0],
  R:[0,60,32,8,0],
  E:[0,0,72,26,2],
  L:[0,0,0,85,15],
  S:[0,0,0,0,100]
};
// Tabela editável de raridade quando os 2 heróis fundidos têm raridades DIFERENTES (por soma de pontos C=1..S=5)
// Ordem em %: [C, R, E, L, S]
const FUSION_SUM={
  3:[45,40,12,3,0],
  4:[25,45,24,6,0],
  5:[10,40,40,10,0],
  6:[0,25,55,20,0],
  7:[0,10,55,35,0],
  8:[0,0,35,55,10],
  9:[0,0,0,60,40]
};
// Garantia editável: cada fusão sem Lendário/Supremo soma 1 em P.pityL; ao chegar em FUSION_PITY_MAX, a próxima fusão garante Lendário+
const FUSION_PITY_MAX=40;
function fusionProbs(ra,rb){
  const a=RAR[ra]?ra:"C",b=RAR[rb]?rb:"C";
  if(a===b)return FUSION_SAME[a]||FUSION_SAME.C;
  const sum=(RAR_V[a]||1)+(RAR_V[b]||1);
  return FUSION_SUM[Math.max(3,Math.min(9,sum))]||FUSION_SUM[3];
}
function rollFusionRar(ra,rb,boost){
  const w=[...fusionProbs(ra,rb)];
  if(boost>0){
    // Catalisador: desloca até `boost`% das faixas mais baixas para cima sem violar o piso
    const firstNz=w.findIndex(v=>v>0);
    if(firstNz>=0&&firstNz<4){
      let shift=boost,moved=0;
      const hiStart=Math.max(2,firstNz+1);
      for(let i=firstNz;i<hiStart&&shift>0;i++){
        const tk=Math.min(w[i],shift);w[i]-=tk;shift-=tk;moved+=tk;
      }
      if(moved>0){
        if(hiStart<=2){w[2]+=moved*0.6;w[3]+=moved*0.4}
        else if(hiStart===3){w[3]+=moved*0.75;w[4]+=moved*0.25}
        else w[4]+=moved;
      }
    }
  }
  const tot=w[0]+w[1]+w[2]+w[3]+w[4];
  let r=Math.random()*tot;
  for(let i=0;i<5;i++){r-=w[i];if(r<0)return RAR_ORD[i]}
  return RAR_ORD[4];
}
/* ================= habilidades (ABIL), reações e linhagens ================= */
const TRIG={
  AO_INVOCAR:{ico:"✦",n:"Ao Invocar",c:"#ffe27a",d:"Dispara ao entrar em campo."},
  AO_FUNDIR:{ico:"❖",n:"Ao Fundir",c:"#c07bff",d:"Dispara ao ser usado numa fusão."},
  ULTIMO_SUSPIRO:{ico:"☠",n:"Último Suspiro",c:"#ff7a5c",d:"Dispara ao ser nocauteado."},
  AURA:{ico:"◎",n:"Aura",c:"#7bffb0",d:"Afeta aliados adjacentes (frente/trás/lados)."},
  ECO:{ico:"↻",n:"Eco",c:"#8fd3ff",d:"Repete o efeito com 50% de força."},
  MARCA:{ico:"⌖",n:"Marca",c:"#ff9ee0",d:"Alvo marcado recebe +25% de dano de todas as fontes."}
};
const TROLE={
  SUP:{n:"Suporte",c:"#7bffb0"},
  SUPP:{n:"Suporte",c:"#7bffb0"},
  ARM:{n:"Armadilheiro",c:"#ffad5c"},
  INV:{n:"Invocador",c:"#9fd3ff"},
  CAT:{n:"Catalisador",c:"#d79bff"},
  V:{n:"Vanguarda",c:"#ff8a6b"},
  A:{n:"Atirador",c:"#ffe27a"},
  M:{n:"Mago",c:"#b9a3ff"}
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
  prisaoBoss:0.75
};
// Habilidades editáveis dos 33 heróis-base (role: SUP/ARM/INV/CAT/V/A/M)
const ABIL={
  // 6 SUPORTES (SUP)
  cleriga:   {role:"SUP",trigs:["AURA"],auraSpd:0.14,auraHeal:0.04,desc:"Aura: +14% vel. ataque e cura 4% PV/s nos adjacentes."},
  novica:    {role:"SUP",trigs:["AURA","ECO"],auraSpd:0.10,auraHeal:0.035,echoCd:6,echoPct:0.5,desc:"Aura: +10% vel. e cura 3,5% PV/s; Eco 50% a cada 6 s na linha."},
  bardo:     {role:"SUP",trigs:["AURA"],auraSpd:0.12,auraSlow:0.22,desc:"Aura: +12% vel. ataque; aliados têm 22% de aplicar frost/slow."},
  paladino:  {role:"SUP",trigs:["AURA"],auraDmg:0.12,auraDr:0.10,desc:"Aura: +12% dano e -10% dano sofrido nos adjacentes."},
  ent:       {role:"SUP",trigs:["AURA","ULTIMO_SUSPIRO"],auraDmg:0.12,auraHeal:0.05,stunDur:1.2,desc:"Aura: cura 5% PV/s e +12% dano; Suspiro prende a coluna (1,2 s)."},
  lanterna:  {role:"SUP",trigs:["AURA","MARCA"],auraDmg:0.12,pulseCd:6.5,markDur:3.5,rad:1.9,desc:"Aura: +12% dano adjacente; pulso (6,5 s) aplica Marca e queimadura."},
  // 5 ARMADILHEIROS (ARM — máx. 2 armadilhas por herói)
  alquimista:{role:"ARM",trigs:["AO_INVOCAR","ECO"],trap:"espinhos",trapCd:8.0,trapMax:2,dmgPct:1.0,burnDur:2.5,echoPct:0.5,rad:1.0,desc:"Planta espinhos flamejantes (máx. 2); explode + Eco 50% em área."},
  yeti:      {role:"ARM",trigs:["AO_INVOCAR"],trap:"mina_gelo",trapCd:8.0,trapMax:2,dmgPct:0.65,slowF:0.40,slowDur:2.5,rad:1.1,desc:"Planta mina de gelo (máx. 2) que congela inimigos em área."},
  cogumelos: {role:"ARM",trigs:["AO_INVOCAR","ULTIMO_SUSPIRO"],trap:"poca",trapCd:7.5,trapMax:2,dmgPct:0.55,poisStacks:2,poisDur:3.5,rad:1.0,desc:"Planta poça tóxica (máx. 2); ao cair, deixa outra poça."},
  runas:     {role:"ARM",trigs:["AO_INVOCAR","ECO"],trap:"runa",trapCd:7.5,trapMax:2,dmgPct:0.9,stunDur:0.85,echoChance:0.30,echoPct:0.5,rad:0.95,desc:"Grava runa de raio (máx. 2, stun elétrico) com 30% de Eco 50%."},
  ladino:    {role:"ARM",trigs:["AO_INVOCAR"],trap:"espinhos",trapCd:8.5,trapMax:2,dmgPct:0.95,gold:2,rad:0.8,desc:"Planta espinhos sombrios (máx. 2); abate rende +2 ouro."},
  // 3 INVOCADORES (INV — 1 lacaio temporário em casa vazia até o fim da onda)
  domadora:  {role:"INV",trigs:["AO_INVOCAR"],minion:"lobo",mHp:0.55,mDmg:0.50,mRate:1.1,desc:"Invoca 1 Lobo em casa vazia até o fim da onda (55% PV, 50% dano)."},
  necro:     {role:"INV",trigs:["AO_INVOCAR","ULTIMO_SUSPIRO"],minion:"esqueleto",mHp:0.60,mDmg:0.45,mRate:0.95,markDur:3.5,rad:1.4,desc:"Invoca 1 Esqueleto até o fim da onda; ao cair, aplica Marca em área."},
  gnoma:     {role:"INV",trigs:["AO_INVOCAR"],minion:"torreta",mHp:0.45,mDmg:0.42,mRate:1.0,desc:"Instala 1 Torreta elétrica em casa vazia (corrente +1) até o fim da onda."},
  // 3 CATALISADORES (CAT — bônus ao serem usados em fusões)
  piro:      {role:"CAT",trigs:["AO_FUNDIR"],catLv:1,burnDur:2.0,desc:"Ao fundir: resultado ganha +1 nível na partida e incendeia a coluna."},
  crio:      {role:"CAT",trigs:["AO_FUNDIR"],catLv:1,slowDur:2.0,slowF:0.30,desc:"Ao fundir: resultado ganha +1 nível na partida e desacelera a coluna."},
  mercador:  {role:"CAT",trigs:["AO_FUNDIR"],catRar:10,catGold:12,desc:"Ao fundir: +10% de chance de raridade superior e +12 ouro."},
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
  // 6 DEUSES DE NÍVEL 5 (habilidade divina AO_INVOCAR global + 1 passiva forte; respeitam teto 8% PV/s e 1 reviver/onda)
  solD:      {role:"SUP",trigs:["AO_INVOCAR","AURA"],dmgPct:1.35,markDur:5.0,globalDmg:0.12,globalSpd:0.10,globalHeal:0.04,desc:"Ao invocar: Alvorada global (135% + Lumen + Marca 5 s + cura aliados). Passiva: todos aliados +12% dano, +10% vel. e cura 4% PV/s (teto 8%/s)."},
  infernoD:  {role:"V",trigs:["AO_INVOCAR","ECO"],dmgPct:1.55,burnDur:4.0,knock:0.6,echoEvery:4,echoPct:0.55,rad:2.1,reactBonus:0.25,desc:"Ao invocar: Cataclismo global (155% + burn + empurrão). Passiva: a cada 4 ataques, explosão flamejante (55%, raio 2,1) e +25% dano em VAPOR/PRAGA."},
  invernoD:  {role:"M",trigs:["AO_INVOCAR","ECO"],dmgPct:1.05,slowF:0.55,slowDur:3.5,stunDur:1.0,frostVuln:0.18,echoEvery:6,echoPct:0.35,targets:2,desc:"Ao invocar: Zero Absoluto global (105% + slow 55% 3,5 s + stun 1,0 s). Passiva: inimigos lentos levam +18% dano de todos; a cada 6 ataques, Eco glacial em 2 alvos."},
  gaiaD:     {role:"SUP",trigs:["AO_INVOCAR","AURA"],dmgPct:1.15,poisStacks:3,stunDur:1.0,globalDr:0.12,globalHeal:0.04,pulseCd:6.0,desc:"Ao invocar: Despertar global (115% + 3 poison + stun 1 s + ergue abatidos, máx. 1 reviver/onda). Passiva: aliados -12% dano sofrido, cura 4% PV/s e esporos a cada 6 s."},
  trovaoD:   {role:"M",trigs:["AO_INVOCAR","ECO"],dmgPct:1.15,stunDur:0.7,echoEvery:6,echoPct:0.35,targets:2,desc:"Ao invocar: Juízo dos Céus global (115% + stun elétrico 0,7 s em todos). Passiva: a cada 6 ataques, relâmpagos em 2 alvos (35% + stun elétrico 0,6 s)."},
  abismoD:   {role:"V",trigs:["AO_INVOCAR","MARCA"],dmgPct:1.25,markDur:4.5,markChance:0.50,execTh:0.15,desc:"Ao invocar: Fenda do Vazio global (125% + Umbra + Marca 4,5 s + fraqueza em todos). Passiva: golpes aplicam Umbra + 50% Marca e executam inimigos comuns <15% PV."}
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
  // Nível 1 (33)
  piro:["ARCANO","ELEMENTAL"], crio:["ARCANO","ELEMENTAL"], xama:["ARCANO"], druida:["ARCANO","FERA"],
  ladino:["SOMBRIO"], cleriga:["CELESTIAL"], elfa:["FERA"], anao:["GUERREIRO"],
  necro:["ARCANO","SOMBRIO"], lanceira:["GUERREIRO"], monge:["GUERREIRO"], dragonesa:["FERA","ELEMENTAL"],
  paladino:["GUERREIRO","CELESTIAL"], rainha:["ARCANO","ELEMENTAL"], alquimista:["ARCANO"], brasa:["GUERREIRO"],
  yeti:["FERA","GUERREIRO"], bardo:["CELESTIAL"], sentinela:["GUERREIRO","ELEMENTAL"], novica:["CELESTIAL"],
  cacadora:["CELESTIAL","SOMBRIO"], arcanjo:["CELESTIAL","GUERREIRO"], domadora:["FERA"], cogumelos:["FERA","SOMBRIO"],
  ent:["FERA","CELESTIAL"], gnoma:["ARCANO"], grifo:["GUERREIRO","FERA"], tempestade:["ELEMENTAL","ARCANO"],
  mercador:["SOMBRIO"], corvos:["SOMBRIO","FERA"], runas:["ARCANO"], sombra:["SOMBRIO","GUERREIRO"],
  lanterna:["SOMBRIO","ARCANO"],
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
  // Nível 5 — Deuses (6 — 2 tags por Deus)
  solD:["CELESTIAL","ARCANO"], infernoD:["ELEMENTAL","GUERREIRO"], invernoD:["ELEMENTAL","ARCANO"],
  gaiaD:["CELESTIAL","FERA"], trovaoD:["ELEMENTAL","CELESTIAL"], abismoD:["SOMBRIO","GUERREIRO"]
};
const heroTags=id=>LINEAGES[id]||[];
const heroTRole=id=>(ABIL[id]&&ABIL[id].role)||(C[id]&&C[id].role)||"V";
const FUSED_BY_SCH={};for(const s in SCH)FUSED_BY_SCH[s]=FUSED.filter(id=>C[id].s===s);
function unitName(c,rar){if(c.tier<2||c.tier===5)return c.n;if(rar==="E")return c.n+" Veterano";if(rar==="L")return c.n+" Desperto";if(rar==="S")return c.n+" Supremo";return c.n}
function unitFx(u){const c=C[u.cls];if(c.tier>=2&&(u.rar==="L"||u.rar==="S"||u.rar==="D")&&c.fx.length){const o=c.fx.map(f=>[f[0],f[1]]);o[0][1]=Math.min(6,o[0][1]+1);return o}return c.fx}
function unitFxm(u){const c=C[u.cls];if(c.tier>=2&&(u.rar==="L"||u.rar==="S"||u.rar==="D")&&c.fx.length){const m={...c.fxm};m[c.fx[0][0]]=Math.min(6,c.fx[0][1]+1);return m}return c.fxm}
const FUSE_LV={2:1,3:3,4:6,5:6};
// Fase de preparação editável (segundos), ouro por segundo poupado e auto-fechamento do card pós-fusão
const PREP_TIME={first:20,normal:10,boss:15};
const PREP_GOLD_PER_SEC=1;
const TIP_AUTOHIDE=2;
let selAutoHide=0;
function prepDurationFor(wNum){
  if(G&&G.ph&&G.ph.mode==="tutorial")return 999;
  if(wNum<=1)return PREP_TIME.first;
  if(G&&G.next&&G.next.list&&G.next.list.some(e=>e.k==="boss"))return PREP_TIME.boss;
  return PREP_TIME.normal;
}
const UPC=[3,8,16,28,44,66,94,128,170],UPG=[25,60,120,210,340,500,720,980,1300];
const CHESTS={
 m:{n:"Baú de Madeira",slots:5,coins:[25,45],w:{C:75,R:22,E:3,L:0},price:100,cur:"c",col:["#8a5a33","#5b3a22","#c9a66b"]},
 p:{n:"Baú de Prata",slots:6,coins:[60,100],w:{C:54.5,R:34,E:11,L:0.5},min:"R",price:300,cur:"c",col:["#b9c2c9","#7d8790","#eef2f4"]},
 o:{n:"Baú de Ouro",slots:8,coins:[150,250],w:{C:42,R:38,E:19.5,L:0.5},min:"E",price:180,cur:"g",col:["#e4b548","#a87a1c","#fff2b0"]},
 l:{n:"Baú Lendário",slots:6,coins:[250,400],w:{C:0,R:0,E:70,L:30},min:"L",price:900,cur:"g",col:["#9b4dff","#521d94","#ffb83d"]}
};
const CHEST_ORD=["m","p","o","l"];
// Altar de baús (GDD 7.1). Baús não são vendidos. Madeira não usa o altar: abre na hora. Tempos em minutos.
const ALTAR_SLOTS=4,CHEST_TIME={p:30,o:180,l:480},WIN_SPEEDUP_MIN=10,GEM_PER_MIN=0.2,LEG_EVERY=200;
// Bolsa de baús da campanha: 1 por vitória, ordem embaralhada; ao esvaziar, reembaralha
const CHEST_BAG={m:30,p:9,o:1};
const CHEST_NEW_W=2; // peso, no sorteio de cartas dos baús, de herói que o jogador ainda não tem
const chestConvert=t=>CHESTS[t]?Math.round((CHESTS[t].coins[0]+CHESTS[t].coins[1])/2):0;
// Garantia editável do Baú de Ouro: 1º Lendário garantido em PITY_FIRST baús; demais em PITY_MAX baús
const PITY_FIRST=8,PITY_MAX=20;
function pityCap(){return BASES.some(id=>C[id].rar==="L"&&P.heroes[id])?PITY_MAX:PITY_FIRST}
// Oferta do dia editável: 1 carta específica de escola liberada (raridade ponderada; troca à meia-noite)
const DAILY_OFFER_CFG={
  R:{w:62,price:40},
  E:{w:30,price:120},
  L:{w:8,price:350}
};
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
  {realm:3,schools:["R"],gods:false,legChest:false},     // Reino 3 Deserto
  {realm:4,schools:["G"],gods:false,legChest:false},     // Reino 4 Neve
  {realm:5,schools:["F"],gods:false,legChest:false},     // Reino 5 Vulcão
  {realm:6,schools:[],gods:true,legChest:true}           // Reino 6 Abismo (Deuses nível 5 + Baú Lendário)
];
const SAVE_VER=5; // v5: Escalada (P.esc). v3+: arenas (REALM_UNLOCK); v4: altar de baús (P.altar, P.bag, P.legCtr). Baús guardados em P.chests seguem abrindo na hora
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
const ST_INFO={
  normal:{n:"Normal",c:"#86d957",ico:""},
  elite:{n:"Elite",c:"#c07bff",ico:"✦"},
  treasure:{n:"Tesouro",c:"#ffd24a",ico:"◈"},
  challenge:{n:"Desafio",c:"#ff8a3c",ico:"⚡"},
  boss:{n:"Chefe",c:"#ff6b57",ico:"☠"}
};
const CHALLENGES=[
  {k:"noMeteor",n:"Sem Meteoro",d:"O feitiço Meteoro está bloqueado nesta fase."},
  {k:"twoSch",n:"Só 2 escolas no deck",d:"Monte um deck com no máximo 2 escolas diferentes."},
  {k:"fast30",n:"Inimigos 30% mais rápidos",d:"Todos os inimigos avançam 30% mais rápido."},
  {k:"halfGold",n:"Ouro inicial pela metade",d:"Você começa a batalha com metade do ouro inicial."},
  {k:"block15",n:"Colunas 1 e 5 bloqueadas",d:"Não é possível invocar nem mover heróis para as colunas 1 e 5."},
  {k:"fastNoMet",n:"Sem Meteoro e +30% velocidade",d:"Meteoro bloqueado e inimigos 30% mais rápidos."}
];
const NODES=[[18,86],[47,83],[77,76],[81,61],[51,57],[20,51],[19,35],[49,30],[78,24],[50,11]];
// Coordenadas relativas (x, y em 0..1) dos 10 nós de cada reino sobre map_<reino>.jpg (1088x3904)
// Abra com ?nodes=1 na URL e toque nas clareiras para ver [x, y] exatos.
const MAPNODES={
  forest:[[0.28,0.92],[0.68,0.84],[0.30,0.75],[0.70,0.66],[0.26,0.57],[0.68,0.48],[0.30,0.39],[0.70,0.30],[0.34,0.20],[0.50,0.10]],
  swamp: [[0.30,0.92],[0.70,0.83],[0.28,0.74],[0.68,0.65],[0.32,0.56],[0.70,0.47],[0.28,0.38],[0.66,0.29],[0.34,0.19],[0.50,0.09]],
  sand:  [[0.26,0.92],[0.68,0.84],[0.34,0.75],[0.72,0.66],[0.28,0.57],[0.66,0.48],[0.32,0.38],[0.70,0.29],[0.36,0.19],[0.50,0.09]],
  snow:  [[0.32,0.92],[0.70,0.83],[0.28,0.74],[0.66,0.65],[0.30,0.56],[0.72,0.47],[0.30,0.38],[0.68,0.29],[0.34,0.19],[0.50,0.09]],
  lava:  [[0.28,0.92],[0.70,0.84],[0.30,0.75],[0.68,0.66],[0.26,0.57],[0.70,0.48],[0.32,0.39],[0.68,0.29],[0.36,0.19],[0.50,0.09]],
  abyss: [[0.30,0.92],[0.68,0.83],[0.30,0.74],[0.70,0.65],[0.28,0.56],[0.68,0.47],[0.32,0.38],[0.70,0.29],[0.34,0.19],[0.50,0.09]]
};
const DEBUG_NODES=new URLSearchParams(location.search).get("nodes")==="1";
const REALM_CHESTS=[[10,"p"],[20,"p"],[30,"o"]];
const stageKey=(r,s,hard)=>hard?r+"-"+s+"-h":r+"-"+s;
const stageType=s=>s===10?"boss":s===9?"challenge":s===6?"treasure":(s===4||s===8)?"elite":"normal";
const stageWaves=s=>s===10?10:Math.min(10,5+Math.ceil(s/2));
const stageStars=(r,s,hard)=>P.stars[stageKey(r,s,hard)]||0;
const realmDone=r=>stageStars(r,10,false)>0;
function realmStars(r){let tot=0;for(let s=1;s<=10;s++)tot+=Math.max(stageStars(r,s,false),stageStars(r,s,true));return tot}
function isStageOpen(r,s,hard){
  if(r<0||r>=REALMS.length||s<1||s>10)return false;
  if(hard)return realmDone(r)&&(s===1||stageStars(r,s-1,true)>0||stageStars(r,10,true)>0);
  if(r===0&&s===1)return true;
  if(stageStars(r,10,false)>0)return true;
  return s===1?stageStars(r-1,10,false)>0:stageStars(r,s-1,false)>0;
}
function star3For(r,s,waves,chal){
  const mins=waves<=7?3:waves<=9?4:5;
  const opts=[{k:"max8",t:"Vencer com até 8 heróis no campo"},{k:"time",lim:mins*60,t:"Vencer antes de "+mins+" minutos"}];
  if(!(r===0&&s<=4))opts.push({k:"makeT3",t:"Criar um guerreiro de nível 3"});
  if(!(chal&&(chal.k==="noMeteor"||chal.k==="fastNoMet")))opts.push({k:"noMeteor",t:"Não usar Meteoro"});
  return opts[(r*7+s*3)%opts.length];
}
function checkStar3(o,g){
  if(!o)return true;
  if(o.k==="max8")return g.maxUnits<=8;
  if(o.k==="makeT3")return !!g.madeT3;
  if(o.k==="noMeteor")return g.meteors===0;
  if(o.k==="time")return g.battleT<=o.lim;
  return true;
}
function deckSchools(){return new Set(P.deck.map(id=>C[id]&&C[id].s).filter(Boolean)).size}
function makeStage(r,s,hard){
  const rm=REALMS[r],type=stageType(s),waves=stageWaves(s);
  const stageRamp=Math.pow(1.09,s-5.5)*1.193*(type==="elite"?0.93:type==="treasure"?1.12:type==="boss"?1.38:1);
  const factor=PH_HP[r]*stageRamp;
  const affix=type==="elite"?AFF[(r*3+(s===4?0:2))%AFF.length]:null;
  const chal=type==="challenge"?CHALLENGES[r%CHALLENGES.length]:null;
  return{r,s,hard:!!hard,endless:false,key:stageKey(r,s,hard),n:rm.n+" "+s+"/10"+(hard?" (Difícil)":""),rn:rm.n,th:rm.th,type,waves,factor,hpFactor:factor*(hard?1.8:1),bossHpMult:type==="boss"?1.65:1,bossDpsMult:type==="boss"?1.45:1,affix,chal,star3:star3For(r,s,waves,chal)};
}
function makeEndless(){return{r:6,s:0,hard:false,endless:true,key:"endless",n:"Fenda Sem Fim",rn:"Fenda Sem Fim",th:"abyss",type:"endless",waves:0,factor:1,hpFactor:1,affix:null,chal:null,star3:null}}
const MEDALS=[{n:"Sem medalha",ico:"—",c:""},{n:"Bronze",ico:"🥉",c:"m1"},{n:"Prata",ico:"🥈",c:"m2"},{n:"Ouro",ico:"🥇",c:"m3"}];
const DAILY_CHALS=[CHALLENGES[0],CHALLENGES[2],CHALLENGES[3],CHALLENGES[4],CHALLENGES[5]];
const PUZZLES=[
 {id:1,n:"Linha de Frente",th:"forest",r:0,waves:2,gold:0,fac:0.85,hint:"Coloque o Guerreiro Anão na frente e funda os dois Piromantes.",units:[["anao",1,2],["piro",1,0],["piro",3,0],["elfa",2,1]],pat:"linha",pool:["g","r"]},
 {id:2,n:"Fogo e Gelo",th:"forest",r:0,waves:2,gold:0,fac:0.9,hint:"Funda Fogo + Gelo para criar o Mago do Vapor contra batedores.",units:[["piro",0,1],["crio",4,1],["lanceira",2,2],["anao",3,2]],pat:"lança",pool:["r","g"]},
 {id:3,n:"Coração Sagrado",th:"forest",r:0,waves:2,gold:0,fac:0.95,hint:"Mova o Clérigo Real para o centro para acelerar todos os vizinhos.",units:[["cleriga",0,2],["elfa",1,1],["piro",3,1],["anao",2,0],["lanceira",2,2]],pat:"linha",pool:["g","b"]},
 {id:4,n:"Céus Sombrios",th:"swamp",r:1,waves:2,gold:0,fac:0.95,hint:"Voadores ignoram vanguarda: posicione arqueiros e funda Caçadora Boreal.",units:[["crio",0,2],["elfa",4,2],["yeti",2,0],["gnoma",1,1]],pat:"linha",pool:["f","f","g"]},
 {id:5,n:"Pinça Dupla",th:"swamp",r:1,waves:2,gold:0,fac:1.0,hint:"Os inimigos atacam pelas pontas: proteja as colunas 1 e 5.",units:[["anao",2,0],["lanceira",2,1],["piro",2,2],["crio",1,1],["druida",3,1]],pat:"pinça",pool:["g","r","a"]},
 {id:6,n:"Queimada Controlada",th:"swamp",r:1,waves:3,gold:0,fac:1.05,hint:"Combine Fogo + Natureza para derreter brutos com fogo e veneno.",units:[["piro",0,0],["druida",4,0],["piro",0,2],["druida",4,2],["sentinela",2,1]],pat:"lança",pool:["b","g","h"]},
 {id:7,n:"Raio em Cadeia",th:"sand",r:2,waves:3,gold:0,fac:1.05,hint:"Funda raios para multiplicar saltos elétricos contra o enxame.",units:[["xama",0,1],["xama",4,1],["monge",1,2],["gnoma",3,2],["piro",2,0]],pat:"enxame",pool:["m","r","g"]},
 {id:8,n:"Quebra-Escudos",th:"sand",r:2,waves:3,gold:0,fac:1.1,hint:"Escudeiros resistem a arqueiros: use magos e funda Espectro Gélido.",units:[["necro",0,2],["crio",4,2],["piro",1,1],["alquimista",3,1],["lanceira",2,2]],pat:"linha",pool:["a","a","g"]},
 {id:9,n:"Podridão e Emboscada",th:"sand",r:2,waves:3,gold:0,fac:1.15,hint:"Funda Natureza + Sombra para maldição e veneno em área.",units:[["druida",1,2],["necro",3,2],["domadora",0,1],["ladino",4,1],["cogumelos",2,0]],pat:"pinça",pool:["l","h","g"]},
 {id:10,n:"Lâmina Solar",th:"snow",r:3,waves:3,gold:0,fac:1.2,hint:"Funda Fogo + Luz e Luz + Luz para maximizar aura e crítico.",units:[["piro",0,2],["cleriga",4,2],["brasa",1,1],["novica",3,1],["paladino",2,2]],pat:"lança",pool:["b","s","g"]},
 {id:11,n:"Despertar da Fênix",th:"snow",r:3,waves:3,gold:0,fac:1.25,hint:"Monte duas fusões de nível 2 (Fogo/Luz) e funda na Fênix (nível 3).",units:[["piro",0,2],["piro",1,2],["cleriga",3,2],["novica",4,2],["anao",2,1],["elfa",2,2]],pat:"linha",pool:["g","b","s"]},
 {id:12,n:"Lança da Valquíria",th:"snow",r:3,waves:3,gold:0,fac:1.3,hint:"Crie Oráculo + Boreal e una os dois na Valquíria Boreal (nível 3).",units:[["crio",0,2],["cleriga",1,2],["crio",3,2],["druida",4,2],["lanceira",2,0],["yeti",2,1]],pat:"lança",pool:["r","f","b"]},
 {id:13,n:"Tempestade Arcana",th:"lava",r:4,waves:3,gold:0,fac:1.3,hint:"Funda Plasma + Monge da Tempestade para erguer o Arquimago (nível 3).",units:[["piro",0,2],["xama",1,2],["monge",3,2],["gnoma",4,2],["alquimista",2,1],["grifo",2,0]],pat:"enxame",pool:["m","f","a"]},
 {id:14,n:"Guardião da Mata",th:"lava",r:4,waves:3,gold:0,fac:1.35,hint:"Funda Bosque + Feras para invocar o Arquidruida Ancião (nível 3).",units:[["druida",0,2],["cleriga",1,2],["domadora",3,2],["cogumelos",4,2],["novica",2,1],["elfa",2,2]],pat:"pinça",pool:["b","l","h"]},
 {id:15,n:"Trono do Lich",th:"lava",r:4,waves:3,gold:0,fac:1.4,hint:"Funda Podridão + Ceifador para despertar o Rei Lich (nível 3).",units:[["necro",0,2],["druida",1,2],["ladino",3,2],["mercador",4,2],["lanterna",2,1],["corvos",2,2]],pat:"linha",pool:["a","s","b"]},
 {id:16,n:"Fúria do Titã",th:"lava",r:4,waves:4,gold:0,fac:1.45,hint:"Crie Forjador + Magma e una-os no Titã de Magma (nível 3).",units:[["piro",0,2],["anao",1,2],["brasa",3,2],["ladino",4,2],["alquimista",2,1],["dragonesa",2,0]],pat:"lança",pool:["b","b","a"]},
 {id:17,n:"Inverno Eterno",th:"snow",r:4,waves:4,gold:0,fac:1.5,hint:"Crie Vapor + Nevasca para congelar o campo com a Rainha do Gelo.",units:[["crio",0,2],["piro",1,2],["lanceira",3,2],["yeti",4,2],["bardo",2,1],["sentinela",2,0]],pat:"pinça",pool:["r","l","f"]},
 {id:18,n:"Lâmina do Eclipse",th:"abyss",r:5,waves:4,gold:0,fac:1.55,hint:"Funda Inquisidor + Alta Clériga para forjar o Arcanista do Eclipse.",units:[["cleriga",0,2],["necro",1,2],["paladino",3,2],["novica",4,2],["lanterna",2,1],["cacadora",2,2]],pat:"linha",pool:["s","b","h"]},
 {id:19,n:"Olho do Furacão",th:"abyss",r:5,waves:4,gold:0,fac:1.6,hint:"Combine Lanceiro da Tormenta + Atirador Relâmpago no Senhor dos Furacões.",units:[["crio",0,2],["xama",1,2],["druida",3,2],["monge",4,2],["elfa",2,2],["grifo",2,0]],pat:"enxame",pool:["f","m","a"]},
 {id:20,n:"Colosso Final",th:"abyss",r:5,waves:4,gold:0,fac:1.7,hint:"Forje o Colosso de Espinhos com aura de suporte no centro da linha!",units:[["piro",0,2],["druida",1,2],["alquimista",3,2],["cogumelos",4,2],["anao",1,0],["domadora",3,0],["cleriga",2,1],["bardo",2,2]],pat:"lança",pool:["b","s","f","h"]}
];
function weekId(){const d=new Date(),day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function fmtNextMonday(){const now=new Date(),day=(now.getDay()+6)%7,dl=7-day,nxt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+dl,0,0,0),sec=Math.max(0,Math.floor((nxt-now)/1000)),dd=Math.floor(sec/86400),hh=Math.floor((sec%86400)/3600),mm=Math.floor((sec%3600)/60);return(dd>0?dd+"d ":"")+String(hh).padStart(2,"0")+"h "+String(mm).padStart(2,"0")+"m"}
function fmtTime(sec){const s=Math.max(0,Number(sec)||0),m=Math.floor(s/60),r=s-m*60;return String(m).padStart(2,"0")+":"+r.toFixed(1).padStart(4,"0")}
function pickN(arr,n,R){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,Math.min(n,a.length))}
function dailyConfig(){
  const d=today(),R=rng(d*73+19);
  const r=Math.floor(R()*REALMS.length);
  const chal=DAILY_CHALS[Math.floor(R()*DAILY_CHALS.length)];
  const owned=BASES.filter(id=>P.heroes[id]);
  const deck=pickN(owned.length?owned:["druida","domadora","cleriga","novica"],6,R);
  return{day:d,r,th:REALMS[r].th,rn:REALMS[r].n,chal,deck,waves:8,factor:PH_HP[r]*1.15};
}
function weeklyConfig(){
  const wk=weekId(),R=rng(wk*41+7);
  const r0=Math.floor(R()*REALMS.length);
  return{wk,steps:[
    {step:0,r:r0,th:REALMS[r0].th,rn:REALMS[r0].n,waves:6,factor:1.25,boss:false},
    {step:1,r:(r0+2)%6,th:REALMS[(r0+2)%6].th,rn:REALMS[(r0+2)%6].n,waves:7,factor:1.85,boss:false},
    {step:2,r:(r0+4)%6,th:REALMS[(r0+4)%6].th,rn:REALMS[(r0+4)%6].n,waves:8,factor:2.45,boss:true}
  ]};
}
let loanSeed=Math.floor(Math.random()*1e6);
function loanDeck(sd){return pickN(BASES,6,rng(sd||loanSeed))}
function oneHpConfig(){const d=today(),R=rng(d*97+11),r=Math.floor(R()*REALMS.length);return{day:d,r,th:REALMS[r].th,rn:REALMS[r].n,waves:7,factor:1.45}}
function unlockedBosses(){return BOSS_ORDER.filter((th,i)=>P.bosses[th]||realmDone(i))}
function ensureChalState(){
  if(!P.chal||typeof P.chal!=="object")P.chal={medals:{},dailyDay:0,weeklyWk:0,weeklyStep:0,weeklyHp:100,weeklyDone:0,puzzles:{},bossWk:0,bossWkGot:{},bossBest:{},oneHpDay:0,speedTop:[]};
  const c=P.chal;
  if(!c.medals)c.medals={};if(!c.puzzles)c.puzzles={};if(!c.bossWkGot)c.bossWkGot={};if(!c.bossBest)c.bossBest={};if(!Array.isArray(c.speedTop))c.speedTop=[];
  const wk=weekId();
  if(c.weeklyWk!==wk){c.weeklyWk=wk;c.weeklyStep=0;c.weeklyHp=100}
  if(c.bossWk!==wk){c.bossWk=wk;c.bossWkGot={}}
  return c;
}
function awardMedal(mode,lvl){
  const c=ensureChalState();
  if(lvl>(c.medals[mode]||0))c.medals[mode]=lvl;
}
function escSeason(){return Math.floor((Math.floor(Date.now()/864e5)-ESC_SEASON_DAY0)/(7*ESC_SEASON_WEEKS))+1} // Temporada 1 começa em 29/11/2026 (UTC)
const escSeasonNum=()=>Math.max(1,escSeason());
function escSeasonLeftMs(){const days=ESC_SEASON_DAY0+Math.max(1,escSeason())*7*ESC_SEASON_WEEKS;return Math.max(0,days*864e5-Date.now())}
function escLgOf(pts){let l=1;for(let i=0;i<ESC_LEAGUES.length;i++)if(pts>=ESC_LEAGUES[i].e)l=i+1;return l}
function escState(){
  if(!P.esc||typeof P.esc!=="object")P.esc={pts:0,maxLg:1,season:0,seasonMax:1,first:{},w:0,l:0,hist:[],lastReward:null};
  const e=P.esc;
  e.pts=Math.max(0,Math.floor(Number(e.pts)||0));
  e.maxLg=Math.max(1,Math.min(ESC_LEAGUES.length,Math.floor(Number(e.maxLg)||1)));
  e.seasonMax=Math.max(1,Math.min(ESC_LEAGUES.length,Math.floor(Number(e.seasonMax)||1)));
  if(!e.first||typeof e.first!=="object")e.first={};
  if(!Array.isArray(e.hist))e.hist=[];
  e.w=Math.max(0,Math.floor(Number(e.w)||0));e.l=Math.max(0,Math.floor(Number(e.l)||0));
  return e;
}
// Vira a temporada se preciso: prêmio pela liga máxima e reset suave. Devolve o prêmio (ou null).
function escSeasonTick(){
  const e=escState(),s=escSeason();
  if(!e.season){e.season=s;e.seasonMax=Math.max(e.seasonMax,escLgOf(e.pts));return null}
  if(s<=e.season)return null; // relógio voltou: nunca paga a mesma temporada de novo
  const prevMax=Math.max(e.seasonMax||1,escLgOf(e.pts)),band=ESC_LEAGUES[prevMax-1].f,gems=ESC_SEASON_GEMS[band]||0;
  const played=e.w+e.l>0;
  if(played)P.gems+=gems;
  if(played)e.hist=e.hist.concat([{s:e.season,lg:prevMax}]).slice(-12);
  if(escLgOf(e.pts)>ESC_SOFT_RESET_LG)e.pts=ESC_LEAGUES[ESC_SOFT_RESET_LG-1].e;
  e.season=s;e.seasonMax=escLgOf(e.pts);
  e.lastReward=played?{s:e.hist.length?e.hist[e.hist.length-1].s:s-1,lg:prevMax,gems}:null;
  return e.lastReward;
}
function escBestTitle(){const e=escState();let b=-1;for(const h of e.hist)b=Math.max(b,ESC_LEAGUES[h.lg-1].f);return b>=0?ESC_BANDS[b].n:""}
function makeChallengeStage(sp){
  const m=sp.mode;
  if(m==="tutorial"&&window.TUT)return window.TUT.makeStage();
  if(m==="esc"){
    const lg=escLgOf(escState().pts),L=ESC_LEAGUES[lg-1],B=ESC_BANDS[L.f],r=B.r,rm=REALM_MULT[r]||{hp:1,d:1},M=ESC_MULT[lg-1];
    return{mode:m,lg,r,s:5,hard:false,endless:false,key:"c_esc",n:"Escalada · "+L.n,rn:REALMS[r].n,th:REALMS[r].th,type:"boss",waves:L.w,factor:M*Math.pow(rm.d,-1/0.85),hpFactor:M/rm.hp,bossHpMult:1.65,bossDpsMult:1.45,affix:null,affixes:B.aff.map(i=>AFF[i]).filter(Boolean),chal:null};
  }
  if(m==="daily"){
    const dc=dailyConfig();
    return{mode:m,r:dc.r,s:1,hard:false,endless:false,key:"c_daily",n:"Desafio Diário · "+dc.rn,rn:dc.rn,th:dc.th,type:"challenge",waves:dc.waves,factor:dc.factor,hpFactor:dc.factor,affix:null,chal:dc.chal,deck:dc.deck,seed:dc.day*17+3};
  }
  if(m==="weekly"){
    const wc=weeklyConfig(),c=ensureChalState(),stIdx=Math.max(0,Math.min(2,sp.step!=null?sp.step:c.weeklyStep)),stObj=wc.steps[stIdx];
    return{mode:m,step:stIdx,r:stObj.r,s:stIdx+1,hard:false,endless:false,key:"c_weekly_"+stIdx,n:"Semanal "+(stIdx+1)+"/3 · "+stObj.rn,rn:stObj.rn,th:stObj.th,type:stObj.boss?"boss":"normal",waves:stObj.waves,factor:stObj.factor,hpFactor:stObj.factor,affix:null,chal:null,startLives:stIdx===0?100:Math.max(1,c.weeklyHp||100),seed:wc.wk*13+stIdx*31};
  }
  if(m==="puzzle"){
    const pz=PUZZLES.find(x=>x.id===sp.pid)||PUZZLES[0];
    return{mode:m,pid:pz.id,puzzle:pz,r:pz.r,s:pz.id,hard:false,endless:false,key:"c_puz_"+pz.id,n:"Quebra-cabeça #"+pz.id+" · "+pz.n,rn:pz.n,th:pz.th,type:"normal",waves:pz.waves,factor:pz.fac,hpFactor:pz.fac,affix:null,chal:null,noSummon:true,startGold:pz.gold,presetUnits:pz.units,allowFuse:3,seed:4200+pz.id*131};
  }
  if(m==="boss"){
    const th=BOSS[sp.th]?sp.th:"forest",r=Math.max(0,BOSS_ORDER.indexOf(th));
    return{mode:m,bossTh:th,r,s:10,hard:false,endless:false,key:"c_boss_"+th,n:"Caça · "+BOSS[th][1],rn:BOSS[th][1],th,type:"boss",waves:1,factor:PH_HP[r]*1.3,hpFactor:PH_HP[r]*1.3,bossHpMult:3,bossDpsMult:1.35,startGold:260+40*r,affix:null,chal:null,timed:true};
  }
  if(m==="loan"){
    const sd=sp.seed||loanSeed,dk=loanDeck(sd),r=Math.floor(rng(sd+5)()*REALMS.length);
    return{mode:m,r,s:5,hard:false,endless:false,key:"c_loan",n:"Deck Emprestado (Nv 5)",rn:REALMS[r].n,th:REALMS[r].th,type:"normal",waves:7,factor:1.9,hpFactor:1.9,affix:null,chal:null,deck:dk,fixedLv:5,seed:sd};
  }
  if(m==="onehp"){
    const oc=oneHpConfig();
    return{mode:m,r:oc.r,s:5,hard:false,endless:false,key:"c_onehp",n:"Sem Margem (1 PV)",rn:oc.rn,th:oc.th,type:"normal",waves:oc.waves,factor:oc.factor,hpFactor:oc.factor,affix:null,chal:null,maxLives:1,startLives:1,seed:oc.day*29+5};
  }
  // speed (Contra o Tempo)
  return{mode:"speed",r:2,s:5,hard:false,endless:false,key:"c_speed",n:"Contra o Tempo",rn:"Ruínas de Areia",th:"sand",type:"normal",waves:10,factor:1.75,hpFactor:1.75,affix:null,chal:null,timed:true};
}
function normSpec(spec){
  if(spec&&spec.mode)return{...spec,endless:false};
  if(typeof spec==="number")return spec>=6?{endless:true}:{r:Math.max(0,Math.min(5,spec)),s:10,hard:false,endless:false};
  if(spec&&spec.endless)return{endless:true};
  return{r:Math.max(0,Math.min(5,Number(spec&&spec.r)||0)),s:Math.max(1,Math.min(10,Number(spec&&spec.s)||1)),hard:!!(spec&&spec.hard),endless:false};
}

/* ================= Escalada (ligas) — GDD §6.1 =================
   Valores editáveis, calibrados com o bot headless em 29/11/2026 (escalada/fase-a-resultados.md).
   e: Brasões para entrar na liga · w: ondas · f: faixa (0 Ferro, 1 Bronze, 2 Prata, 3 Ouro, 4 Astral) */
const ESC_LEAGUES=[
  {n:"Ferro I",e:0,w:10,f:0},{n:"Ferro II",e:120,w:10,f:0},{n:"Ferro III",e:240,w:10,f:0},
  {n:"Bronze I",e:360,w:10,f:1},{n:"Bronze II",e:560,w:10,f:1},{n:"Bronze III",e:760,w:12,f:1},
  {n:"Prata I",e:960,w:12,f:2},{n:"Prata II",e:1260,w:12,f:2},{n:"Prata III",e:1560,w:12,f:2},
  {n:"Ouro I",e:1860,w:12,f:3},{n:"Ouro II",e:2260,w:14,f:3},{n:"Ouro III",e:2660,w:14,f:3},
  {n:"Astral I",e:3060,w:14,f:4},{n:"Astral II",e:3660,w:14,f:4},{n:"Astral III",e:4260,w:14,f:4}
];
const ESC_BANDS=[ // r: reino usado para tema, chefe e composição da horda · aff: índices de AFF (sem "Escudos", que facilita)
  {n:"Ferro",ico:"⚒",c:"#9aa4ae",r:1,aff:[]},
  {n:"Bronze",ico:"🛡",c:"#cd8a4e",r:2,aff:[0]},
  {n:"Prata",ico:"⚔",c:"#d9e1ea",r:3,aff:[0,1]},
  {n:"Ouro",ico:"♛",c:"#f2c14e",r:4,aff:[0,1,2]},
  {n:"Astral",ico:"✦",c:"#b58cff",r:5,aff:[0,1,2,3]}
];
const ESC_MULT=[1.0,1.3,1.6,1.9,2.2,2.5,2.8,3.1,3.4,3.7,4.0,4.3,4.6,4.9,5.2]; // vida efetiva dos inimigos por liga (dano = mult^0,85)
const ESC_WIN=30,ESC_WALL_BONUS=10,ESC_LOSS=20; // Brasões: vitória +30 (+até 10 pela muralha), derrota −20
const ESC_FLOOR_MAX=3;       // nas ligas 1..3 não se cai abaixo da entrada da liga
const ESC_COINS=100;         // moedas por vitória (menos que a campanha: excesso de moedas, GDD §13)
const ESC_FIRST_GEMS=[0,5,5,10,10,10,15,15,15,20,20,20,30,30,30]; // gemas na 1ª vez em cada liga (uma vez por conta)
const ESC_SEASON_WEEKS=4,ESC_SOFT_RESET_LG=9; // temporada de 4 semanas (UTC, a partir de ESC_SEASON_DAY0); acima da liga 9 volta à entrada dela
const ESC_SEASON_DAY0=20786; // dia (desde 1970, UTC) de 29/11/2026, início da Temporada 1
const ESC_SEASON_GEMS=[10,20,40,60,100]; // prêmio de fim de temporada pela faixa da liga MÁXIMA alcançada
const escUnlocked=()=>realmDone(1); // libera ao vencer o chefe do Reino 2
/* ================= progresso ================= */
const LS="forja-progresso-v2";
let P={v:SAVE_VER,legacySchools:[],xp:0,stars:{},rChests:{},chal:{medals:{},dailyDay:0,weeklyWk:0,weeklyStep:0,weeklyHp:100,weeklyDone:0,puzzles:{},bossWk:0,bossWkGot:{},bossBest:{},oneHpDay:0,speedTop:[]},found:{},foundR:{},bestRar:{},best:0,coins:0,gems:0,bosses:{},heroes:{},deck:[],decks:[{name:"Deck 1",cards:[]},{name:"Deck 2",cards:[]},{name:"Deck 3",cards:[]}],activeDeck:0,chests:{m:0,p:0,o:0,l:0},altar:[],altarLast:0,altarWait:null,bag:null,legCtr:0,esc:null,tut:0,pity:0,pityL:0,q:null,wq:null,cal:{step:0,last:0,cycles:0},st:{},ach:{},shop:null,codes:[],cfg:{godVid:"first",introVid:"first",sfxVol:1,fxq:"alto"}};
let docRef=null,saving=false,dirty=false;
function mergeP(s){
  if(!s||typeof s!=="object")return;
  const srcVer=Math.floor(Number(s.v)||0);
  const isLegacySave=srcVer<3; // migração de escolas só para saves anteriores à v3
  P.v=SAVE_VER;
  if(!Array.isArray(P.legacySchools))P.legacySchools=[];
  if(Array.isArray(s.legacySchools)){
    for(const sc of s.legacySchools)if(SCH[sc]&&!P.legacySchools.includes(sc))P.legacySchools.push(sc);
  }
  if(isLegacySave&&s.heroes&&typeof s.heroes==="object"){
    for(const k in s.heroes)if(C[k]&&C[k].tier===1&&C[k].s&&!P.legacySchools.includes(C[k].s))P.legacySchools.push(C[k].s);
  }
  P.xp=Math.max(P.xp,Math.floor(Number(s.xp)||0));P.best=Math.max(P.best,Math.floor(Number(s.best)||0));
  for(const k in (s.stars||{})){
    const v=Math.min(3,Math.floor(Number(s.stars[k])||0));if(v<=0)continue;
    if(/^[0-5]$/.test(k)){const nk=k+"-10";P.stars[nk]=Math.max(P.stars[nk]||0,v)}
    else if(/^[0-5]-(?:[1-9]|10)(?:-h)?$/.test(k))P.stars[k]=Math.max(P.stars[k]||0,v);
  }
  for(const k in (s.rChests||{}))if(s.rChests[k]&&/^[0-5]_(?:10|20|30)$/.test(k))P.rChests[k]=1;
  if(s.chal&&typeof s.chal==="object"){
    const sc=s.chal,dc=ensureChalState();
    for(const k in (sc.medals||{}))dc.medals[k]=Math.max(dc.medals[k]||0,Math.min(3,Math.floor(Number(sc.medals[k])||0)));
    dc.dailyDay=Math.max(dc.dailyDay||0,Math.floor(Number(sc.dailyDay)||0));
    dc.oneHpDay=Math.max(dc.oneHpDay||0,Math.floor(Number(sc.oneHpDay)||0));
    dc.weeklyDone=Math.max(dc.weeklyDone||0,Math.floor(Number(sc.weeklyDone)||0));
    if(Number(sc.weeklyWk)===weekId()){dc.weeklyWk=weekId();dc.weeklyStep=Math.max(dc.weeklyStep||0,Math.min(2,Math.floor(Number(sc.weeklyStep)||0)));dc.weeklyHp=Math.max(1,Math.min(100,Math.floor(Number(sc.weeklyHp)||100)))}
    for(const k in (sc.puzzles||{}))if(sc.puzzles[k])dc.puzzles[k]=1;
    if(Number(sc.bossWk)===weekId()){dc.bossWk=weekId();for(const k in (sc.bossWkGot||{}))if(sc.bossWkGot[k])dc.bossWkGot[k]=1}
    for(const k in (sc.bossBest||{})){const t=Number(sc.bossBest[k]);if(t>0)dc.bossBest[k]=dc.bossBest[k]?Math.min(dc.bossBest[k],t):t}
    if(Array.isArray(sc.speedTop)){
      const all=[...dc.speedTop,...sc.speedTop.filter(x=>x&&Number(x.t)>0).map(x=>({t:Number(x.t),d:Number(x.d)||0}))];
      all.sort((a,b)=>a.t-b.t);
      dc.speedTop=all.slice(0,10);
    }
  }
  const hasFR=!!(s.foundR&&typeof s.foundR==="object");
  for(const k in (s.found||{}))if(C[k]){P.found[k]=1;if(C[k].tier>1&&C[k].tier<5&&!hasFR){(P.foundR[k]||(P.foundR[k]={})).C=1}}
  if(hasFR)for(const k in s.foundR)if(C[k]&&C[k].tier>1&&s.foundR[k]&&typeof s.foundR[k]==="object"){const o=P.foundR[k]||(P.foundR[k]={});for(const r of [...RAR_ORD,"D"])if(s.foundR[k][r]){o[r]=1;P.found[k]=1}}
  P.coins=Math.max(P.coins,Math.floor(Number(s.coins)||0));
  P.gems=Math.max(P.gems,Math.floor(Number(s.gems)||0));
  for(const k in (s.bosses||{}))if(s.bosses[k])P.bosses[k]=1;
  for(const k in (s.heroes||{}))if(C[k]&&C[k].tier===1){const h=s.heroes[k]||{},o=P.heroes[k]||{lv:1,cards:0};P.heroes[k]={lv:Math.max(o.lv,Math.min(10,Math.floor(Number(h.lv)||1))),cards:Math.max(o.cards,Math.floor(Number(h.cards)||0))}}
  for(const k of CHEST_ORD)P.chests[k]=Math.max(P.chests[k]||0,Math.floor(Number((s.chests||{})[k])||0));
  if(Array.isArray(s.altar))P.altar=s.altar.filter(c=>c&&CHEST_TIME[c.t]).slice(0,ALTAR_SLOTS).map(c=>({t:c.t,at:Number(c.at)||Date.now(),end:Number(c.end)||0}));
  P.altarLast=Math.max(0,Number(s.altarLast)||0);
  P.altarWait=(s.altarWait==="o"||s.altarWait==="l")?s.altarWait:null;
  if(s.bag&&Array.isArray(s.bag.seq)&&s.bag.seq.every(k=>CHEST_BAG[k]!=null))P.bag={seq:s.bag.seq.slice(0,200),i:Math.max(0,Math.floor(Number(s.bag.i)||0))};
  P.legCtr=Math.max(0,Math.floor(Number(s.legCtr)||0));
  if(s.esc&&typeof s.esc==="object"){ // Escalada (v5): fica a versão com mais partidas jogadas; 1ª vez e recordes somam
    const se=s.esc,cur=escState(),sn=(Math.floor(Number(se.w)||0))+(Math.floor(Number(se.l)||0)),cn=cur.w+cur.l;
    const first={...cur.first};for(const k in (se.first||{}))if(se.first[k]&&Number(k)>=2&&Number(k)<=ESC_LEAGUES.length)first[k]=1;
    const maxLg=Math.max(cur.maxLg,Math.floor(Number(se.maxLg)||1));
    if(sn>=cn){P.esc={pts:Math.max(0,Math.floor(Number(se.pts)||0)),maxLg,season:Math.floor(Number(se.season)||0),seasonMax:Math.floor(Number(se.seasonMax)||1),first,w:Math.floor(Number(se.w)||0),l:Math.floor(Number(se.l)||0),hist:Array.isArray(se.hist)?se.hist.filter(h=>h&&h.lg>=1&&h.lg<=ESC_LEAGUES.length).map(h=>({s:Math.floor(Number(h.s)||0),lg:Math.floor(Number(h.lg))})).slice(-12):[],lastReward:null}}
    else{cur.first=first;cur.maxLg=maxLg}
    escState();
  }
  if(Array.isArray(s.deck)&&s.deck.length)P.deck=s.deck.map(String);
  if(Array.isArray(s.decks)){
    P.decks=[0,1,2].map(i=>{
      const d=s.decks[i];
      if(d&&typeof d==="object"){
        const nm=String(d.name||("Deck "+(i+1))).trim().slice(0,20)||("Deck "+(i+1));
        const cards=Array.isArray(d.cards)?d.cards.map(String):[];
        return{name:nm,cards};
      }
      return{name:"Deck "+(i+1),cards:[]};
    });
    if(s.activeDeck!=null){const ad=Math.floor(Number(s.activeDeck));if(ad>=0&&ad<=2)P.activeDeck=ad}
  }else if(Array.isArray(s.deck)&&s.deck.length){
    P.decks[0]={name:(P.decks[0]&&P.decks[0].name)||"Deck 1",cards:s.deck.map(String)};
    P.activeDeck=0;
  }
  if(s.tut)P.tut=1;P.pity=Math.max(P.pity,Math.floor(Number(s.pity)||0));
  P.pityL=Math.max(P.pityL||0,Math.min(FUSION_PITY_MAX,Math.max(0,Math.floor(Number(s.pityL)||0))));
  for(const k in (s.bestRar||{}))if(C[k]&&RAR[s.bestRar[k]])updateBestRar(k,s.bestRar[k]);
  syncBestRar();
  if(s.q&&typeof s.q==="object"&&Array.isArray(s.q.ids)&&Number(s.q.day)>=((P.q&&P.q.day)||0))P.q={day:Number(s.q.day),ids:s.q.ids.map(Number).filter(i=>QUESTS[i]).slice(0,3),prog:{...(s.q.prog||{})},done:{...(s.q.done||{})}};
  if(s.wq&&typeof s.wq==="object"&&Number(s.wq.wk)>=((P.wq&&P.wq.wk)||0))P.wq={wk:Number(s.wq.wk),prog:{...(s.wq.prog||{})},done:{...(s.wq.done||{})}};
  if(s.cal&&typeof s.cal==="object"){const sc=s.cal;if((Number(sc.last)||0)>=(P.cal.last||0))P.cal={step:Math.max(0,Math.min(6,Math.floor(Number(sc.step)||0))),last:Math.floor(Number(sc.last)||0),cycles:Math.max(P.cal.cycles||0,Math.floor(Number(sc.cycles)||0))}}
  for(const k in (s.st||{}))P.st[k]=Math.max(P.st[k]||0,Math.floor(Number(s.st[k])||0));
  for(const k in (s.ach||{}))P.ach[k]=Math.max(P.ach[k]||0,Math.min(3,Math.floor(Number(s.ach[k])||0)));
  if(s.shop&&typeof s.shop==="object"&&Number(s.shop.day)>=((P.shop&&P.shop.day)||0))P.shop={day:Number(s.shop.day),ref:Math.min(3,Math.max(0,Math.floor(Number(s.shop.ref)||0))),bought:{...(s.shop.bought||{})}};
  if(Array.isArray(s.codes))P.codes=[...new Set([...P.codes,...s.codes.map(String)])];
  if(s.cfg&&typeof s.cfg==="object"){
    if(!P.cfg||typeof P.cfg!=="object")P.cfg={godVid:"first",introVid:"first",musicVol:0.8,sfxVol:1,fxq:"alto"};
    if(s.cfg.godVid==="always"||s.cfg.godVid==="first"||s.cfg.godVid==="off")P.cfg.godVid=s.cfg.godVid;
    if(s.cfg.introVid==="always"||s.cfg.introVid==="first"||s.cfg.introVid==="off")P.cfg.introVid=s.cfg.introVid;
    if(s.cfg.musicVol!=null&&!isNaN(Number(s.cfg.musicVol)))P.cfg.musicVol=Math.max(0,Math.min(1,Number(s.cfg.musicVol)));
    if(s.cfg.sfxVol!=null&&!isNaN(Number(s.cfg.sfxVol)))P.cfg.sfxVol=Math.max(0,Math.min(1,Number(s.cfg.sfxVol)));if(s.cfg.fxq==="alto"||s.cfg.fxq==="medio"||s.cfg.fxq==="baixo")P.cfg.fxq=s.cfg.fxq;
  }
}
const QUESTS=[
 {k:"wins",n:3,t:"Vença 3 fases",c:120},{k:"kills",n:150,t:"Derrote 150 inimigos",c:100},{k:"fuses",n:15,t:"Faça 15 fusões",c:100},
 {k:"stars",n:1,t:"Conclua uma fase com 3 estrelas",c:150},{k:"spells",n:3,t:"Lance 3 meteoros",c:90},{k:"chests",n:2,t:"Abra 2 baús",c:80},
 {k:"waves",n:15,t:"Vença 15 ondas",c:100},{k:"t3",n:2,t:"Crie 2 guerreiros de nível 3",c:140}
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
 {id:"a_met",cat:"bat",n:"Chuva de Fogo",d:"Lance o feitiço Meteoro",g:[15,75,250],r:[10,20,35],v:()=>P.st.spells||0},
 {id:"a_ord",cat:"bat",n:"Voz de Comando",d:"Use ordens de batalha",g:[20,100,400],r:[10,20,35],v:()=>P.st.orders||0},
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
 {id:"a_glin",cat:"fus",n:"Linhagens Reveladas",d:"Descubra linhagens fundidas no grimório",g:[15,35,54],r:[15,30,50],v:()=>FUSED.filter(id=>P.found[id]).length},
 {id:"a_gver",cat:"fus",n:"Enciclopédia da Forja",d:"Descubra versões no grimório",g:[60,140,270],r:[20,35,50],v:()=>foundVerCount()},
 // Coleção (8)
 {id:"a_hown",cat:"col",n:"Recrutador",d:"Desbloqueie heróis de nível 1",g:[10,22,33],r:[15,30,50],v:()=>BASES.filter(id=>P.heroes[id]).length},
 {id:"a_hleg",cat:"col",n:"Companhia Lendária",d:"Desbloqueie heróis Lendários",g:[1,2,3],r:[15,30,50],v:()=>BASES.filter(id=>C[id].rar==="L"&&P.heroes[id]).length},
 {id:"a_upg",cat:"col",n:"Treinamento Contínuo",d:"Evolua heróis com cartas e moedas",g:[10,40,120],r:[10,20,40],v:()=>P.st.upgrades||0},
 {id:"a_maxh",cat:"col",n:"Campeões no Topo",d:"Leve heróis ao nível máximo (10)",g:[1,5,12],r:[20,35,50],v:()=>BASES.filter(id=>P.heroes[id]&&P.heroes[id].lv>=10).length},
 {id:"a_ch",cat:"col",n:"Caçador de Tesouros",d:"Abra baús de qualquer tipo",g:[10,50,200],r:[10,25,45],v:()=>P.st.chests||0},
 {id:"a_shop",cat:"col",n:"Cliente Fiel",d:"Faça compras na Loja",g:[5,25,100],r:[10,20,35],v:()=>P.st.shopBuys||0},
 {id:"a_schl",cat:"col",n:"Mestre das Escolas",d:"Complete fusões Lendárias de escolas inteiras",g:[1,3,6],r:[20,35,50],v:()=>Object.keys(SCH).filter(s=>schLegDone(s)).length},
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
function today(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function quests(){
  const d=today();
  if(!P.q||P.q.day!==d||P.q.ids.length<3){const r=rng(d),idx=QUESTS.map((_,i)=>i).filter(i=>QUESTS[i].k!=="t3"||plvl()>=3);for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}P.q={day:d,ids:idx.slice(0,3),prog:{},done:{}}}
  return P.q;
}
function weeklyQuests(){
  const wk=weekId();
  if(!P.wq||P.wq.wk!==wk)P.wq={wk,prog:{},done:{}};
  return P.wq;
}
function calState(){
  if(!P.cal||typeof P.cal!=="object")P.cal={step:0,last:0,cycles:0};
  return P.cal;
}
function calReady(){return calState().last!==today()}
function track(k,n){
  const inc=n||1;
  const q=quests();q.prog[k]=(q.prog[k]||0)+inc;
  const wq=weeklyQuests();wq.prog[k]=(wq.prog[k]||0)+inc;
  P.st[k]=(P.st[k]||0)+inc;
}
function updateBestRar(id,rar){
  if(!id||!RAR[rar])return;
  if(!P.bestRar||typeof P.bestRar!=="object")P.bestRar={};
  if(RAR_V[rar]>(RAR_V[P.bestRar[id]]||0))P.bestRar[id]=rar;
}
function syncBestRar(){
  if(!P.bestRar||typeof P.bestRar!=="object")P.bestRar={};
  for(const id of BASES)if(P.heroes[id])updateBestRar(id,C[id].rar);
  for(const id of FUSED){
    const fr=P.foundR[id];
    let any=false;
    if(fr){for(const r of RAR_ORD)if(fr[r]){updateBestRar(id,r);any=true}}
    if(!any&&P.found[id])updateBestRar(id,"C");
  }
}
function syncActiveDeck(){
  if(!Array.isArray(P.decks)||P.decks.length!==3){
    const old=Array.isArray(P.deck)?[...P.deck]:[];
    P.decks=[{name:"Deck 1",cards:old},{name:"Deck 2",cards:[]},{name:"Deck 3",cards:[]}];
  }
  P.activeDeck=(P.activeDeck>=0&&P.activeDeck<=2)?P.activeDeck:0;
  for(let i=0;i<3;i++){
    if(!P.decks[i]||typeof P.decks[i]!=="object")P.decks[i]={name:"Deck "+(i+1),cards:[]};
    P.decks[i].name=String(P.decks[i].name||("Deck "+(i+1))).trim().slice(0,20)||("Deck "+(i+1));
    P.decks[i].cards=[...new Set(Array.isArray(P.decks[i].cards)?P.decks[i].cards:[])].filter(id=>P.heroes[id]&&C[id]&&C[id].tier===1).slice(0,6);
  }
  P.deck=P.decks[P.activeDeck].cards;
}
function setActiveDeck(idx){
  P.activeDeck=Math.max(0,Math.min(2,idx));
  syncActiveDeck();
}
function ensureStart(){
  if(!Object.keys(P.heroes).length){
    const startIds=[];
    for(const s of ((REALM_UNLOCK[0]&&REALM_UNLOCK[0].schools)||["N","L"])){
      for(const id of BASES)if(C[id].s===s&&C[id].rar==="C"&&startIds.length<4)startIds.push(id);
    }
    if(!startIds.length)startIds.push("druida","domadora","cleriga","novica");
    for(const id of startIds)P.heroes[id]={lv:1,cards:0};
    P.deck=[...startIds];
    P.chests.p=Math.max(P.chests.p,1);
  }
  if(!Array.isArray(P.decks)||P.decks.length!==3){
    P.decks=[{name:"Deck 1",cards:[...(P.deck||[])]},{name:"Deck 2",cards:[]},{name:"Deck 3",cards:[]}];
    P.activeDeck=0;
  }else if(!P.decks[0].cards.length&&P.deck&&P.deck.length&&!P.decks[1].cards.length&&!P.decks[2].cards.length){
    P.decks[0].cards=[...P.deck];
  }
  syncActiveDeck();
  if(!P.deck.length){P.decks[P.activeDeck].cards=Object.keys(P.heroes).slice(0,6);syncActiveDeck()}
  syncBestRar();
}
const cardsNeed=id=>{const h=P.heroes[id];return h.lv>=10?0:Math.max(1,Math.ceil(UPC[h.lv-1]*RAR[C[id].rar].k))};
const heroLvf=id=>Math.pow(1.12,((P.heroes[id]||{}).lv||1)-1);
const heroPw=id=>RAR[C[id].rar].m*heroLvf(id);
function foundVerCount(){let n=0;for(const id of FUSED){const f=P.foundR[id];if(f)for(const r of RAR_ORD)if(f[r])n++}return n}
function schLegDone(s){const list=FUSED_BY_SCH[s];return list&&list.length>0&&list.every(id=>P.foundR[id]&&(P.foundR[id].L||P.foundR[id].S))}
const LS_META="forja-save-meta",LS_BACKUP="backup_save",LS_INTRO="forja-intro-seen",LS_LOGOUT="forja-logged-out";
let hadExistingLocalSave=false;
try{hadExistingLocalSave=!!localStorage.getItem(LS)}catch(e){}
let localUpdatedAtMs=0,cloudDirty=false,cloudSyncTimer=0,cloudSyncing=false,cloudState="off",lastCloudSyncMs=0;
try{const mt=JSON.parse(localStorage.getItem(LS_META)||"null");if(mt&&mt.updatedAtMs)localUpdatedAtMs=Number(mt.updatedAtMs)||0}catch(e){}
function makeBlankP(){
  return{v:SAVE_VER,legacySchools:[],xp:0,stars:{},rChests:{},chal:{medals:{},dailyDay:0,weeklyWk:0,weeklyStep:0,weeklyHp:100,weeklyDone:0,puzzles:{},bossWk:0,bossWkGot:{},bossBest:{},oneHpDay:0,speedTop:[]},found:{},foundR:{},bestRar:{},best:0,coins:0,gems:0,bosses:{},heroes:{},deck:[],decks:[{name:"Deck 1",cards:[]},{name:"Deck 2",cards:[]},{name:"Deck 3",cards:[]}],activeDeck:0,chests:{m:0,p:0,o:0,l:0},altar:[],altarLast:0,altarWait:null,bag:null,legCtr:0,esc:null,tut:0,pity:0,pityL:0,q:null,wq:null,cal:{step:0,last:0,cycles:0},st:{},ach:{},shop:null,codes:[],cfg:{godVid:"first",introVid:"first",sfxVol:1,fxq:"alto"}};
}
function resetToFreshSave(backupReason){
  if(backupReason&&Object.keys(P.heroes||{}).length)saveBackup(P,backupReason);
  P=makeBlankP();
  ensureStart();
  try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}
  saveMeta(Date.now(),"");
  cloudDirty=true;
  if(typeof syncCfgUI==="function")syncCfgUI();
  if(typeof updateTitleUserUI==="function")updateTitleUserUI();
  if(document.body.classList.contains("home")&&typeof renderHome==="function")renderHome();
}
function saveMeta(ms,uid){
  localUpdatedAtMs=ms||Date.now();
  try{localStorage.setItem(LS_META,JSON.stringify({updatedAtMs:localUpdatedAtMs,uid:uid||""}))}catch(e){}
}
function totalStarsOf(sv){
  if(!sv||!sv.stars)return 0;
  let tot=0;
  for(let r=0;r<REALMS.length;r++)for(let s=1;s<=10;s++){
    const a=Number(sv.stars[r+"-"+s])||0,b=Number(sv.stars[r+"-"+s+"-h"])||0;
    tot+=Math.max(a,b);
  }
  return tot;
}
function lvlOfXp(xpVal){let l=1,x=Math.max(0,Number(xpVal)||0);while(x>=25*l*(l+1))l++;return l}
function fmtDateBR(ms){
  if(!ms)return"Sem data";
  try{return new Date(ms).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"})}catch(e){return String(ms)}
}
function saveSummary(sv,ms){
  const lv=lvlOfXp(sv&&sv.xp),st=totalStarsOf(sv),hs=sv&&sv.heroes?Object.keys(sv.heroes).length:0;
  return{lv,st,hs,date:fmtDateBR(ms)};
}
function saveBackup(dataObj,reason){
  if(!dataObj||typeof dataObj!=="object")return;
  try{
    localStorage.setItem(LS_BACKUP,JSON.stringify({savedAt:Date.now(),reason:reason||"substituicao",data:JSON.parse(JSON.stringify(dataObj))}));
  }catch(e){}
}
function getBackup(){
  try{const b=JSON.parse(localStorage.getItem(LS_BACKUP)||"null");return b&&b.data?b:null}catch(e){return null}
}
function replaceLocalSave(newData,ms,backupReason){
  if(backupReason)saveBackup(P,backupReason);
  P=makeBlankP();
  mergeP(newData);
  ensureStart();
  try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}
  saveMeta(ms||Date.now(),window.CLOUD&&window.CLOUD.getUser()?window.CLOUD.getUser().uid:"");
  if(typeof syncCfgUI==="function")syncCfgUI();
  if(typeof updateTitleUserUI==="function")updateTitleUserUI();
  if(document.body.classList.contains("home")&&typeof renderHome==="function")renderHome();
}
function setCloudBadge(state){
  cloudState=state;
  const txt=state==="ok"?"☁✓":state==="sync"?"☁⟳":"☁✕";
  const tip=state==="ok"?"Salvo na nuvem":state==="sync"?"Sincronizando com a nuvem...":"Offline (salvo neste aparelho)";
  for(const id of["tmCloud","hCloud"]){
    const el=$(id);if(!el)continue;
    el.textContent=txt;el.title=tip;
    el.classList.remove("ok","sync","off");
    el.classList.add(state);
  }
  const si=$("acctSyncInfo");
  if(si){
    si.textContent="Nuvem: "+(state==="ok"?"Sincronizado"+(lastCloudSyncMs?" ("+fmtDateBR(lastCloudSyncMs)+")":""):state==="sync"?"Sincronizando...":"Offline / aguardando conexão");
  }
}
function scheduleCloudSync(delayMs){
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer=setTimeout(()=>{syncCloudNow()},delayMs||450);
}
async function syncCloudNow(force){
  if(!force&&!cloudDirty)return false;
  const cl=window.CLOUD;
  if(!cl||!cl.available||!navigator.onLine){setCloudBadge("off");return false}
  const u=cl.getUser();
  if(!u){setCloudBadge("off");return false}
  if(cloudSyncing){cloudDirty=true;return false}
  cloudSyncing=true;cloudDirty=false;
  setCloudBadge("sync");
  try{
    const ts=localUpdatedAtMs||Date.now();
    await cl.saveCloud(u.uid,P,ts);
    lastCloudSyncMs=Date.now();
    saveMeta(ts,u.uid);
    setCloudBadge("ok");
    return true;
  }catch(e){
    cloudDirty=true;
    setCloudBadge("off");
    return false;
  }finally{
    cloudSyncing=false;
  }
}
function persist(syncNow){
  try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}
  const uid=window.CLOUD&&window.CLOUD.getUser()?window.CLOUD.getUser().uid:"";
  saveMeta(Date.now(),uid);
  cloudDirty=true;
  if(syncNow)scheduleCloudSync(450);
}
try{mergeP(JSON.parse(localStorage.getItem(LS)||"null"))}catch(e){}
ensureStart();
if(hadExistingLocalSave&&!localUpdatedAtMs)saveMeta(Date.now(),"");
// Sincronização periódica a cada 60 s se houver mudança (nunca a cada frame)
setInterval(()=>{if(cloudDirty)syncCloudNow(false)},60000);
window.addEventListener("online",()=>{if(cloudDirty||cloudState==="off")syncCloudNow(true)});
window.addEventListener("offline",()=>{setCloudBadge("off")});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&cloudDirty)syncCloudNow(false)});
const need=l=>25*(l-1)*l;                       // XP acumulado para chegar ao nível l
function plvl(){let l=1;while(P.xp>=need(l+1))l++;return l}
const dmgBonus=()=>0.04*(plvl()-1);
function unlocksAt(l){
  const out=[];
  for(const t in FUSE_LV)if(FUSE_LV[t]===l)out.push("fusão de nível "+t);
  return out;
}

/* ================= som e cenas de vídeo ================= */
let AC=null,master=null,muted=false,NB=null,musicDucked=false;const lastS={};
function getCfg(){if(!P.cfg||typeof P.cfg!=="object")P.cfg={godVid:"first",introVid:"first",musicVol:0.8,sfxVol:1,fxq:"alto"};if(!["always","first","off"].includes(P.cfg.godVid))P.cfg.godVid="first";if(!["always","first","off"].includes(P.cfg.introVid))P.cfg.introVid="first";if(P.cfg.musicVol==null||isNaN(P.cfg.musicVol))P.cfg.musicVol=0.8;if(P.cfg.sfxVol==null||isNaN(P.cfg.sfxVol))P.cfg.sfxVol=1;if(!["alto","medio","baixo"].includes(P.cfg.fxq))P.cfg.fxq="alto";return P.cfg}
function applyAudioVol(){
  const cf=getCfg(),vol=Math.max(0,Math.min(1,cf.sfxVol)),mvol=Math.max(0,Math.min(1,cf.musicVol));
  if(window.AUDIO){
    window.AUDIO.setMuted(muted);
    window.AUDIO.setMusicVol(mvol);
    window.AUDIO.setSfxVol(vol);
  }else if(master&&AC){
    const duck=musicDucked?0.15:1;
    try{master.gain.setTargetAtTime(muted?0:0.3*vol*duck,AC.currentTime,0.05)}catch(e){master.gain.value=muted?0:0.3*vol*duck}
  }
  for(const vidId of["godVidEl","introVidEl"]){
    const ve=$(vidId);
    if(ve){ve.muted=!!muted;ve.volume=muted?0:vol}
  }
}
function startMenuMusic(){if(window.AUDIO)window.AUDIO.playMusic("m_menu",1.2)}
function stopMenuMusic(){}
function battleMusicId(){
  if(!G||!G.ph)return"m_menu";
  if(G.ph.mode==="boss")return"m_chefe";
  const th=G.ph.endless?BOSS_ORDER[Math.floor((Math.max(1,G.wave)-1)/5)%6]:G.ph.th;
  return window.AUDIO?window.AUDIO.musicForTheme(th):"m_floresta";
}
function duckMusic(on){
  musicDucked=!!on;
  if(window.AUDIO)window.AUDIO.duck(on,0.16);
  applyAudioVol();
}
function audioOn(){
  if(window.AUDIO){
    AC=window.AUDIO.unlock();
    master=window.AUDIO.getBus("sfx");
    applyAudioVol();
    return;
  }
  if(muted)return;
  try{
    if(!AC){const K=window.AudioContext||window.webkitAudioContext;if(!K)return;AC=new K();master=AC.createGain();master.gain.value=0.3*getCfg().sfxVol*(musicDucked?0.15:1);master.connect(AC.destination)}
    if(AC.state==="suspended")AC.resume().catch(()=>{});
  }catch(e){AC=null}
}
function tone(type,f1,f2,dur,vol,delay){
  const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.02);
}
function noise(dur,vol,freq,kind,delay){
  if(!NB){NB=AC.createBuffer(1,AC.sampleRate*0.5,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=AC.currentTime+(delay||0),n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  n.buffer=NB;f.type=kind||"bandpass";f.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  n.connect(f);f.connect(g);g.connect(master);n.start(t);n.stop(t+dur+0.02);
}
const GAP={arrow:70,slash:70,fire:90,ice:80,bolt:80,venom:90,dark:90,holy:90,plain:90,death:60};
function sfx(k){
  if(!AC||muted||AC.state!=="running")return;
  const now=performance.now();if(now-(lastS[k]||0)<(GAP[k]||0))return;lastS[k]=now;
  if(window.AUDIO&&(k==="divine"||k==="rarity_s"||k==="rarity_l"||k==="roar"))window.AUDIO.duckPulse(k==="divine"?1600:950,0.22);
  try{switch(k){
    case"arrow":noise(0.09,0.25,2600);tone("triangle",900,500,0.06,0.08);break;
    case"slash":noise(0.07,0.3,1700);break;
    case"fire":noise(0.2,0.3,500,"lowpass");tone("sawtooth",190,80,0.18,0.07);break;
    case"ice":tone("sine",1700,2700,0.09,0.1);tone("triangle",1100,1500,0.07,0.06,0.03);break;
    case"bolt":tone("square",1100,180,0.08,0.07);noise(0.06,0.15,3500);break;
    case"venom":tone("sine",320,170,0.12,0.12);break;
    case"dark":tone("sine",210,110,0.18,0.14);break;
    case"holy":case"plain":tone("sine",700,1050,0.1,0.09);break;
    case"death":tone("square",230,70,0.12,0.06);noise(0.08,0.12,400,"lowpass");break;
    case"summon":tone("triangle",380,760,0.14,0.14);break;
    case"fuse":tone("sine",260,880,0.32,0.16);noise(0.25,0.08,3000);break;
    case"rarity_e":[440,554,659,880].forEach((f,i)=>tone("triangle",f,f*1.01,0.22,0.14,i*0.06));tone("sine",220,440,0.3,0.1);break;
    case"rarity_l":case"legend":[523,659,784,1047,1319,1568].forEach((f,i)=>tone("triangle",f,f*1.02,0.28,0.16,i*0.07));tone("sine",261,523,0.45,0.14);break;
    case"rarity_s":[698,880,1047,1397,1760,2093].forEach((f,i)=>tone("triangle",f,f*1.03,0.32,0.17,i*0.065));tone("sine",349,698,0.52,0.15);tone("sine",2093,2637,0.35,0.09,0.28);break;
    case"divine":tone("sawtooth",110,165,0.9,0.14);tone("sine",220,440,0.85,0.16,0.04);[440,554,659,880,1109,1319,1760,2217].forEach((f,i)=>tone("triangle",f,f*1.02,0.45,0.15,0.08+i*0.075));tone("sine",2637,3520,0.55,0.1,0.55);noise(0.4,0.14,2200);break;
    case"discover":[523,659,784,1047].forEach((f,i)=>tone("triangle",f,f,0.2,0.16,i*0.09));break;
    case"wave":tone("sawtooth",147,147,0.35,0.1);tone("sawtooth",196,196,0.5,0.1,0.28);break;
    case"clear":tone("triangle",659,659,0.12,0.13);tone("triangle",880,880,0.2,0.13,0.11);break;
    case"win":[523,659,784,1047,1319].forEach((f,i)=>tone("triangle",f,f,0.28,0.16,i*0.12));break;
    case"leak":tone("sine",120,45,0.35,0.35);noise(0.2,0.2,200,"lowpass");break;
    case"over":[392,330,262,196].forEach((f,i)=>tone("sawtooth",f,f*0.97,0.3,0.1,i*0.22));break;
    case"no":tone("square",160,120,0.1,0.06);break;
    case"meteor":noise(0.5,0.5,300,"lowpass");tone("sawtooth",400,50,0.45,0.2);break;
    case"roar":tone("sawtooth",110,70,0.5,0.22);tone("square",75,55,0.5,0.1);break;
    case"heal":tone("sine",520,780,0.15,0.05);break;
    case"buy":tone("triangle",880,1320,0.1,0.14);tone("sine",1320,1760,0.16,0.13,0.07);break;
  }}catch(e){}
}
document.addEventListener("pointerup",audioOn);document.addEventListener("click",audioOn);
function toggleSound(){
  muted=!muted;
  $("bSound").setAttribute("aria-pressed",!muted);
  $("hSound").setAttribute("aria-pressed",!muted);
  const cs=$("cfgSound");if(cs){cs.setAttribute("aria-pressed",!muted);cs.textContent=muted?"Som: Mudo":"Som: Ligado"}
  if(muted){if(AC)AC.suspend().catch(()=>{})}else audioOn();
  applyAudioVol();
}
$("bSound").onclick=toggleSound;$("hSound").onclick=toggleSound;

const GOD_VID={solD:"videos/v_solD.mp4",infernoD:"videos/v_infernoD.mp4",invernoD:"videos/v_invernoD.mp4",gaiaD:"videos/v_gaiaD.mp4",trovaoD:"videos/v_trovaoD.mp4",abismoD:"videos/v_abismoD.mp4"};
const GOD_VID_CACHE="forja-de-linhagens-videos-v1";
const vidPreloaded=new Set();
function preloadGodVid(id){
  const url=GOD_VID[id];
  if(!url||vidPreloaded.has(id)||getCfg().godVid==="off")return;
  vidPreloaded.add(id);
  try{const lk=document.createElement("link");lk.rel="preload";lk.as="video";lk.href=url;document.head.appendChild(lk)}catch(e){}
}
function cacheWatchedVideo(url){
  if(!url||!("caches" in window))return;
  caches.open(GOD_VID_CACHE).then(c=>c.match(url).then(hit=>{if(!hit)return c.add(url)})).catch(()=>{});
}
function shouldPlayGodVid(isFirst){
  const mode=getCfg().godVid;
  if(mode==="off")return false;
  if(mode==="always")return true;
  return !!isFirst;
}
let godVidCancel=null;
function playGodVideo(c,opts){
  opts=opts||{};
  const isFirst=!!opts.isFirst,isReplay=!!opts.isReplay,unit=opts.unit||null;
  const ov=$("godVidOv"),ve=$("godVidEl"),skip=$("godVidSkip");
  const url=c&&GOD_VID[c.id];
  const prevPaused=G?!!G.paused:false;
  const runAfter=(failed)=>{
    if(isReplay){
      if(failed){toast("Cena em vídeo indisponível","Exibindo revelação animada.");showGodReveal(c,{replay:true})}
      return;
    }
    if(isFirst){
      if(G)G.banner={txt:"NOVO DEUS DESPERTOU!",t:2.4,max:2.4,col:"#fff4b8"};
      sfx("divine");
      showGodReveal(c);
    }else{
      if(G&&!G.over){
        G.paused=prevPaused;
        const bx=unit?unit.x:2,by=unit?unit.y:uy(0);
        G.godFx={x:bx,y:by,t:1.5,max:1.5,col:SCH[c.s].c,n:c.n};
        G.banner={txt:"✦ "+c.n.toUpperCase()+" ✦",t:1.5,max:1.5,col:"#fff4b8"};
        G.shake=Math.max(G.shake,0.35);
      }
      sfx("divine");
      toast("DESPERTAR DIVINO!",c.n);
    }
  };
  if(!ov||!ve||!url){runAfter(true);return}
  if(godVidCancel)godVidCancel();
  if(G&&!isReplay)G.paused=true;
  drag=null;
  duckMusic(true);
  let finished=false,skipTimer=0,safeTimer=0;
  const cleanup=(reason)=>{
    if(finished)return;
    finished=true;
    godVidCancel=null;
    clearTimeout(skipTimer);clearTimeout(safeTimer);
    ve.onended=null;ve.onerror=null;
    skip.onclick=null;
    const watched=reason==="ended"||(reason==="skip"&&(ve.currentTime||0)>=1);
    try{ve.pause();ve.removeAttribute("src");ve.load()}catch(e){}
    skip.classList.remove("show");
    ov.classList.remove("on");
    duckMusic(false);
    if(watched)cacheWatchedVideo(url);
    runAfter(reason==="error");
  };
  godVidCancel=()=>cleanup("cancel");
  skip.classList.remove("show");
  ov.classList.add("on");
  ve.muted=!!muted;
  ve.volume=muted?0:Math.max(0,Math.min(1,getCfg().sfxVol));
  ve.currentTime=0;
  ve.src=url;
  ve.onended=()=>cleanup("ended");
  ve.onerror=()=>cleanup("error");
  skip.onclick=e=>{e.stopPropagation();cleanup("skip")};
  skipTimer=setTimeout(()=>{if(!finished)skip.classList.add("show")},1000);
  safeTimer=setTimeout(()=>{if(!finished)cleanup("timeout")},12000);
  try{
    const pr=ve.play();
    if(pr&&typeof pr.catch==="function")pr.catch(()=>cleanup("error"));
  }catch(e){cleanup("error")}
}
const CFG_VID_LBL={always:"Sempre",first:"Só na primeira vez",off:"Desativadas"};
const CFG_INTRO_LBL={always:"Sempre",first:"Só na primeira vez",off:"Nunca"};
// Qualidade de efeitos editável: trail = cópias do rastro, part = fração de partículas, shake = força do tremor, max = limite no pool
const FXQ_CFG={
  alto:{n:"Alto",trail:3,part:1,shake:1,max:120},
  medio:{n:"Médio",trail:1,part:0.75,shake:0.6,max:90},
  baixo:{n:"Baixo",trail:0,part:0.5,shake:0,max:60}
};
let FXQ=FXQ_CFG.alto;
function applyFxq(){FXQ=FXQ_CFG[getCfg().fxq]||FXQ_CFG.alto;document.body.classList.toggle("fx-low",getCfg().fxq==="baixo")}
function syncCfgUI(){
  const cf=getCfg();applyFxq();
  const it=$("cfgIntroTxt");if(it)it.textContent=CFG_INTRO_LBL[cf.introVid]||"Só na primeira vez";
  document.querySelectorAll("#cfgIntroSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.iv===cf.introVid));
  const t=$("cfgVidTxt");if(t)t.textContent=CFG_VID_LBL[cf.godVid]||"Só na primeira vez";
  document.querySelectorAll("#cfgVidSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.gv===cf.godVid));
  const ft=$("cfgFxTxt");if(ft)ft.textContent=FXQ.n;
  document.querySelectorAll("#cfgFxSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.fq===cf.fxq));
  const vr=$("cfgVol"),vt=$("cfgVolTxt"),mr=$("cfgMusVol"),mt=$("cfgMusVolTxt");
  if(vr)vr.value=String(Math.round(cf.sfxVol*100));
  if(vt)vt.textContent=Math.round(cf.sfxVol*100)+"%";
  if(mr)mr.value=String(Math.round(cf.musicVol*100));
  if(mt)mt.textContent=Math.round(cf.musicVol*100)+"%";
  applyAudioVol();
  const cs=$("cfgSound");if(cs){cs.setAttribute("aria-pressed",!muted);cs.textContent=muted?"Som: Mudo":"Som: Ligado"}
  const bk=getBackup(),bki=$("cfgBkInfo"),bkb=$("cfgRestoreBk");
  if(bki&&bkb){
    if(bk){
      const sm=saveSummary(bk.data,bk.savedAt);
      bki.textContent="Backup disponível: Nível "+sm.lv+" · ★ "+sm.st+" · "+sm.date;
      bkb.disabled=false;
    }else{
      bki.textContent="Nenhum backup salvo ainda.";
      bkb.disabled=true;
    }
  }
  if(typeof refreshCfgAssetsInfo==="function")refreshCfgAssetsInfo();
}
function openCfg(){syncCfgUI();$("cfg").classList.add("on")}
$("hCfg").onclick=openCfg;
$("bCfg").onclick=()=>{$("pause").classList.remove("on");openCfg()};
$("cfgClose").onclick=()=>$("cfg").classList.remove("on");
$("cfg").onclick=e=>{if(e.target===$("cfg"))$("cfg").classList.remove("on")};
document.querySelectorAll("#cfgIntroSeg button").forEach(b=>{
  b.onclick=()=>{getCfg().introVid=b.dataset.iv;persist();syncCfgUI();sfx("summon")};
});
$("cfgRestoreBk").onclick=()=>{
  const bk=getBackup();if(!bk)return;
  const sm=saveSummary(bk.data,bk.savedAt);
  if(!confirm("Restaurar backup (Nível "+sm.lv+", ★ "+sm.st+", "+sm.date+")? Seu progresso atual será guardado como novo backup."))return;
  replaceLocalSave(bk.data,Date.now(),"restore");
  cloudDirty=true;syncCloudNow(true);
  sfx("discover");hToast("Backup restaurado!");
};
document.querySelectorAll("#cfgVidSeg button").forEach(b=>{
  b.onclick=()=>{getCfg().godVid=b.dataset.gv;persist();syncCfgUI();sfx("summon")};
});
document.querySelectorAll("#cfgFxSeg button").forEach(b=>{
  b.onclick=()=>{getCfg().fxq=b.dataset.fq;applyFxq();persist();syncCfgUI();sfx("summon")};
});
$("cfgVol").oninput=e=>{getCfg().sfxVol=Math.max(0,Math.min(1,Number(e.target.value)/100));applyAudioVol();persist();syncCfgUI()};
$("cfgMusVol").oninput=e=>{getCfg().musicVol=Math.max(0,Math.min(1,Number(e.target.value)/100));applyAudioVol();persist();syncCfgUI()};
$("cfgSound").onclick=toggleSound;
syncCfgUI();

/* ================= campo em colunas ================= */
const LANES=5,FROWS=3,EROWS=6,WALLY=EROWS+FROWS;
const PH_HP=[1,1.6,2.15,2.75,3.35,4.05,1];
const BAL={hp:128,g:1.165,d:20.5,dg:1.09,eg:1.35};
// Multiplicador editável de HP e dano dos inimigos por reino (R1..R6)
const REALM_MULT=[
  {hp:0.45,d:0.45}, // R1 - Clareira dos Vaga-lumes
  {hp:0.64,d:0.64}, // R2 - Pântano Sussurrante
  {hp:0.83,d:0.83}, // R3 - Ruínas de Areia
  {hp:1.30,d:1.30}, // R4 - Passo Gelado
  {hp:1.22,d:1.22}, // R5 - Forja Vulcânica
  {hp:2.35,d:2.35}  // R6 - Portões do Abismo
];
function roleOf(c){if(c.id==="cleriga"||(c.fxm.buff||0)>=3)return"SUPP";const a=c.look.a;return a==="arco"?"A":(a==="cajado"||a==="orbe"||a==="livro")?"M":"V"}
const ROLE={
  V:{n:"Vanguarda",hp:2.6,dmg:1.35,rng:1.35},
  A:{n:"Atirador",hp:0.9,dmg:0.9,rng:7.5},
  M:{n:"Mago",hp:1,dmg:1,rng:4.8},
  SUPP:{n:"Suporte",hp:1.3,dmg:0.6,rng:4},
  SUP:{n:"Suporte",hp:1.3,dmg:0.6,rng:4},
  ARM:{n:"Armadilheiro",hp:1.0,dmg:1.0,rng:4.8},
  INV:{n:"Invocador",hp:1.1,dmg:0.9,rng:4.8},
  CAT:{n:"Catalisador",hp:1.0,dmg:1.0,rng:4.8}
};
for(const id in C)C[id].role=roleOf(C[id]);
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

let G=null,sel=null,drag=null;
function fresh(spec){
  if(typeof fxClear==="function")fxClear();
  const sp=normSpec(spec),ph=sp.mode?makeChallengeStage(sp):sp.endless?makeEndless():makeStage(sp.r,sp.s,sp.hard);
  let gold=ph.startGold!=null?ph.startGold:(120+30*Math.min(ph.r,5));
  if(ph.chal&&ph.chal.k==="halfGold")gold=Math.floor(gold/2);
  const maxLives=ph.maxLives||100,lives=ph.startLives!=null?ph.startLives:maxLives;
  const deck=ph.deck&&ph.deck.length?[...ph.deck]:[...P.deck];
  const g={spec:sp,idx:ph.r,ph,gold,lives,maxLives,deck,fixedLv:ph.fixedLv||0,noSummon:!!ph.noSummon,wave:1,summons:0,xp:0,gems:0,units:[],enemies:[],shots:[],floats:[],arcs:[],queue:[],parts:[],decals:[],traps:[],mFade:[],flash:0,supDim:0,godFx:null,shake:0,waveT:0,battleT:0,speedT:0,maxUnits:0,madeT3:false,meteors:0,inWave:false,over:false,speed:1,paused:false,mana:0,aim:false,started:false,next:null,nextT:0,banner:null,syn:{},cnt:{},lin:{},linTier:{},linPrev:{},linFlash:{},celRev:0,celT:1,tip:0,kills:0,cdG:0,cdR:0,cdH:0,gritoT:0,rajadaT:0,aff:[],affHp:1,affD:1,affS:1,affFly:0,affSh:0,noMeteor:false,blocked:new Set(),seed:ph.seed!=null?ph.seed:Math.floor(Math.random()*1e6),wallT:0};
  if(Array.isArray(ph.affixes))for(const a of ph.affixes){if(!a)continue;g.aff.push(a.n);if(a.hp)g.affHp*=a.hp;if(a.d)g.affD*=a.d;if(a.s)g.affS*=a.s;if(a.fly)g.affFly+=a.fly;if(a.shield)g.affSh+=a.shield}
  if(ph.affix){const a=ph.affix;g.aff.push(a.n);if(a.hp)g.affHp*=a.hp;if(a.d)g.affD*=a.d;if(a.s)g.affS*=a.s;if(a.fly)g.affFly+=a.fly;if(a.shield)g.affSh+=a.shield}
  if(ph.chal){
    const ck=ph.chal.k;g.aff.push(ph.chal.n);
    if(ck==="noMeteor"||ck==="fastNoMet")g.noMeteor=true;
    if(ck==="fast30"||ck==="fastNoMet")g.affS*=1.3;
    if(ck==="block15")g.blocked=new Set([0,4]);
  }
  return g;
}
const uy=r=>EROWS+r+0.5;
const hasTag=(u,tag)=>!!(u&&!u.minion&&heroTags(u.cls).includes(tag));
const linTier=tag=>(G&&G.linTier&&G.linTier[tag])||0;
function linVal(tag){
  const t=linTier(tag),m=LINEAGE_META[tag];
  if(!m||t<2)return 0;
  return t>=4?m.v[2]:t>=3?m.v[1]:m.v[0];
}
const durMult=()=>1+linVal("ELEMENTAL");
function heroMaxHp(u){
  if(u.minion)return u.mhpBase||60;
  const c=C[u.cls],R=safeEntry(ROLE,c&&c.role,"ROLE",ROLE.V),gMul=hasTag(u,"GUERREIRO")?(1+linVal("GUERREIRO")):1;
  return 70*Math.pow(2,(c?c.tier:1)-1)*R.hp*u.pw*(1+dmgBonus())*gMul;
}
const HEAL_CAP_PER_SEC=0.08; // Teto editável de cura por herói: máx. 8% PV/s (auras + CELESTIAL + habilidades)
function healHero(u,amt){
  if(!u||u.down||amt<=0)return 0;
  const maxB=u.mhp*HEAL_CAP_PER_SEC;
  if(u.healBudget==null)u.healBudget=maxB;
  const allow=Math.min(amt,Math.max(0,u.healBudget),Math.max(0,u.mhp-u.hp));
  if(allow<=0)return 0;
  u.healBudget-=allow;
  u.hp=Math.min(u.mhp,u.hp+allow);
  return allow;
}
function addUnit(cls,col,r,rar,lvf){
  const c=C[cls],ur=(rar&&RAR[rar])?rar:(c.rar||"C"),ul=lvf!=null?lvf:(c.tier===1?(G&&G.fixedLv?Math.pow(1.12,G.fixedLv-1):heroLvf(cls)):1);
  const ab=ABIL[cls];
  const u={cls,col,r,x:col,y:uy(r),rar:ur,lvf:ul,pw:RAR[ur].m*ul,cd:Math.random()*0.4,atk:0,face:1,buff:0,auraSpd:0,auraDmg:0,auraDr:0,auraSlow:0,stun:0,pop:1,down:false,hpT:0,hk:Math.random(),trapT:ab&&ab.trapCd?ab.trapCd:0,echoT:ab&&ab.echoCd?ab.echoCd:0,atkN:0,revivedWave:0,dmgDone:0};
  u.mhp=heroMaxHp(u);u.hp=u.mhp;u.healBudget=u.mhp*HEAL_CAP_PER_SEC;
  G.units.push(u);
  const realN=G.units.filter(x=>!x.minion).length;
  if(realN>G.maxUnits)G.maxUnits=realN;
  recalc();return u;
}
function unitAt(col,r){return G.units.find(u=>u.col===col&&u.r===r)}
function place(u,col,r){u.col=col;u.r=r;u.x=col;u.y=uy(r)}
function freeCells(){const o=[];for(let r=0;r<FROWS;r++)for(let c=0;c<LANES;c++)if(!(G&&G.blocked&&G.blocked.has(c))&&!unitAt(c,r))o.push([c,r]);return o}
function puff(x,y,n,col,spd,life,r){if(G.parts.length>450)return;if(FXQ.part<1)n=Math.max(1,Math.round(n*FXQ.part));for(let i=0;i<n;i++){const a=Math.random()*6.283,v=spd*(0.4+Math.random()*0.6);G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:life*(0.6+Math.random()*0.4),l:life,col,r:r*(0.6+Math.random()*0.6)})}}
function mote(x,y,vx,vy,life,col,r){if(FXQ.part<1&&Math.random()>FXQ.part)return;if(G.parts.length<450)G.parts.push({x,y,vx,vy,t:life,l:life,col,r})}
const ELC={fire:"#ff8a3c",ice:"#a8e4ff",bolt:"#ffe55c",venom:"#86d957",dark:"#b98cff",holy:"#ffe9a3"};
function shotStyle(c){const L=c.look,m=c.fxm;return{form:L.a==="arco"?"arrow":(L.a==="cajado"||L.a==="orbe"||L.a==="livro")?"magic":"slash",el:m.burn?"fire":m.slow?"ice":(m.stun||m.chain)?"bolt":m.poison?"venom":m.weaken?"dark":m.buff?"holy":"plain"}}
function recalc(){
  const cnt={},linSets={};
  for(const k of LINEAGE_ORD)linSets[k]=new Set();
  for(const u of G.units){
    if(u.minion)continue;
    const k=C[u.cls].s;cnt[k]=(cnt[k]||0)+1;
    for(const tg of heroTags(u.cls))if(linSets[tg])linSets[tg].add(u.cls);
  }
  G.cnt=cnt;G.syn={};for(const k in cnt)G.syn[k]=cnt[k]>=4?0.25:cnt[k]>=2?0.1:0;
  for(const tg of LINEAGE_ORD){
    const n=linSets[tg].size,th=LINEAGE_META[tg].th;
    const tier=n>=th[2]?4:n>=th[1]?3:n>=th[0]?2:0;
    G.lin[tg]=n;G.linTier[tg]=tier;
    if(tier>(G.linPrev[tg]||0))G.linFlash[tg]=1.1;
    G.linPrev[tg]=tier;
  }
  for(const u of G.units){u.buff=0;u.auraSpd=0;u.auraDmg=0;u.auraDr=0;u.auraSlow=0}
  for(const s of G.units){
    if(s.down||s.minion)continue;
    const ab=ABIL[s.cls];
    if(ab&&(ab.globalDmg||ab.globalSpd||ab.globalDr)){
      for(const u of G.units){
        if(u.down)continue;
        if(ab.globalSpd)u.auraSpd=Math.min(0.65,u.auraSpd+ab.globalSpd);
        if(ab.globalDmg)u.auraDmg=Math.min(0.55,u.auraDmg+ab.globalDmg);
        if(ab.globalDr)u.auraDr=Math.min(0.40,u.auraDr+ab.globalDr);
      }
    }else if(ab&&(ab.auraSpd||ab.auraDmg||ab.auraDr||ab.auraSlow)){
      for(const u of G.units){
        if(u===s||u.down)continue;
        if(Math.abs(u.col-s.col)+Math.abs(u.r-s.r)===1){
          if(ab.auraSpd)u.auraSpd=Math.min(0.65,u.auraSpd+ab.auraSpd);
          if(ab.auraDmg)u.auraDmg=Math.min(0.55,u.auraDmg+ab.auraDmg);
          if(ab.auraDr)u.auraDr=Math.min(0.40,u.auraDr+ab.auraDr);
          if(ab.auraSlow)u.auraSlow=Math.max(u.auraSlow,ab.auraSlow);
        }
      }
    }else{
      const p=unitFxm(s).buff;
      if(p)for(const u of G.units)if(u!==s&&!u.down&&Math.abs(u.col-s.col)<=1&&Math.abs(u.r-s.r)<=1)u.buff=Math.min(1,u.buff+0.10+0.06*p);
    }
  }
  for(const u of G.units){
    if(u.minion)continue;
    const nm=heroMaxHp(u);
    if(Math.abs(nm-u.mhp)>0.5){
      const frac=u.mhp>0?u.hp/u.mhp:1;
      u.mhp=nm;
      if(!u.down)u.hp=Math.min(nm,Math.max(1,nm*frac));
    }
  }
  renderLinBar();
}
const cost=()=>30+4*G.summons;
function st(u){
  if(u.minion)return{dmg:u.mDmg*(1+(u.auraDmg||0)),rate:u.mRate*(1+(u.auraSpd||0)),range:u.mRange};
  const c=C[u.cls],R=safeEntry(ROLE,c&&c.role,"ROLE",ROLE.V);
  const arcMul=(hasTag(u,"ARCANO")&&(c.role==="M"||shotStyle(c).form==="magic"))?(1+linVal("ARCANO")):1;
  const feraMul=hasTag(u,"FERA")?(1+linVal("FERA")):1;
  return{
    dmg:c.dmg*R.dmg*u.pw*(1+dmgBonus())*(1+(G.syn[c.s]||0))*(schLegDone(c.s)?1.05:1)*arcMul*(1+(u.auraDmg||0)),
    rate:c.rate*(1+u.buff+(u.auraSpd||0))*feraMul*(G.rajadaT>0&&c.role!=="V"?2:1),
    range:R.rng
  };
}
function plantTrap(u){
  if(!G||!u||u.down||u.minion)return;
  const ab=ABIL[u.cls];if(!ab||!ab.trap)return;
  const mine=G.traps.filter(t=>t.owner===u);
  if(mine.length>=(ab.trapMax||2))return;
  let y=EROWS-0.95-mine.length*1.55;
  if(mine.some(t=>Math.abs(t.y-y)<0.8))y=Math.max(1.1,EROWS-2.4);
  G.traps.push({owner:u,cls:u.cls,sch:C[u.cls].s,kind:ab.trap,col:u.col,y,rad:ab.rad||1.0,dmg:st(u).dmg*(ab.dmgPct||1),ab,pop:1});
  puff(u.col,y,6,ab.trap==="mina_gelo"?"#9eeeff":ab.trap==="poca"?"#86d957":ab.trap==="runa"?"#ffe55c":"#ff9a5c",1.1,0.35,0.045);
}
function vanishMinion(mn){
  if(!G||!mn)return;
  const col=SCH[C[mn.cls].s]?SCH[C[mn.cls].s].c:"#9fd3ff";
  puff(mn.x,mn.y,14,col,1.7,0.4,0.055);
  puff(mn.x,mn.y,8,"#ffffff",1.0,0.4,0.04);
  if(G.mFade)G.mFade.push({x:mn.x,y:mn.y,col:col,kind:mn.mKind,t:0.4,max:0.4});
}
function spawnMinion(u){
  if(!G||!u||u.down||u.minion)return;
  const ab=ABIL[u.cls];if(!ab||!ab.minion)return;
  if(G.units.some(x=>x.minion&&x.owner===u))return;
  const cells=freeCells();if(!cells.length)return;
  cells.sort((a,b)=>(Math.abs(a[0]-u.col)+Math.abs(a[1]-u.r))-(Math.abs(b[0]-u.col)+Math.abs(b[1]-u.r)));
  const[col,r]=cells[0];
  const s=st(u),kind=ab.minion,isRng=kind==="torreta",schCol=SCH[C[u.cls].s].c;
  const m={
    cls:u.cls,col,r,x:col,y:uy(r),rar:u.rar,lvf:u.lvf,pw:u.pw,
    minion:true,mKind:kind,owner:u,
    mhpBase:Math.max(25,u.mhp*(ab.mHp||0.6)),mhp:Math.max(25,u.mhp*(ab.mHp||0.6)),hp:Math.max(25,u.mhp*(ab.mHp||0.6)),
    mDmg:s.dmg*(ab.mDmg||0.55),mRate:s.rate*(ab.mRate||1.0),mRange:isRng?5.2:1.4,
    cd:0.25,atk:0,face:1,buff:0,auraSpd:0,auraDmg:0,auraDr:0,auraSlow:0,stun:0,pop:1,down:false,hpT:0,hk:1
  };
  G.units.push(m);
  puff(m.x,m.y,12,schCol,1.5,0.45,0.055);
  puff(m.x,m.y,6,"#ffffff",0.95,0.38,0.042);
  G.floats.push({x:m.x,y:m.y-0.35,t:0.9,txt:kind==="lobo"?"Lobo!":kind==="esqueleto"?"Esqueleto!":kind==="broto"?"Broto!":"Torreta!",col:schCol});
  recalc();
}
function triggerSummonAbil(u){
  if(!G||!u||u.minion)return;
  const ab=ABIL[u.cls];if(!ab)return;
  if(ab.trap){plantTrap(u);return}
  if(ab.minion){if(G.inWave)spawnMinion(u);return}
  if(!ab.trigs.includes("AO_INVOCAR")||!G.enemies.length)return;
  const s=st(u),c=C[u.cls],d=s.dmg*(ab.dmgPct||1),dm=durMult();
  if(u.cls==="tempestade"){
    for(const e of[...G.enemies]){G.arcs.push({x1:u.x,y1:u.y,x2:e.x,y2:e.y,t:0.25});status(e,{stun:1},d,"R",u);hurt(e,d,u)}
    G.flash=0.15;sfx("bolt");G.banner={txt:"Tempestade!",t:1,col:"#9fd3ff"};
  }else if(u.cls==="druida"){
    for(const e of[...G.enemies])if(!e.dead&&e.col===u.col){status(e,{poison:ab.poisStacks||2},d,"N",u);hurt(e,d,u);puff(e.x,e.y,6,"#86d957",1.2,0.4,0.05)}
  }else if(u.cls==="lanceira"){
    for(const e of[...G.enemies])if(!e.dead&&e.col===u.col){status(e,{slow:2},d,"G",u);if(!e.boss)e.y=Math.max(-0.5,e.y-(ab.knock||0.6));hurt(e,d,u);puff(e.x,e.y,6,"#a8e4ff",1.3,0.4,0.05)}
  }else if(u.cls==="dragonesa"||u.cls==="dragao"||u.cls==="supernova"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||3);
    for(const e of tg){G.arcs.push({ring:1,x:e.x,y:e.y,r:0.75,t:0.22,h:18});status(e,{burn:3},d,c.s,u);hurt(e,d,u)}
    sfx("fire");
  }else if(u.cls==="fenixI"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||4);
    for(const e of tg){G.arcs.push({ring:1,x:e.x,y:e.y,r:0.8,t:0.24,h:36});applySchoolMark(e,"L",d,u);status(e,{burn:3},d,"F",u);hurt(e,d,u)}
    sfx("fire");
  }else if(u.cls==="avatar"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||4);
    for(const e of tg){G.arcs.push({x1:u.x,y1:u.y,x2:e.x,y2:e.y,t:0.2});status(e,{burn:2,slow:2},d,"R",u);hurt(e,d,u)}
    sfx("bolt");
  }else if(u.cls==="rainha"||u.cls==="banshee"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||4);
    for(const e of tg){
      e.slowT=Math.max(e.slowT,(ab.slowDur||2.5)*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.48);tryReact(e,"slow",d,c.s,u);
      if(u.cls==="banshee"){e.markT=Math.max(e.markT,(ab.markDur||4)*dm);applySchoolMark(e,"S",d,u)}
      hurt(e,d,u);puff(e.x,e.y,6,u.cls==="banshee"?"#c9a8ff":"#a8e4ff",1.2,0.4,0.05);
    }
    sfx(u.cls==="banshee"?"dark":"ice");
  }else if(u.cls==="valqC"||u.cls==="mamute"){
    for(const e of[...G.enemies])if(!e.dead&&e.col===u.col){
      e.slowT=Math.max(e.slowT,(ab.slowDur||2.5)*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.45);tryReact(e,"slow",d,"G",u);
      if(u.cls==="valqC")applySchoolMark(e,"L",d,u);
      if(ab.knock&&!e.boss)e.y=Math.max(-0.5,e.y-ab.knock);
      hurt(e,d,u);puff(e.x,e.y,7,"#a8e4ff",1.3,0.4,0.05);
    }
    sfx("ice");
  }else if(u.cls==="arcanjoR"){
    const tg=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,ab.targets||4);
    for(const e of tg){G.arcs.push({x1:u.x,y1:u.y,x2:e.x,y2:e.y,t:0.22});e.stunT=Math.max(e.stunT,(ab.stunDur||0.8)*(e.boss?0.4:1)*dm);tryReact(e,"stun",d,"R",u);applySchoolMark(e,"L",d,u);hurt(e,d,u)}
    sfx("bolt");
  }else if(u.cls==="grifo"){
    const tg=[...G.enemies].filter(e=>!e.dead&&e.col===u.col).sort((a,b)=>b.y-a.y)[0]||[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y)[0];
    if(tg){G.arcs.push({x1:u.x,y1:u.y,x2:tg.x,y2:tg.y,t:0.2});tg.stunT=Math.max(tg.stunT,(ab.stunDur||0.9)*(tg.boss?0.4:1)*dm);tryReact(tg,"stun",d,"R",u);hurt(tg,d,u);sfx("bolt")}
  }else if(u.cls==="solD"){
    for(const o of G.units)if(!o.down&&!o.minion)healHero(o,o.mhp*0.08);
    for(const e of[...G.enemies])if(!e.dead){e.markT=Math.max(e.markT,(ab.markDur||5)*dm);applySchoolMark(e,"L",d,u);G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.28,h:48});hurt(e,d,u)}
    G.flash=0.2;
  }else if(u.cls==="infernoD"){
    for(const e of[...G.enemies])if(!e.dead){G.arcs.push({ring:1,x:e.x,y:e.y,r:0.95,t:0.3,h:18});status(e,{burn:4},d,"F",u);if(ab.knock&&!e.boss)e.y=Math.max(-0.5,e.y-ab.knock);hurt(e,d,u)}
    G.shake=Math.max(G.shake,0.28);
  }else if(u.cls==="invernoD"){
    for(const e of[...G.enemies])if(!e.dead){e.slowT=Math.max(e.slowT,(ab.slowDur||4)*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.6);e.stunT=Math.max(e.stunT,(ab.stunDur||1.2)*(e.boss?0.4:1)*dm);tryReact(e,"slow",d,"G",u);G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.3,h:198});hurt(e,d,u)}
  }else if(u.cls==="gaiaD"){
    for(const o of G.units)if(!o.minion){
      if(o.down&&!o.revivedWave){o.down=false;o.revivedWave=1;o.hp=o.mhp*0.5;o.hpT=2;puff(o.x,o.y,14,"#86d957",1.8,0.55,0.06);G.floats.push({x:o.x,y:o.y-0.4,t:1.0,txt:"REVIVEU!",col:"#86d957"})}
      else if(!o.down)healHero(o,o.mhp*0.08);
    }
    for(const e of[...G.enemies])if(!e.dead){status(e,{poison:ab.poisStacks||3},d,"N",u);e.stunT=Math.max(e.stunT,(ab.stunDur||1.0)*(e.boss?0.4:1)*dm);tryReact(e,"stun",d,"N",u);G.arcs.push({ring:1,x:e.x,y:e.y,r:0.85,t:0.28,h:112});hurt(e,d,u)}
    recalc();
  }else if(u.cls==="trovaoD"){
    for(const e of[...G.enemies])if(!e.dead){G.arcs.push({x1:u.x,y1:u.y,x2:e.x,y2:e.y,t:0.3});e.stunT=Math.max(e.stunT,(ab.stunDur||0.9)*(e.boss?0.4:1)*dm);tryReact(e,"stun",d,"R",u);hurt(e,d,u)}
    G.flash=0.18;
  }else if(u.cls==="abismoD"){
    for(const e of[...G.enemies])if(!e.dead){e.markT=Math.max(e.markT,(ab.markDur||5)*dm);e.weakT=Math.max(e.weakT,4*dm);e.weakA=Math.max(e.weakA,0.35);applySchoolMark(e,"S",d,u);G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.3,h:286});hurt(e,d,u)}
  }
}
function triggerDeathAbil(u){
  if(!G||!u||u.minion)return;
  const ab=ABIL[u.cls];if(!ab||!ab.trigs.includes("ULTIMO_SUSPIRO"))return;
  const s=st(u),c=C[u.cls],d=s.dmg*(ab.blastPct||ab.dmgPct||1),dm=durMult();
  if(u.cls==="ent"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:1.6,t:0.35,h:110});
    for(const e of[...G.enemies])if(!e.dead&&e.col===u.col){e.slowT=Math.max(e.slowT,2*dm);e.slowF=Math.max(e.slowF,0.4);e.stunT=Math.max(e.stunT,(ab.stunDur||1.5)*(e.boss?0.5:1)*dm);tryReact(e,"stun",d,"N",u)}
    G.floats.push({x:u.x,y:u.y-0.5,t:1.0,txt:"RAÍZES!",col:"#86d957"});
  }else if(u.cls==="cogumelos"){
    G.traps.push({owner:u,cls:u.cls,sch:"N",kind:"poca",col:u.col,y:Math.max(1.2,EROWS-0.7),rad:ab.rad||1.1,dmg:d,ab,pop:1});
    puff(u.x,u.y,10,"#86d957",1.6,0.5,0.06);
  }else if(u.cls==="praga"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.blastRad||2.0,t:0.35,h:110});
    for(const e of[...G.enemies])if(!e.dead&&Math.hypot(e.x-u.x,e.y-u.y)<=(ab.blastRad||2.0)){status(e,{poison:3},d,"S",u);applySchoolMark(e,"S",d,u);hurt(e,d,u)}
  }else if(u.cls==="necro"){
    const mn=G.units.find(x=>x.minion&&x.owner===u);
    const ox=mn?mn.x:u.x,oy=mn?mn.y:u.y;
    G.arcs.push({ring:1,x:ox,y:oy,r:ab.rad||1.5,t:0.35,h:280});
    for(const e of[...G.enemies])if(!e.dead&&Math.hypot(e.x-ox,e.y-oy)<=(ab.rad||1.5)){e.markT=Math.max(e.markT,(ab.markDur||4)*dm);applySchoolMark(e,"S",d,u)}
    if(mn)G.units=G.units.filter(x=>x!==mn);
  }else if(u.cls==="anao"||u.cls==="vulcano"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.6,t:0.32,h:22});
    for(const e of[...G.enemies])if(!e.dead&&Math.hypot(e.x-u.x,e.y-u.y)<=(ab.rad||1.6)){status(e,{burn:2,poison:u.cls==="vulcano"?2:0},d,"F",u);if(ab.knock&&!e.boss)e.y=Math.max(-0.5,e.y-ab.knock);hurt(e,d,u)}
  }else if(u.cls==="brasa"||u.cls==="inferno"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.6,t:0.32,h:14});
    let near=null,nd=99;
    for(const e of[...G.enemies])if(!e.dead){const dist=Math.hypot(e.x-u.x,e.y-u.y);if(dist<=(ab.rad||1.6)){status(e,{burn:2},d,"F",u);if(u.cls==="inferno")applySchoolMark(e,"S",d,u);hurt(e,d,u)}if(dist<nd){nd=dist;near=e}}
    if(near&&!near.dead)near.markT=Math.max(near.markT,(ab.markDur||4)*dm);
  }else if(u.cls==="abismo"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.8,t:0.35,h:285});
    for(const e of[...G.enemies])if(!e.dead&&Math.hypot(e.x-u.x,e.y-u.y)<=(ab.rad||1.8)){e.markT=Math.max(e.markT,(ab.markDur||4)*dm);applySchoolMark(e,"S",d,u);hurt(e,d,u)}
  }else if(u.cls==="sentinela"||u.cls==="glacial"||u.cls==="mamute"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.7,t:0.35,h:195});
    for(const e of[...G.enemies])if(!e.dead&&Math.hypot(e.x-u.x,e.y-u.y)<=(ab.rad||1.7)){e.slowT=Math.max(e.slowT,(ab.slowDur||3)*dm);e.slowF=Math.max(e.slowF,ab.slowF||0.5);e.stunT=Math.max(e.stunT,(ab.stunDur||0.9)*(e.boss?0.5:1)*dm);tryReact(e,"stun",d,"G",u);hurt(e,d,u)}
  }else if(u.cls==="arcanjo"||u.cls==="serafim"){
    G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.7,t:0.35,h:48});
    for(const o of G.units)if(o!==u&&!o.down&&Math.abs(o.col-u.col)+Math.abs(o.r-u.r)===1)healHero(o,o.mhp*(ab.healPct||0.25));
    for(const e of[...G.enemies])if(!e.dead&&Math.hypot(e.x-u.x,e.y-u.y)<=(ab.rad||1.7)){applySchoolMark(e,"L",d,u);hurt(e,d,u)}
  }
}

/* ondas */
function realmMult(){return(!G||!G.ph||G.ph.endless)?{hp:1,d:1}:(REALM_MULT[G.ph.r]||{hp:1,d:1})}
function hpBase(n){if(G.ph.endless){let h=BAL.hp*2.06;for(let i=2;i<=n;i++)h*=i<=30?BAL.eg:i<=80?1.14:1.08;return h*G.affHp}return BAL.hp*G.ph.hpFactor*realmMult().hp*Math.pow(BAL.g,n-1)*G.affHp}
function dpsBase(n){return G.ph.endless?BAL.d*1.54*Math.pow(1.15,n-1)*G.affD:BAL.d*Math.pow(G.ph.factor,0.85)*realmMult().d*Math.pow(BAL.dg,n-1)*G.affD}
function pool(i,n){const p=["g","g","g"];if(n>=2)p.push("r");if(n>=4)p.push("b");if(i>=1&&n>=2)p.push("a");if(i>=1&&n>=3)p.push("f");if(i>=2&&n>=3)p.push("h","l");if(i>=3&&n>=3)p.push("s");if(i>=4)p.push("b","a","f");return p}
const PATN={linha:"Linha",lança:"Ponta de lança",pinça:"Pinça",enxame:"Enxame"};
function genWave(n){
  const ph=G.ph,R=rng(G.seed*7919+n*104729+(ph.r*13+ph.s*7)),q=[],endless=!!ph.endless,ei=endless?Math.min(5,Math.floor(n/7)):ph.r;
  if(ph.mode==="boss"){
    const esc=["g","r","a","b"];
    for(let j=0;j<4;j++)q.push({k:esc[j],col:[0,1,3,4][j],t:0.5+j*0.5});
    q.push({k:"boss",col:2,t:2.8});
    return{pat:"lança",hot:2,list:q};
  }
  if(ph.mode==="puzzle"){
    const pz=ph.puzzle,pat=pz.pat||"linha",hot=2,cnt=Math.min(12,4+2*n);
    const colFor=j=>{if(pat==="pinça")return j%2===0?0:4;if(pat==="lança")return[2,2,1,3,2][j%5];return j%5};
    for(let j=0;j<cnt;j++)q.push({k:pz.pool[j%pz.pool.length],col:colFor(j),t:0.5+j*(pat==="enxame"?0.28:0.55)});
    return{pat,hot,list:q};
  }
  const swarm=n>=3&&n%4===3;
  let pat=swarm?"enxame":n<3?"linha":["linha","lança","pinça","lança"][Math.floor(R()*4)];
  if(pat==="pinça"&&n<4)pat="linha";
  const hot=Math.floor(R()*LANES);
  let cnt=swarm?Math.min(44,10+4*n):Math.min(32,5+2*n);
  if(ph.type==="treasure")cnt=Math.max(4,Math.round(cnt*0.55));
  const pl=pool(ei,n);
  const colFor=()=>{const r=R();if(pat==="lança")return r<0.7?Math.max(0,Math.min(4,hot+(R()<0.7?0:R()<0.5?-1:1))):Math.floor(R()*5);if(pat==="pinça")return r<0.75?(R()<0.5?0:4):Math.floor(R()*5);return Math.floor(R()*5)};
  for(let j=0;j<cnt;j++){let k=swarm?"m":pl[Math.floor(R()*pl.length)];if(!swarm&&(G.affFly>0||G.affSh>0)){if(R()<G.affFly)k="f";else if(R()<G.affSh)k="a"}q.push({k,col:colFor()})}
  if((!endless&&ph.type==="boss"&&n===ph.waves)||(endless&&n%5===0))q.push({k:"boss",col:1+Math.floor(R()*3)});
  let t=0.5;const gap=ph.type==="treasure"?(swarm?0.16:0.34):(swarm?0.2:0.5);
  for(let j=0;j<q.length;j++){q[j].t=t;t+=q[j+1]&&q[j+1].k==="boss"?2:(j%4===3)?(ph.type==="treasure"?1:1.5):gap}
  return{pat,hot,list:q};
}
function preview(w){const out=[];for(let c=0;c<LANES;c++)out.push({n:0,k:{}});for(const e of w.list){const o=out[e.col];o.n++;o.k[e.k]=(o.k[e.k]||0)+1}for(const o of out){let b=null;for(const k in o.k)if(!b||k==="boss"||(b!=="boss"&&o.k[k]>o.k[b]))b=k;o.top=b}return out}
function startWave(early){
  if(G.inWave||G.over)return;
  if(early&&G.nextT>0&&!(G.ph&&G.ph.mode==="tutorial")){
    const saved=Math.ceil(Math.max(0,G.nextT)),b=Math.round(saved*PREP_GOLD_PER_SEC);
    if(b>0){
      G.gold+=b;
      G.floats.push({x:2,y:EROWS+0.8,t:1.4,txt:"+"+b+" ouro (prep.)",col:"#ffd24a"});
      toast("Onda antecipada","+"+b+" de ouro ("+saved+"s poupados)");
    }
  }
  if(G.ph.endless&&G.wave>1&&G.wave%10===1){const a=AFF[Math.floor(Math.random()*AFF.length)];G.aff.push(a.n);if(a.hp)G.affHp*=a.hp;if(a.d)G.affD*=a.d;if(a.s)G.affS*=a.s;if(a.fly)G.affFly+=a.fly;if(a.shield)G.affSh+=a.shield;toast("Afixo da fenda: "+a.n,"Ele se acumula até o fim da corrida.");G.next=genWave(G.wave)}
  if(G.ph.endless&&G.bgTh!==battleTheme())buildBg();
  G.started=true;G.angel=0;G.celRev=0;const w=G.next||genWave(G.wave);G.queue=w.list.map(e=>({...e}));G.next=null;G.waveT=0;G.waveN=G.queue.length;G.inWave=true;sfx("wave");
  for(const u of [...G.units])if(!u.minion&&!u.down){u.rebirth=0;u.revivedWave=0;u.healBudget=u.mhp*HEAL_CAP_PER_SEC;const ab=ABIL[u.cls];if(ab&&ab.minion)spawnMinion(u);else if(ab&&ab.trap&&!G.traps.some(t=>t.owner===u))plantTrap(u)}
  const boss=G.queue.some(e=>e.k==="boss");
  if(window.AUDIO){
    if(boss)window.AUDIO.playMusic("m_chefe",1.5);
    else if(G.ph.endless)window.AUDIO.playMusic(battleMusicId(),1.5);
  }
  G.banner={txt:boss?bossFor(G.wave)[1]+"!":w.pat==="enxame"?"Enxame!":"Onda "+G.wave,t:1.3,col:boss?"#ff7a5c":"#ffe9a3"};
  if(window.TUT&&window.TUT.isActive())window.TUT.onAction("wave");
  sel=null;selAutoHide=0;ui();
}
function weakest(){let best=0,bv=1e9;for(let c=0;c<LANES;c++){let v=0;for(const u of G.units)if(!u.down&&u.col===c)v+=C[u.cls].tier;if(v<bv){bv=v;best=c}}return best}
function spawn(k,col,y){
  const T=ET[k],F=FOES[G.ph.th],n=G.wave;let lk;
  if(k==="g")lk=F.g;else if(k==="r"||k==="m")lk=F.r;else if(k==="b")lk=F.b;else if(k==="boss")lk=F.boss;else lk=XL[k];
  if(T.charge)col=weakest();
  const hp=hpBase(n)*T.hp*(k==="boss"&&!(!G.ph.endless&&n===G.ph.waves)?0.55:1)*(k==="boss"&&G.ph.bossHpMult?G.ph.bossHpMult:1);
  const gm=G.ph.type==="treasure"?1.5:1;
  const dm=k==="boss"&&G.ph.bossDpsMult?G.ph.bossDpsMult:1;
  G.enemies.push({k,col,x:col,y:y==null?-0.7:y,lk:lk[0],eh:lk[1],hp,max:hp,dps:dpsBase(n)*T.dps*dm,spd:T.spd*G.affS,sz:T.sz,boss:k==="boss",fly:!!T.fly,shield:!!T.shield,healK:T.heal?1:0,split:!!T.split,wall:T.wall,gold:Math.max(1,Math.round((3+Math.floor(n/4))*T.gold*gm)),hitT:0,slowT:0,slowF:0,stunT:0,stunCd:0,burnT:0,burnD:0,burnG:0,burnK:0,poisT:0,poisD:0,poisS:0,weakT:0,weakA:0,markT:0,lumenT:0,umbraT:0,eclipseT:0,shatter:0,reactCd:0,bleedT:0,bleedD:0,bonus:0,acd:0.5,fight:0,roar:k==="boss"?5:0,dead:false,walk:Math.random()*6,lim:WALLY});
  if(y==null)puff(col,-0.3,6,"#b98cff",1,0.4,0.05);
}
function applySchoolMark(e,sch,dmg,u){
  if(!e||e.dead)return;
  if(sch==="L"){e.lumenT=REACT_CFG.markDur*durMult();tryReact(e,"lumen",dmg,sch,u)}
  else if(sch==="S"){e.umbraT=REACT_CFG.markDur*durMult();tryReact(e,"umbra",dmg,sch,u)}
}
function tryReact(e,kind,dmg,srcSch,u){
  if(!e||e.dead||e.reactCd>0)return false;
  const hasGod=id=>!!(G&&G.units.some(x=>!x.minion&&!x.down&&x.cls===id));
  const rMult=(1+(linTier("ELEMENTAL")>=4?LINEAGE_META.ELEMENTAL.b4:0))*(hasGod("infernoD")&&(kind==="burn"||kind==="slow"||kind==="poison")?(1+(ABIL.infernoD.reactBonus||0.25)):1);
  const dMul=durMult();
  // 1. VAPOR: burn + frost/slow
  if((kind==="burn"&&e.slowT>0)||(kind==="slow"&&e.burnT>0)){
    e.reactCd=REACT_CFG.cd;
    e.burnT=0;e.burnD=0;e.slowT=0;e.slowF=0;
    const vd=Math.max(dmg||10,10)*REACT_CFG.vaporMult*rMult;
    G.arcs.push({ring:1,x:e.x,y:e.y,r:REACT_CFG.vaporRad,t:0.32,h:32});
    puff(e.x,e.y,14,"#ffcf86",2.0,0.5,0.06);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"VAPOR!",col:"#ffcf86"});fxReact("vapor",e);
    for(const o of[...G.enemies])if(!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=REACT_CFG.vaporRad)hurt(o,vd,u);
    if(u&&!u.minion&&u.cls==="dragonesa"){const ed=vd*0.5;G.arcs.push({ring:1,x:e.x,y:e.y,r:1.0,t:0.22,h:12});for(const o of[...G.enemies])if(!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=1.0)hurt(o,ed,u)}
    return true;
  }
  // 2. PRAGA: poison + burn
  if((kind==="poison"&&e.burnT>0)||(kind==="burn"&&e.poisT>0)){
    e.reactCd=REACT_CFG.cd;
    const stks=Math.max(2,e.poisS||2),pd=Math.max(e.poisD||0,(dmg||10)*0.18*rMult);
    G.arcs.push({ring:1,x:e.x,y:e.y,r:REACT_CFG.pragaRad,t:0.32,h:105});
    puff(e.x,e.y,12,"#a6ff5c",1.7,0.5,0.055);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"PRAGA!",col:"#a6ff5c"});fxReact("praga",e);
    for(const o of[...G.enemies])if(o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=REACT_CFG.pragaRad){
      o.poisS=Math.min(5,Math.max(o.poisS,stks));o.poisD=Math.max(o.poisD,pd);o.poisT=Math.max(o.poisT,4*dMul);
      if(rMult>1)hurt(o,(dmg||10)*0.35*(rMult-1),u);
    }
    if(u&&!u.minion&&u.cls==="dragonesa"){const ed=Math.max(dmg||10,10)*0.5;G.arcs.push({ring:1,x:e.x,y:e.y,r:1.0,t:0.22,h:12});for(const o of[...G.enemies])if(!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=1.0)hurt(o,ed,u)}
    return true;
  }
  // 3. ESTILHAÇAR: frost/slow + stun de Raio
  if(kind==="stun"&&srcSch==="R"&&e.slowT>0){
    e.reactCd=REACT_CFG.cd;
    e.shatter=1;
    G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.28,h:195});
    puff(e.x,e.y,10,"#9eeeff",1.8,0.45,0.05);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"ESTILHAÇAR!",col:"#9eeeff"});fxReact("estilhacar",e);
    return true;
  }
  // 4. ECLIPSE: lumen (L) + umbra (S)
  if(e.lumenT>0&&e.umbraT>0){
    e.reactCd=REACT_CFG.cd;
    e.lumenT=0;e.umbraT=0;
    e.eclipseT=REACT_CFG.eclipseDur*dMul;
    G.arcs.push({ring:1,x:e.x,y:e.y,r:1.0,t:0.32,h:280});
    puff(e.x,e.y,12,"#e8a8ff",1.7,0.5,0.055);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"ECLIPSE!",col:"#e8a8ff"});fxReact("eclipse",e);
    if(rMult>1)hurt(e,(dmg||10)*0.4*(rMult-1),u);
    return true;
  }
  // 5. PRISÃO: slow + stun (não-Raio ou slow em alvo atordoado)
  if((kind==="stun"&&srcSch!=="R"&&e.slowT>0)||(kind==="slow"&&e.stunT>0)){
    e.reactCd=REACT_CFG.cd;
    e.stunT=Math.max(e.stunT,(e.boss?REACT_CFG.prisaoBoss:REACT_CFG.prisaoDur)*dMul);
    G.arcs.push({ring:1,x:e.x,y:e.y,r:0.9,t:0.3,h:210});
    puff(e.x,e.y,10,"#b6e3ff",1.4,0.5,0.05);
    G.floats.push({x:e.x,y:e.y-0.5,t:1.05,txt:"PRISÃO!",col:"#b6e3ff"});fxReact("prisao",e);
    return true;
  }
  return false;
}
function hurt(e,amt,srcU,noExp){
  if(e.dead)return;
  if(e.weakT>0)amt*=1+e.weakA;
  if(e.markT>0)amt*=1+REACT_CFG.markAmp;
  if(e.eclipseT>0)amt*=1+REACT_CFG.eclipseArm;
  if(e.slowT>0&&G&&G.units.some(x=>!x.minion&&!x.down&&x.cls==="invernoD"))amt*=1+(ABIL.invernoD.frostVuln||0.25);
  const wasMarked=e.markT>0;
  const dealt=Math.min(e.hp,Math.max(0,amt));
  if(srcU&&!srcU.minion)srcU.dmgDone=(srcU.dmgDone||0)+dealt;
  e.hp-=amt;e.hitT=0.1;
  // SOMBRIO 4 / Deus do Abismo: executa inimigos com pouca vida
  if(e.hp>0&&!e.boss&&G&&G.units.some(x=>!x.minion&&!x.down&&x.cls==="abismoD")&&e.hp/e.max<(ABIL.abismoD.execTh||0.18)){
    e.hp=0;G.floats.push({x:e.x,y:e.y-0.45,t:0.85,txt:"ABISMO!",col:"#d79bff"});
  }else if(e.hp>0&&linTier("SOMBRIO")>=4&&e.hp/e.max<(e.boss?LINEAGE_META.SOMBRIO.b4*0.5:LINEAGE_META.SOMBRIO.b4)){
    e.hp=0;G.floats.push({x:e.x,y:e.y-0.45,t:0.8,txt:"EXECUTADO!",col:"#d79bff"});
  }
  if(e.hp<=0){
    e.dead=true;sfx("death");puff(e.x,e.y,e.boss?26:10,"#cfc7b0",e.boss?2.6:1.8,0.5,0.07);if(e.boss){G.shake=0.35;track("bossKills");if(window.AUDIO&&!G.over&&G.ph.mode!=="boss"&&!G.enemies.some(o=>o!==e&&!o.dead&&o.boss))window.AUDIO.playMusic(battleMusicId(),1.5)}
    if(e.boss&&!G.ph.mode){const bth=G.ph.endless?BOSS_ORDER[Math.floor((G.wave-1)/5)%6]:G.ph.th;if(!P.bosses[bth]){P.bosses[bth]=1;P.gems+=15;G.gems=(G.gems||0)+15;persist();G.floats.push({x:e.x,y:e.y-0.55,t:1.2,txt:"+15 gemas",col:"#d79bff"});toast("Chefe derrotado pela 1ª vez!",BOSS[bth][1]+" · +15 gemas")}}
    const g=e.gold+e.bonus;G.gold+=g;G.floats.push({x:e.x,y:e.y,t:0.8,txt:"+"+g,col:"#ffd24a"});
    G.mana=Math.min(100,G.mana+(e.boss?30:e.k==="m"?1.5:4));G.kills++;
    if(e.split)for(const o of[0.15,0.45])spawn("m",e.col,Math.max(-0.5,e.y-o));
    if(e.poisT>0&&G.units.some(u=>!u.minion&&u.cls==="cogumelos"&&!u.down)){for(const o of G.enemies)if(o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<1.3){o.poisS=Math.min(5,o.poisS+2);o.poisD=Math.max(o.poisD,e.poisD);o.poisT=4*durMult()}puff(e.x,e.y,10,"#a6e36a",1.4,0.6,0.06)}
    // SOMBRIO 2/3/4: inimigo morto explode 5/10/15% HP máx. (teto de chefe para não quebrar Infinito)
    const somV=linVal("SOMBRIO");
    if(somV>0&&!noExp){
      const xd=Math.min(e.max,hpBase(G.wave)*2.5)*somV;
      G.arcs.push({ring:1,x:e.x,y:e.y,r:1.05,t:0.24,h:285});
      for(const o of[...G.enemies])if(o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=1.05)hurt(o,xd,srcU,true);
    }
    // Conde Vampiro (sombra) & Imperador das Sombras Elétricas (ninjaR): abater marcado -> ECO 50% + cura
    if(wasMarked&&srcU&&!srcU.down&&!srcU.minion&&(srcU.cls==="sombra"||srcU.cls==="ninjaR")){
      const ab=ABIL[srcU.cls];
      healHero(srcU,srcU.mhp*(ab.healPct||0.12));
      const nxt=G.enemies.find(o=>!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<=2.4);
      if(nxt){G.arcs.push(srcU.cls==="ninjaR"?{x1:e.x,y1:e.y,x2:nxt.x,y2:nxt.y,t:0.18}:{slash:1,x:nxt.x,y:nxt.y,t:0.18,h:340});hurt(nxt,st(srcU).dmg*(ab.echoPct||0.5),srcU,true)}
    }
  }
}
function hitHero(u,amt){
  if(u.down)return;
  if(G.gritoT>0)amt*=0.5;
  if(u.auraDr>0)amt*=1-u.auraDr;
  // GUERREIRO 4: 15% de chance de bloquear golpe
  if(hasTag(u,"GUERREIRO")&&linTier("GUERREIRO")>=4&&Math.random()<LINEAGE_META.GUERREIRO.b4){
    G.floats.push({x:u.x,y:u.y-0.35,t:0.7,txt:"BLOQUEIO!",col:"#ffe27a"});
    return;
  }
  u.hp-=amt;u.hpT=2;
  if(u.hp<=0){
    // Máx. 1 reviver por herói por onda (Fênix Imperial e CELESTIAL 4 NÃO acumulam: vale o primeiro)
    if(!u.minion&&!u.revivedWave){
      if(u.cls==="fenixI"&&!u.rebirth){
        const ab=ABIL.fenixI,d=st(u).dmg*(ab.blastPct||1.4);
        u.rebirth=1;u.revivedWave=1;u.hp=u.mhp*(ab.rebirthHp||0.45);u.hpT=2;
        G.arcs.push({glow:1,x:u.x,y:u.y,r:1.5,t:0.7,max:0.7,h:34});
        G.arcs.push({ring:1,x:u.x,y:u.y,r:ab.rad||1.7,t:0.35,h:28});
        for(const e of[...G.enemies])if(!e.dead&&Math.hypot(e.x-u.x,e.y-u.y)<=(ab.rad||1.7)){status(e,{burn:3},d,"F",u);applySchoolMark(e,"L",d,u);hurt(e,d,u)}
        G.floats.push({x:u.x,y:u.y-0.45,t:1.1,txt:"RENASCEU!",col:"#ffcf66"});
        sfx("fire");return;
      }
      if(!G.celRev&&linTier("CELESTIAL")>=4){
        G.celRev=1;u.revivedWave=1;u.hp=u.mhp*0.5;u.hpT=2;
        G.arcs.push({glow:1,x:u.x,y:u.y,r:1.2,t:0.65,max:0.65,h:48});
        puff(u.x,u.y,18,"#ffe27a",2.0,0.6,0.06);
        G.floats.push({x:u.x,y:u.y-0.4,t:1.1,txt:"REVIVEU!",col:"#ffe27a"});
        sfx("heal");return;
      }
    }
    if(u.minion){
      vanishMinion(u);
      G.units=G.units.filter(x=>x!==u);
      if(sel===u)sel=null;
      recalc();return;
    }
    u.hp=0;u.down=true;u.atk=0;puff(u.x,u.y,12,"#e0604a",1.6,0.5,0.06);G.floats.push({x:u.x,y:u.y-0.3,t:1,txt:"abatido",col:"#ff9b8a"});G.shake=Math.max(G.shake,0.12);sfx("leak");
    triggerDeathAbil(u);
    recalc();
  }
}
function cast(cx,cy){
  if(G.noMeteor)return;
  G.mana=0;G.aim=false;G.meteors++;const base=hpBase(G.wave);
  for(const e of[...G.enemies])if(Math.hypot(e.x-cx,e.y-cy)<=1.4){hurt(e,base*(e.boss?2:1.6));if(!e.dead){e.burnT=3;e.burnD=Math.max(e.burnD,base*0.15);e.burnG=1;e.stunT=Math.max(e.stunT,e.boss?0.4:1)}}
  if(FXIMG.meteoro){
    fxSpawn("meteoro",cx+2.2,Math.max(-2.2,cy-3.6),{kind:"meteor",ex:cx,ey:cy,t:0.26,size:1.75,trail:true,onEnd:()=>{fxImpact("F",cx,cy,2.35);fxSpawn("onda",cx,cy,{kind:"wave",t:0.45,s0:0.4,s1:1.9,size:1.5})}});
  }else{
    G.arcs.push({ring:1,x:cx,y:cy,r:1.4,t:0.25,h:20});
  }
  puff(cx,cy,40,"#ff8a3c",3,0.7,0.09);puff(cx,cy,20,"#ffd24a",2,0.6,0.07);
  if(G.decals.length<40)G.decals.push({x:cx,y:cy,t:4,el:"fire",r:0.9});G.shake=0.35;sfx("meteor");
  if(!(G.ph&&G.ph.mode==="tutorial"))track("spells");
  if(window.TUT&&window.TUT.isActive())window.TUT.onAction("meteor");
}
function order(k){
  if(!G||G.over)return;
  if(k==="g"){if(G.cdG>0)return;G.cdG=25;G.gritoT=5;G.banner={txt:"Grito de Guerra!",t:1,col:"#9fd3ff"};sfx("roar");track("orders")}
  if(k==="r"){if(G.cdR>0)return;G.cdR=30;G.rajadaT=4;G.banner={txt:"Rajada!",t:1,col:"#ffe55c"};sfx("bolt");track("orders")}
  if(k==="h"){if(G.cdH>0)return;G.cdH=40;for(const u of G.units){if(u.down){u.down=false;u.hp=u.mhp*0.3}else u.hp=Math.min(u.mhp,u.hp+u.mhp*0.3);u.hpT=1.5;puff(u.x,u.y,6,"#7bffb0",1,0.5,0.05)}recalc();sfx("discover");track("orders")}
  tick();
}
function status(e,m,dmg,srcSch,srcU){
  const dm=durMult();
  if(m.burn){const react=tryReact(e,"burn",dmg,srcSch,srcU);if(!react){e.burnT=3*dm;e.burnD=Math.max(e.burnD,dmg*0.2*m.burn);e.burnG=2}}
  if(m.slow){const react=tryReact(e,"slow",dmg,srcSch,srcU);if(!react){e.slowT=1.8*dm;e.slowF=Math.max(e.slowF,Math.min(0.7,0.25+0.09*m.slow))}}
  if(m.stun&&e.stunCd<=0&&Math.random()<Math.min(0.3,0.12+0.05*m.stun)){e.stunT=Math.min(0.9,0.45+0.12*m.stun)*(e.boss?0.4:1)*dm;e.stunCd=e.stunT+1.2;tryReact(e,"stun",dmg,srcSch,srcU)}
  if(m.poison){e.poisS=Math.min(5,e.poisS+1);e.poisD=Math.max(e.poisD,dmg*0.09*m.poison);e.poisT=4*dm;tryReact(e,"poison",dmg,srcSch,srcU)}
  if(m.weaken){e.weakT=3*dm;e.weakA=Math.max(e.weakA,0.15+0.07*m.weaken)}
  if(m.gold)e.bonus=Math.max(e.bonus,m.gold);
  if(m.knock&&!e.boss&&Math.random()<0.1+0.05*m.knock){e.y=Math.max(-0.5,e.y-0.8);puff(e.x,e.y+0.2,6,"#a39263",1.2,0.4,0.07)}
}
function impact(s){
  const e=s.t,m=s.m,u=s.u,sch=s.sch||(u?C[u.cls].s:"");if(e.dead)return;
  puff(e.x,e.y,s.el==="plain"?3:7,s.col,1.6,0.35,0.05);
  if((s.el==="fire"||s.el==="ice"||s.el==="venom")&&G.decals.length<40)G.decals.push({x:e.x,y:e.y+0.2,t:3,el:s.el,r:0.26+Math.random()*0.12});
  if(sch)fxImpact(sch,e.x,e.y-0.1,s.sup?1.25:1);if(s.form==="slash")G.arcs.push({slash:1,x:e.x,y:e.y,t:0.16,h:s.h});
  let dmg=s.dmg,didCrit=false;
  if(e.shield&&s.role==="A")dmg*=(e.eclipseT>0?0.7:0.4);
  if(e.fly&&s.role==="A")dmg*=2;
  if(m.exec&&e.hp/e.max<0.35)dmg*=1+0.2*m.exec;
  if(u&&!u.minion&&u.cls==="cacadora"&&e.markT>0&&e.hp/e.max<0.35)dmg*=1+(ABIL.cacadora.execBonus||0.25);
  if(u&&!u.minion&&u.cls==="elfa"&&e.markT>0)dmg*=1+(ABIL.elfa.markBonus||0.15);
  if(m.frost&&e.slowT>0)dmg*=1+0.5*m.frost;
  if(e.shatter>0){
    e.shatter=0;
    const rMult=1+(linTier("ELEMENTAL")>=4?LINEAGE_META.ELEMENTAL.b4:0);
    dmg*=REACT_CFG.shatterMult*rMult;
    G.floats.push({x:e.x,y:e.y-0.45,t:0.75,txt:"ESTILHAÇOU!",col:"#9eeeff"});
  }
  if(m.crit&&Math.random()<0.15+0.05*m.crit){dmg*=3;didCrit=true;G.floats.push({x:e.x,y:e.y-0.4,t:0.6,txt:"CRÍTICO",col:"#fff"});fxSpawn("re_critico",e.x,e.y-0.2,{t:0.35,s0:0.5,s1:1.15,size:1.15,rot:Math.random()*0.6-0.3})}
  // Marcas de escola L/S (lumen/umbra -> ECLIPSE) e gatilhos de MARCA/AURA
  if(sch)applySchoolMark(e,sch,dmg,u);
  if(u&&!u.minion){
    const ab=ABIL[u.cls];
    if(ab){
      if(u.cls==="elfa"&&((u.atkN||0)%ab.markEvery===0))e.markT=Math.max(e.markT,(ab.markDur||4)*durMult());
      else if((u.cls==="cacadora"||u.cls==="abismo"||u.cls==="abismoD"||u.cls==="inferno"||u.cls==="eclipseL")&&Math.random()<(ab.markChance||0.35)){
        e.markT=Math.max(e.markT,(ab.markDur||4)*durMult());
        if(u.cls==="inferno")applySchoolMark(e,"S",dmg,u);
      }
      else if((u.cls==="sombra"||u.cls==="ninjaR")&&didCrit)e.markT=Math.max(e.markT,(ab.markDur||4)*durMult());
      if(ab.dualMark){applySchoolMark(e,"L",dmg,u);applySchoolMark(e,"S",dmg,u)}
    }
    if(u.auraSlow>0&&Math.random()<u.auraSlow){const react=tryReact(e,"slow",dmg,"G",u);if(!react){e.slowT=Math.max(e.slowT,1.5*durMult());e.slowF=Math.max(e.slowF,0.3)}}
  }
  // FERA 4: golpes aplicam sangramento
  if(u&&hasTag(u,"FERA")&&linTier("FERA")>=4){e.bleedT=Math.max(e.bleedT,3*durMult());e.bleedD=Math.max(e.bleedD,dmg*LINEAGE_META.FERA.b4)}
  if(s.sup){
    puff(e.x,e.y,10,"#fff2b0",2.1,0.42,0.06);
    G.arcs.push({ring:1,x:e.x,y:e.y,r:0.95,t:0.22,h:46});
  }
  status(e,m,dmg,sch,u);hurt(e,dmg,u);
  if(s.role==="M")for(const o of G.enemies)if(o!==e&&!o.dead&&Math.abs(o.col-e.col)===1&&Math.abs(o.y-e.y)<0.8){if(sch)applySchoolMark(o,sch,dmg*0.4,u);status(o,m,dmg*0.4,sch,u);hurt(o,dmg*0.4,u)}
  if(m.splash){const R=0.7+0.2*m.splash;G.arcs.push({ring:1,x:e.x,y:e.y,r:R,t:0.25,h:s.h});for(const o of G.enemies)if(o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=R){if(sch)applySchoolMark(o,sch,dmg*0.5,u);status(o,m,dmg*0.5,sch,u);hurt(o,dmg*0.5,u)}}
  const extraChain=(u&&hasTag(u,"ARCANO")&&linTier("ARCANO")>=4)?1:0;
  const chLeft=(m.chain?(m.chain+1):0)+extraChain;
  if(chLeft>0){let from=e,left=chLeft;const hit=new Set([e]);while(left-->0){let best=null,bd=1.9;for(const o of G.enemies){if(o.dead||hit.has(o))continue;const d=Math.hypot(o.x-from.x,o.y-from.y);if(d<bd){bd=d;best=o}}if(!best)break;hit.add(best);G.arcs.push({x1:from.x,y1:from.y,x2:best.x,y2:best.y,t:0.18});if(sch)applySchoolMark(best,sch,dmg*0.6,u);status(best,m,dmg*0.6,sch,u);hurt(best,dmg*0.6,u);from=best}}
  // ECO em ataques (T1 e T4)
  if(!s.isEcho&&u&&!u.minion){
    const ab=ABIL[u.cls];
    if(ab&&ab.echoEvery&&((u.atkN||0)%ab.echoEvery===0)){
      const ed=dmg*(ab.echoPct||0.5),dm=durMult();
      if(u.cls==="xama"){
        const alt=G.enemies.find(o=>!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<=2.4)||(!e.dead?e:null);
        if(alt){G.arcs.push({x1:e.x,y1:e.y,x2:alt.x,y2:alt.y,t:0.2});status(alt,m,ed,"R",u);hurt(alt,ed,u)}
      }else if(u.cls==="monge"&&!e.dead){
        G.arcs.push({slash:1,x:e.x,y:e.y,t:0.18,h:50});
        if(Math.random()<(ab.stunChance||0.25)){e.stunT=Math.max(e.stunT,(ab.stunDur||0.6)*(e.boss?0.4:1)*dm);tryReact(e,"stun",ed,"R",u)}
        hurt(e,ed,u);
      }else if(u.cls==="dragao"||u.cls==="supernova"||u.cls==="eclipseL"||u.cls==="infernoD"){
        const rad=ab.rad||1.2;G.arcs.push({ring:1,x:e.x,y:e.y,r:rad,t:0.24,h:u.cls==="eclipseL"?285:22});
        for(const o of[...G.enemies])if(!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=rad){
          if(u.cls!=="eclipseL")status(o,{burn:u.cls==="infernoD"?3:2},ed,sch,u);
          hurt(o,ed,u);
        }
      }else if(u.cls==="trovao"||u.cls==="trovaoD"||u.cls==="leviata"||u.cls==="arcanjoR"||u.cls==="hidra"||u.cls==="avatar"||u.cls==="invernoD"){
        const tgs=[...G.enemies].filter(o=>!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=(u.cls==="trovaoD"||u.cls==="invernoD"?3.6:2.6)).slice(0,ab.targets||3);
        for(const o of tgs){
          G.arcs.push({x1:e.x,y1:e.y,x2:o.x,y2:o.y,t:0.2});
          if(u.cls==="leviata"){o.slowT=Math.max(o.slowT,(ab.slowDur||2.5)*dm);o.slowF=Math.max(o.slowF,ab.slowF||0.45);o.stunT=Math.max(o.stunT,(ab.stunDur||0.7)*(o.boss?0.4:1)*dm);tryReact(o,"stun",ed,"R",u)}
          else if(u.cls==="trovao"||u.cls==="trovaoD"){o.stunT=Math.max(o.stunT,(u.cls==="trovaoD"?0.6:(ab.stunDur||0.7))*(o.boss?0.4:1)*dm);tryReact(o,"stun",ed,"R",u)}
          else if(u.cls==="invernoD"){o.slowT=Math.max(o.slowT,(ab.slowDur||3.5)*dm);o.slowF=Math.max(o.slowF,ab.slowF||0.55);tryReact(o,"slow",ed,"G",u)}
          else if(u.cls==="hidra"){status(o,{poison:ab.poisStacks||2},ed,"N",u)}
          else if(u.cls==="arcanjoR"){applySchoolMark(o,"L",ed,u)}
          else if(u.cls==="avatar"){status(o,{burn:2,slow:2},ed,"R",u)}
          hurt(o,ed,u);
        }
      }
    }
  }
}
function reachCells(unit,col,row){
  const c0=col==null?unit.col:col,r0=row==null?unit.r:row,y0=uy(r0);
  const c=C[unit.cls];
  const role=unit.minion?(unit.mKind==="torreta"?"A":"V"):(c?c.role:"V");
  const range=unit.minion?unit.mRange:safeEntry(ROLE,c&&c.role,"ROLE",ROLE.V).rng;
  const bands=[];
  if(role==="V"){
    const t4=!unit.minion&&!!(c&&c.tier>=4);
    const rng=t4?2.5:range;
    bands.push({col:c0,yMin:y0-rng,yMax:y0,strictMin:false,strictMax:true,hitsFly:t4,prio:0});
    if(t4){
      if(c0>0)bands.push({col:c0-1,yMin:y0-2.2,yMax:y0,strictMin:false,strictMax:true,hitsFly:true,prio:1});
      if(c0<LANES-1)bands.push({col:c0+1,yMin:y0-2.2,yMax:y0,strictMin:false,strictMax:true,hitsFly:true,prio:1});
    }
    return bands;
  }
  const rawMin=y0-range,strictMin=rawMin<=-0.35,yMin=strictMin?-0.35:rawMin,yMax=y0+range;
  bands.push({col:c0,yMin,yMax,strictMin,strictMax:false,hitsFly:true,prio:0});
  if(c0>0)bands.push({col:c0-1,yMin,yMax,strictMin,strictMax:false,hitsFly:true,prio:1});
  if(c0<LANES-1)bands.push({col:c0+1,yMin,yMax,strictMin,strictMax:false,hitsFly:true,prio:1});
  return bands;
}
function enemyInReach(band,e){
  if(e.dead||e.col!==band.col)return false;
  if(e.fly&&!band.hitsFly)return false;
  if(band.strictMin?!(e.y>band.yMin):!(e.y>=band.yMin))return false;
  if(band.strictMax?!(e.y<band.yMax):!(e.y<=band.yMax))return false;
  return true;
}
function findTarget(u){
  const bands=reachCells(u,u.col,u.r);
  let best=null;
  for(const b of bands){
    if(b.prio!==0)continue;
    for(const e of G.enemies)if(enemyInReach(b,e)&&(!best||e.y>best.y))best=e;
  }
  if(best)return best;
  for(const b of bands){
    if(b.prio!==1)continue;
    for(const e of G.enemies)if(enemyInReach(b,e)&&(!best||e.y>best.y))best=e;
  }
  return best;
}
function step(dt){
  if(G.over||G.paused)return;
  if(G.banner){G.banner.t-=dt;if(G.banner.t<=0)G.banner=null}
  if(selAutoHide>0){selAutoHide-=dt;if(selAutoHide<=0){selAutoHide=0;sel=null;const t=$("tipc");if(t)t.classList.remove("on")}}
  for(const u of G.units)if(u.shakeT>0)u.shakeT=Math.max(0,u.shakeT-dt);
  for(const k of["cdG","cdR","cdH","gritoT","rajadaT"])if(G[k]>0)G[k]=Math.max(0,G[k]-dt);
  if(G.started)G.speedT+=dt;
  if(G.ph&&G.ph.mode==="tutorial"&&G.lives<10)G.lives=10;
  if(G.inWave){
    G.mana=Math.min(100,G.mana+dt*1.5);G.waveT+=dt;G.battleT+=dt;
    if(G.units.length>G.maxUnits)G.maxUnits=G.units.length;
    while(G.queue.length&&G.queue[0].t<=G.waveT){const q=G.queue.shift();spawn(q.k,q.col)}
    if(!G.queue.length&&!G.enemies.length){
      G.inWave=false;
      if(!(G.ph&&G.ph.mode==="tutorial")){G.xp+=5+2*Math.min(G.idx,5);track("waves")}
      for(const u of G.units)if(u.minion)vanishMinion(u);
      G.units=G.units.filter(u=>!u.minion);
      if(sel&&sel.minion)sel=null;
      for(const u of G.units){u.down=false;u.hp=u.mhp}recalc();
      if(G.ph&&G.ph.mode==="tutorial"){
        if(window.TUT&&window.TUT.isActive())window.TUT.onAction("waveClear");
        G.wave++;G.next=genWave(G.wave);G.nextT=prepDurationFor(G.wave);ui();return;
      }
      if(!G.ph.endless&&G.wave>=G.ph.waves){finish(true);return}
      const b=20+4*G.wave;G.gold+=b;sfx("clear");toast("Onda "+G.wave+" vencida","+"+b+" de ouro · preparação aberta");G.wave++;G.next=genWave(G.wave);G.nextT=prepDurationFor(G.wave);ui();
    }
  }else if(!(G.ph&&G.ph.mode==="tutorial")&&!G.noSummon){
    G.nextT-=dt;
    if(G.nextT<=0)startWave(false);
  }
  // Recarrega orçamento de cura por herói (teto 8% PV/s)
  for(const u of G.units)if(!u.down){const mb=u.mhp*HEAL_CAP_PER_SEC;u.healBudget=Math.min(mb,(u.healBudget==null?mb:u.healBudget)+mb*dt)}
  // CELESTIAL 2/3/4: cura aliados 2/3/5% HP/s (respeitando teto de 8% PV/s)
  const celV=linVal("CELESTIAL");
  if(celV>0){G.celT-=dt;if(G.celT<=0){G.celT=1;for(const u of G.units)if(!u.down&&!u.minion&&u.hp<u.mhp){if(healHero(u,u.mhp*celV)>0)mote(u.x,u.y-0.1,0,-0.5,0.45,"#ffe27a",0.035)}}}
  // Armadilhas (ARM)
  for(const tr of G.traps){
    if(tr.pop>0)tr.pop=Math.max(0,tr.pop-dt*3);
    const hitE=G.enemies.find(e=>!e.dead&&!e.fly&&e.col===tr.col&&Math.abs(e.y-tr.y)<0.48);
    if(!hitE)continue;
    tr.used=true;
    const ab=tr.ab,d=tr.dmg,dm=durMult(),u=tr.owner;
    if(tr.kind==="espinhos"){
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.25,h:tr.sch==="F"?20:280});
      if(tr.sch==="F"){
        status(hitE,{burn:2,poison:ab.poisStacks||0},d,"F",u);hurt(hitE,d,u);
        for(const o of[...G.enemies])if(o!==hitE&&!o.dead&&Math.hypot(o.x-tr.col,o.y-tr.y)<=tr.rad){status(o,{burn:1,poison:ab.poisStacks?1:0},d*(ab.echoPct||0.5),"F",u);hurt(o,d*(ab.echoPct||0.5),u)}
      }else{
        applySchoolMark(hitE,"S",d,u);hitE.bonus=Math.max(hitE.bonus,ab.gold||2);hurt(hitE,d,u);
      }
    }else if(tr.kind==="mina_gelo"){
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.3,h:195});
      for(const o of[...G.enemies])if(!o.dead&&Math.hypot(o.x-tr.col,o.y-tr.y)<=tr.rad){
        const react=tryReact(o,"slow",d,"G",u);
        if(!react){o.slowT=Math.max(o.slowT,(ab.slowDur||3)*dm);o.slowF=Math.max(o.slowF,ab.slowF||0.45)}
        hurt(o,d,u);
      }
    }else if(tr.kind==="poca"){
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.3,h:110});
      for(const o of[...G.enemies])if(!o.dead&&Math.hypot(o.x-tr.col,o.y-tr.y)<=tr.rad){status(o,{poison:ab.poisStacks||2},d,tr.sch,u);if(tr.sch==="S")applySchoolMark(o,"S",d,u);hurt(o,d,u)}
    }else if(tr.kind==="runa"){
      G.arcs.push({ring:1,x:tr.col,y:tr.y,r:tr.rad,t:0.28,h:52});
      hitE.stunT=Math.max(hitE.stunT,(ab.stunDur||1.0)*(hitE.boss?0.4:1)*dm);
      tryReact(hitE,"stun",d,"R",u);hurt(hitE,d,u);
      if(Math.random()<(ab.echoChance||0.35)){
        const alt=G.enemies.find(o=>!o.dead&&o!==hitE&&Math.hypot(o.x-hitE.x,o.y-hitE.y)<=1.8);
        if(alt){G.arcs.push({x1:hitE.x,y1:hitE.y,x2:alt.x,y2:alt.y,t:0.2});hurt(alt,d*(ab.echoPct||0.5),u)}
      }
    }
    fxImpact(tr.sch||"F",tr.col,tr.y,1.3);puff(tr.col,tr.y,10,tr.kind==="mina_gelo"?"#9eeeff":tr.kind==="poca"?"#86d957":tr.kind==="runa"?"#ffe55c":"#ff9a5c",1.6,0.45,0.055);
  }
  G.traps=G.traps.filter(t=>!t.used);
  // quem bloqueia cada coluna
  const front=[];for(let c=0;c<LANES;c++){let b=null;for(const u of G.units)if(!u.down&&u.col===c&&(!b||u.r<b.r))b=u;front[c]=b}
  const byCol=[[],[],[],[],[]];for(const e of G.enemies)if(!e.dead){if(e.fly)e.lim=WALLY-0.35;else byCol[e.col].push(e)}
  for(const L of byCol){L.sort((a,b)=>b.y-a.y);let prev=null;for(const e of L){const f=front[e.col];e.lim=f?EROWS+f.r-0.28:WALLY-0.35;if(prev)e.lim=Math.min(e.lim,prev.y-(prev.boss?0.9:(e.k==="m"||prev.k==="m")?0.32:0.5));prev=e}}
  for(const e of G.enemies){
    if(e.burnT>0){e.burnT-=dt;hurt(e,e.burnD*dt);e.burnK-=dt;if(e.burnK<=0){e.burnK=0.5;if(e.burnG>0)for(const o of G.enemies)if(o!==e&&!o.dead&&o.burnT<=0&&Math.hypot(o.x-e.x,o.y-e.y)<0.95){o.burnT=2.5*durMult();o.burnD=e.burnD*0.7;o.burnG=e.burnG-1;o.burnK=0.5}}if(e.burnT<=0)e.burnD=0}
    if(e.poisT>0){e.poisT-=dt;hurt(e,e.poisD*e.poisS*dt);if(e.poisT<=0){e.poisS=0;e.poisD=0}}
    if(e.bleedT>0){e.bleedT-=dt;hurt(e,e.bleedD*dt);if(e.bleedT<=0)e.bleedD=0}
    if(e.weakT>0){e.weakT-=dt;if(e.weakT<=0)e.weakA=0}
    if(e.markT>0)e.markT-=dt;
    if(e.lumenT>0)e.lumenT-=dt;
    if(e.umbraT>0)e.umbraT-=dt;
    if(e.eclipseT>0)e.eclipseT-=dt;
    if(e.reactCd>0)e.reactCd-=dt;
    if(e.dead)continue;
    if(e.hitT>0)e.hitT-=dt;if(e.stunCd>0)e.stunCd-=dt;if(e.fight>0)e.fight-=dt;
    if(e.healK){e.healK-=dt;if(e.healK<=0){e.healK=1;let any=false;for(const o of G.enemies)if(o!==e&&!o.dead&&o.hp<o.max&&Math.hypot(o.x-e.x,o.y-e.y)<1.5){o.hp=Math.min(o.max,o.hp+o.max*0.05);any=true;mote(o.x,o.y-0.2,0,-0.7,0.5,"#7bffb0",0.05)}if(any){G.arcs.push({ring:1,x:e.x,y:e.y,r:1.5,t:0.25,h:140});sfx("heal")}}}
    if(e.roar){e.roar-=dt;if(e.roar<=0){e.roar=7;let hit=0;for(const u of G.units)if(!u.down&&Math.abs(u.col-e.col)<=1&&u.r===0){u.stun=1.5;hit++}G.arcs.push({ring:1,x:e.x,y:e.y,r:1.8,t:0.25,h:0});G.shake=0.2;sfx("roar");if(hit)G.floats.push({x:e.x,y:e.y-0.6,t:1,txt:"rugido!",col:"#ff7a5c"})}}
    if(e.burnT>0&&Math.random()<dt*14)mote(e.x+(Math.random()-.5)*0.3,e.y,0,-1.1,0.4,Math.random()<0.5?"#ff8a3c":"#ffd24a",0.06);
    if(e.poisT>0&&Math.random()<dt*6)mote(e.x+(Math.random()-.5)*0.35,e.y,0,-0.5,0.6,"#86d957",0.045);
    if(e.slowT>0&&Math.random()<dt*5)mote(e.x+(Math.random()-.5)*0.4,e.y-0.3,0,0.45,0.6,"#e6f7ff",0.035);
    if(e.stunT>0){e.stunT-=dt;continue}
    const ekA=e.k==="boss"?bossFor(G.wave)[0]:EART[e.k];
    const anPack=ENEMY_ANIM[ekA];
    const atkAn=anPack&&anPack.atk&&anPack.atk.ready?anPack.atk:null;
    let v=e.spd;if(e.slowT>0){v*=1-e.slowF;e.slowT-=dt;if(e.slowT<=0)e.slowF=0}
    if(e.y<e.lim-0.001){
      e.y=Math.min(e.lim,e.y+v*dt);e.walk+=v*dt*9;
      e.animSt="walk";
      e.animT=(e.animT||0)+(v/Math.max(0.05,e.spd))*dt;
      e.atkImpDone=false;
    }else{
      const f=front[e.col];
      e.acd-=dt;
      const canHitHero=!e.fly&&f&&e.y>=EROWS+f.r-0.3;
      const canHitWall=!canHitHero&&e.y>=WALLY-0.36;
      if(canHitWall&&!G.angel&&G.units.some(u=>u.cls==="arcanjo"&&!u.down)){G.angel=1;G.banner={txt:"Arcanjo!",t:1,col:"#ffe9a3"};puff(e.x,e.y,20,"#ffe9a3",2.4,0.6,0.07);hurt(e,e.hp+1);continue}
      if(atkAn){
        const atkDur=atkAn.meta.frames.length/Math.max(1,atkAn.meta.fps);
        if(e.animSt==="atk"){
          e.animT=(e.animT||0)+dt;
          const curF=Math.floor(e.animT*atkAn.meta.fps);
          if(!e.atkImpDone&&curF>=(atkAn.meta.impactFrame||2)){
            e.atkImpDone=true;
            if(canHitHero){e.fight=0.25;hitHero(f,e.dps)}
            else if(canHitWall){e.fight=0.25;G.lives=Math.max(0,G.lives-e.wall*0.5);G.flash=0.3;G.shake=Math.max(G.shake,0.15);G.wallT=0.3;sfx("leak");if(G.lives<=0){finish(false);return}}
          }
          if(e.animT>=atkDur){e.animSt="walk";e.animT=0;e.atkImpDone=false}
        }else if((canHitHero||canHitWall)&&e.acd<=0){
          e.acd=1;e.animSt="atk";e.animT=0;e.atkImpDone=false;
        }
      }else{
        if(canHitHero){if(e.acd<=0){e.acd=1;e.fight=0.25;hitHero(f,e.dps)}}
        else if(canHitWall){if(e.acd<=0){e.acd=1;e.fight=0.25;G.lives=Math.max(0,G.lives-e.wall*0.5);G.flash=0.3;G.shake=Math.max(G.shake,0.15);G.wallT=0.3;sfx("leak");if(G.lives<=0){finish(false);return}}}
      }
    }
  }
  G.enemies=G.enemies.filter(e=>!e.dead);
  for(const u of G.units){
    if(u.pop>0)u.pop=Math.max(0,u.pop-dt*3);
    if(u.atk>0)u.atk-=dt;if(u.hpT>0)u.hpT-=dt;
    if(u.down)continue;
    const c=C[u.cls],um=u.minion?(u.mKind==="torreta"?{chain:1}:{}):unitFxm(u),ab=u.minion?null:ABIL[u.cls];
    if(ab&&ab.globalHeal){
      u.hk-=dt;
      if(u.hk<=0){
        u.hk=1;
        for(const o of G.units)if(!o.down&&!o.minion&&o.hp<o.mhp){if(healHero(o,o.mhp*ab.globalHeal)>0)mote(o.x,o.y-0.1,0,-0.6,0.5,u.cls==="solD"?"#ffe27a":"#7bffb0",0.04)}
      }
    }else if(ab&&ab.auraHeal){
      u.hk-=dt;
      if(u.hk<=0){
        u.hk=1;
        for(const o of G.units)if(!o.down&&Math.abs(o.col-u.col)+Math.abs(o.r-u.r)===1&&o.hp<o.mhp){if(healHero(o,o.mhp*ab.auraHeal)>0)mote(o.x,o.y-0.1,0,-0.6,0.5,"#7bffb0",0.04)}
      }
      if(ab.echoCd){
        u.echoT-=dt;
        if(u.echoT<=0){
          u.echoT=ab.echoCd;
          for(const o of G.units)if(!o.down&&o.r===u.r&&o.hp<o.mhp){if(healHero(o,o.mhp*ab.auraHeal*(ab.echoPct||0.5))>0)mote(o.x,o.y-0.15,0,-0.7,0.5,"#ffe27a",0.045)}
        }
      }
    }else if(!u.minion&&!ab&&c.role==="SUPP"){
      u.hk-=dt;if(u.hk<=0){u.hk=1;for(const o of G.units)if(!o.down&&Math.abs(o.col-u.col)<=1&&Math.abs(o.r-u.r)<=1&&o.hp<o.mhp){if(healHero(o,o.mhp*0.06*(1+(um.buff||0)*0.15))>0)mote(o.x,o.y-0.1,0,-0.6,0.5,"#7bffb0",0.04)}}
    }
    if(ab&&ab.trap&&G.inWave){u.trapT-=dt;if(u.trapT<=0){u.trapT=ab.trapCd||7;plantTrap(u)}}
    if(u.buff>0&&Math.random()<dt*1.2)mote(u.x+(Math.random()-.5)*0.6,u.y+0.2,0,-0.6,0.7,"#ffe9a3",0.035);
    if(!u.minion&&c.tier>=2&&(u.rar==="S"||c.tier===5)){
      const rateP=u.atk>0?32:12;
      if(Math.random()<dt*rateP){
        let scnt=0;for(const p of G.parts)if(p.supU===u)scnt++;
        if(scnt<40&&G.parts.length<520){
          const isStar=Math.random()<0.52;
          G.parts.push({x:u.x+(Math.random()-.5)*0.68,y:u.y+0.18-(Math.random()*0.25),vx:(Math.random()-.5)*0.32,vy:-(0.85+Math.random()*0.7),t:0.75+Math.random()*0.35,l:1.05,col:isStar?"#fffbe0":(c.tier===5?SCH[c.s].c:(Math.random()<0.5?"#ffe27a":"#ffb83d")),r:isStar?0.065:0.044,star:isStar?1:0,supU:u});
        }
      }
    }
    if(!u.minion&&c.id==="gaiaD"&&G.inWave&&G.enemies.length){
      u.lp=(u.lp==null?6:u.lp)-dt;
      if(u.lp<=0){u.lp=(ab&&ab.pulseCd)||6;const lead=[...G.enemies].filter(e=>!e.dead).sort((a,b)=>b.y-a.y)[0];if(lead){const d=st(u).dmg*0.6;G.arcs.push({ring:1,x:lead.x,y:lead.y,r:1.4,t:0.32,h:112});for(const e of[...G.enemies])if(!e.dead&&Math.hypot(e.x-lead.x,e.y-lead.y)<=1.4)status(e,{poison:2},d,"N",u)}}
    }
    if(!u.minion&&c.tier>=2&&u.rar==="L"&&Math.random()<dt*3.5)mote(u.x+(Math.random()-.5)*0.55,u.y+0.15,(Math.random()-.5)*0.2,-0.85,0.65,Math.random()<0.5?"#ffb83d":"#fff2b0",0.042);
    if(!u.minion&&c.tier>=2&&u.rar==="E"&&Math.random()<dt*2.4)mote(u.x+(Math.random()-.5)*0.5,u.y+0.15,(Math.random()-.5)*0.18,-0.7,0.58,Math.random()<0.5?"#c07bff":"#efd4ff",0.036);
    if(!u.minion&&(c.id==="corvos"||c.id==="banshee")&&G.enemies.length){u.mk=(u.mk||0)-dt;if(u.mk<=0){u.mk=(ab&&ab.markCd)||3.5;let big=null;for(const e of G.enemies)if(!e.dead&&e.y>-0.3&&(!big||e.hp>big.hp))big=e;if(big){big.weakT=3*durMult();big.weakA=Math.max(big.weakA,0.3);big.markT=Math.max(big.markT,((ab&&ab.markDur)||4)*durMult());applySchoolMark(big,"S",st(u).dmg,u);G.floats.push({x:big.x,y:big.y-0.5,t:0.8,txt:"MARCADO!",col:"#ff9ee0"})}}}
    if(!u.minion&&c.id==="lanterna"){if(!G.inWave)u.lp=6;else{u.lp=(u.lp==null?6:u.lp)-dt;if(u.lp<=0){u.lp=(ab&&ab.pulseCd)||6;const d=st(u).dmg;G.arcs.push({ring:1,x:u.x,y:u.y,r:2,t:0.45,h:280});puff(u.x,u.y,8,"#c06bd9",1.4,0.45,0.05);sfx("dark");for(const e of G.enemies)if(!e.dead&&Math.hypot(e.x-u.x,e.y-u.y)<=2){e.markT=Math.max(e.markT,((ab&&ab.markDur)||4)*durMult());applySchoolMark(e,"S",d,u);status(e,{weaken:um.weaken||2,burn:1},d,"S",u);G.floats.push({x:e.x,y:e.y-0.5,t:0.8,txt:"MARCA!",col:"#ff9ee0"})}}}}
    if(u.stun>0){u.stun-=dt;continue}
    u.cd-=dt;if(u.cd>0)continue;
    const s=st(u),uRole=u.minion?(u.mKind==="torreta"?"A":"V"):c.role,tg=findTarget(u);
    if(tg){u.cd=1/s.rate;u.atk=0.3;u.atkN=(u.atkN||0)+1;u.face=tg.col>u.col?1:tg.col<u.col?-1:u.face;const ss=u.minion?(u.mKind==="torreta"?{form:"magic",el:"bolt"}:{form:"slash",el:u.mKind==="esqueleto"?"dark":"plain"}):(c.shot||(c.shot=shotStyle(c)));
      sfx(ss.form==="arrow"?"arrow":ss.form==="slash"?"slash":ss.el);
      const isSup=!u.minion&&u.rar==="S";
      const shot={x:u.x,y:u.y-0.35,t:tg,u,sch:c.s,dmg:s.dmg,m:um,h:c.h2,form:uRole==="V"?"slash":ss.form==="slash"?"magic":ss.form,el:ss.el,big:(u.minion?1:c.tier)+(isSup?0.35:0),role:uRole,col:isSup?"#ffe27a":(ELC[ss.el]||`hsl(${c.h2} 85% 68%)`),v:ss.form==="arrow"?16:11,sup:isSup};
      if(uRole==="V"){fxMelee(u,tg);impact(shot)}else{G.shots.push(shot);if(!u.minion&&c.id==="gnoma"&&(u.n=(u.n||0)+1)%4===0)G.shots.push({...shot,x:shot.x+0.15})}}
    else u.cd=0.05;
  }
  for(const s of G.shots){const dx=s.t.x-s.x,dy=s.t.y-s.y,d=Math.hypot(dx,dy),mv=s.v*dt;if(s.t.dead){s.done=true}else if(d<=mv){impact(s);s.done=true}else{s.x+=dx/d*mv;s.y+=dy/d*mv;if(s.sup&&Math.random()<0.85)mote(s.x,s.y,(Math.random()-.5)*0.35,(Math.random()-.5)*0.35,0.34,Math.random()<0.45?"#fff7cc":"#ffb83d",0.052);else if(s.el!=="plain"&&Math.random()<0.6)mote(s.x,s.y,(Math.random()-.5)*0.5,(Math.random()-.5)*0.5,0.3,s.col,0.045)}}
  G.shots=G.shots.filter(s=>!s.done);
  G.enemies=G.enemies.filter(e=>!e.dead);
  for(const f of G.floats){f.t-=dt;f.y-=dt*0.7}G.floats=G.floats.filter(f=>f.t>0);
  for(const a of G.arcs)a.t-=dt;G.arcs=G.arcs.filter(a=>a.t>0);
  for(const p of G.parts){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}G.parts=G.parts.filter(p=>p.t>0);
  for(const d of G.decals)d.t-=dt;G.decals=G.decals.filter(d=>d.t>0);
  if(G.mFade){for(const f of G.mFade)f.t-=dt;G.mFade=G.mFade.filter(f=>f.t>0)}fxStep(dt);
  if(G.flash>0)G.flash-=dt;if(G.supDim>0)G.supDim=Math.max(0,G.supDim-dt);if(G.godFx){G.godFx.t-=dt;if(G.godFx.t<=0)G.godFx=null}if(G.shake>0)G.shake-=dt;if(G.wallT>0)G.wallT-=dt;
}
function finishChallenge(won){
  const ph=G.ph,m=ph.mode,chSt=ensureChalState(),castle=Math.ceil(G.lives),before=plvl();
  track("kills",G.kills||0);if(won){track("wins");track("chalWins");if(m==="daily")track("dailyWins");if(m==="weekly"&&ph.step===2)track("weeklyWins");if(m==="boss")track("bossHuntWins");if(m==="loan")track("loanWins");if(m==="onehp")track("oneHpWins");if(m==="speed")track("speedWins")}
  let coins=0,gems=0,chests=[],medal=0,sub="",nextSpec=null,goLabel="Jogar de novo";
  const gain=G.xp+(won?30:0);
  if(m==="daily"){
    if(won){
      medal=castle>=90?3:castle>=60?2:1;awardMedal(m,medal);
      if(chSt.dailyDay!==today()){chSt.dailyDay=today();coins=300;gems=10}
      else sub="Recompensa diária já resgatada hoje. ";
    }
  }else if(m==="weekly"){
    const stIdx=ph.step;
    if(won){
      if(stIdx<2){
        chSt.weeklyStep=stIdx+1;chSt.weeklyHp=Math.max(1,castle);
        awardMedal(m,stIdx===0?1:2);medal=stIdx===0?1:2;
        nextSpec={mode:"weekly",step:stIdx+1};goLabel="Etapa "+(stIdx+2)+"/3";
        sub="Muralha mantida em "+castle+"% para a próxima etapa! ";
      }else{
        medal=castle>=65?3:2;awardMedal(m,medal);
        chSt.weeklyStep=0;chSt.weeklyHp=100;
        if(chSt.weeklyDone!==weekId()){chSt.weeklyDone=weekId();chests.push("o");gems=40}
        else sub="Recompensa semanal já resgatada esta semana. ";
      }
    }else{
      chSt.weeklyStep=0;chSt.weeklyHp=100;
      nextSpec={mode:"weekly",step:0};goLabel="Reiniciar (1/3)";
      sub="A sequência semanal foi reiniciada na Etapa 1. ";
    }
  }else if(m==="puzzle"){
    if(won){
      const first=!chSt.puzzles[ph.pid];
      if(first){chSt.puzzles[ph.pid]=1;gems=5}
      else sub="Quebra-cabeça já concluído antes. ";
      const tot=Object.keys(chSt.puzzles).length;
      medal=tot>=20?3:tot>=12?2:tot>=5?1:0;if(medal)awardMedal(m,medal);
      if(ph.pid<PUZZLES.length){nextSpec={mode:"puzzle",pid:ph.pid+1};goLabel="Quebra-cabeça #"+(ph.pid+1)}
    }
  }else if(m==="boss"){
    if(won){
      const t=Number(G.speedT.toFixed(1));
      const prev=chSt.bossBest[ph.bossTh];
      const isRec=!prev||t<prev;if(isRec)chSt.bossBest[ph.bossTh]=t;
      medal=t<=38?3:t<=65?2:1;awardMedal(m,medal);
      if(!chSt.bossWkGot[ph.bossTh]){chSt.bossWkGot[ph.bossTh]=1;gems=20}
      else sub="Recompensa semanal deste chefe já resgatada. ";
      sub+="Tempo: "+fmtTime(t)+(isRec?" (Novo recorde!)":" · Melhor: "+fmtTime(chSt.bossBest[ph.bossTh]))+". ";
    }
  }else if(m==="loan"){
    if(won){
      medal=castle>=90?3:castle>=60?2:1;awardMedal(m,medal);
      coins=150;
    }
    nextSpec={mode:"loan",seed:Math.floor(Math.random()*1e6)};goLabel="Novo deck emprestado";
  }else if(m==="onehp"){
    if(won){
      const t=G.battleT;medal=t<=105?3:t<=150?2:1;awardMedal(m,medal);
      if(chSt.oneHpDay!==today()){chSt.oneHpDay=today();gems=15}
      else sub="Recompensa diária já resgatada hoje. ";
      sub+="Muralha intacta (1/1)! ";
    }
  }else if(m==="esc"){
    escSeasonTick();
    const e=escState(),lg0=escLgOf(e.pts),pts0=e.pts;
    if(won){
      const bonus=Math.round(ESC_WALL_BONUS*Math.max(0,Math.min(1,G.lives/G.maxLives)));
      e.pts+=ESC_WIN+bonus;e.w++;coins=ESC_COINS;
      altarSpeedup(WIN_SPEEDUP_MIN);chests.push(bagNext());
    }else{
      let np=e.pts-ESC_LOSS;
      if(lg0<=ESC_FLOOR_MAX)np=Math.max(np,ESC_LEAGUES[lg0-1].e);
      e.pts=Math.max(0,np);e.l++;
    }
    const lg1=escLgOf(e.pts);
    e.maxLg=Math.max(e.maxLg,lg1);e.seasonMax=Math.max(e.seasonMax,lg1);
    for(let l=2;l<=lg1;l++)if(!e.first[l]){e.first[l]=1;gems+=ESC_FIRST_GEMS[l-1]||0}
    const d=e.pts-pts0;
    sub=(d>=0?"+":"−")+Math.abs(d)+" Brasões ("+e.pts+")"+(lg1>lg0?" · subiu para "+ESC_LEAGUES[lg1-1].n+"! ":(lg1<lg0?" · caiu para ":" · ")+ESC_LEAGUES[lg1-1].n+". ");
    if(!won&&d===0&&lg0<=ESC_FLOOR_MAX)sub+="(Piso da liga: você não cai abaixo da entrada.) ";
    nextSpec={mode:"esc"};goLabel="Próxima partida";
  }else if(m==="speed"){
    if(won){
      const t=Number(G.speedT.toFixed(1));
      medal=t<=120?3:t<=180?2:1;awardMedal(m,medal);
      chSt.speedTop.push({t,d:today()});chSt.speedTop.sort((a,b)=>a.t-b.t);chSt.speedTop=chSt.speedTop.slice(0,10);
      const pos=chSt.speedTop.findIndex(x=>x.t===t)+1;
      coins=120;
      sub="Tempo final: "+fmtTime(t)+(pos>0?" · #"+pos+" no ranking local! ":"");
    }
  }
  P.coins+=coins;P.gems+=gems;const chRes=chests.map(k=>({t:k,...grantChest(k)}));
  P.xp+=gain;persist(true);
  renderOverChest(chRes,m==="esc");
  const after=plvl(),unl=[];for(let l=before+1;l<=after;l++)unl.push(...unlocksAt(l));
  sfx(won?"win":"over");
  if(window.AUDIO)window.AUDIO.playJingle(won?"j_vitoria":"j_derrota","m_menu");
  $("oTitle").textContent=m==="esc"?(won?"Vitória na Escalada!":"Derrota na Escalada"):won?(m==="weekly"&&ph.step<2?"Etapa concluída!":"Desafio vencido!"):(m==="onehp"?"1 PV perdido":"Derrota no desafio");
  const os=$("oStars");os.textContent="";
  if(won&&medal>0){const sp=document.createElement("span");sp.textContent=MEDALS[medal].ico+" "+MEDALS[medal].n;sp.style.fontSize="24px";sp.style.letterSpacing="1px";os.appendChild(sp)}
  $("oText").textContent=sub+(won?(ph.maxLives===1?"":ph.n+" · muralha "+castle+"%. "):"Derrota na onda "+G.wave+" de "+ph.waves+". ")+"+"+gain+" XP.";
  $("oObjs").textContent="";
  const rParts=[];
  if(coins)rParts.push("+"+coins+" moedas");
  if(gems)rParts.push("+"+gems+" gemas");
  if(chests.length)rParts.push(chests.map(k=>CHESTS[k].n).join(", "));
  $("oRew").textContent=rParts.length?rParts.join(" · ")+".":(won?"Treino concluído (sem recompensa pendente).":"Tente novamente!");
  $("oUnl").textContent=after>before?"Nível "+after+" alcançado"+(unl.length?". Desbloqueado: "+unl.join(", ")+".":". Dano +"+Math.round(dmgBonus()*100)+"%."):"";
  $("oGo").textContent=goLabel;
  $("oGo").onclick=()=>{$("over").classList.remove("on");startPhase(nextSpec||G.spec)};
  $("tipc").classList.remove("on");$("over").classList.add("on");
}
function finish(won){
  G.over=true;
  if(G.ph.mode){finishChallenge(won);return}
  const before=plvl(),ph=G.ph,endless=!!ph.endless,castle=Math.ceil(G.lives);
  const key=ph.key,prev=endless?0:(P.stars[key]||0),first=!endless&&!prev;
  const wasRealmDone=(!endless&&!ph.hard&&ph.s===10)?realmDone(ph.r):true;
  const obj1=won,obj2=won&&castle>70,obj3=won&&checkStar3(ph.star3,G);
  const eMult=ph.type==="elite"?2:1,hMult=ph.hard?2:1,cMult=ph.type==="treasure"?3:eMult;
  let stars=0,gain=Math.round(G.xp*eMult*hMult);
  track("kills",G.kills||0);
  let unlockedRealmEntry=null,unlockedFreeCards=[];
  if(won&&!endless){
    stars=(obj1?1:0)+(obj2?1:0)+(obj3?1:0);
    track("wins");if(stars===3)track("stars");
    if(castle>=100)track("perfectWins");
    if(ph.type==="elite")track("eliteWins");
    if(ph.type==="treasure")track("treasureWins");
    if(ph.type==="challenge")track("stageChalWins");
    if(ph.hard)track("hardWins");
    gain+=Math.round((40+20*ph.r+stars*10)*(first?1:0.5)*eMult*hMult);
    P.stars[key]=Math.max(P.stars[key]||0,stars);
    if(!ph.hard&&ph.s===10&&!wasRealmDone){
      const nxt=REALM_UNLOCK[ph.r+1];
      if(nxt){
        unlockedRealmEntry=nxt;
        for(const sc of (nxt.schools||[])){
          const cPool=BASES.filter(id=>C[id].s===sc&&C[id].rar==="C");
          const freeId=cPool.find(id=>!P.heroes[id])||cPool[0];
          if(freeId){
            const isNew=grantHeroCards(freeId,1);
            unlockedFreeCards.push({sch:sc,id:freeId,isNew});
          }
        }
      }
    }
  }
  if(endless&&G.wave-1>P.best)P.best=G.wave-1;
  const cleared=G.wave-(won?0:1);
  let coins=Math.round((10*cleared+(won?30*stars:0))*cMult*hMult),gemsGain=G.gems||0;const ch=[];
  if(won&&!endless){
    altarSpeedup(WIN_SPEEDUP_MIN);
    // 1º abate de chefe: Ouro (Reinos 1-5) ou Lendário (Reino 6), no lugar do baú da bolsa
    if(first&&ph.type==="boss")ch.push(ph.r>=5?"l":"o");
    else ch.push(bagNext());
    if(isLegChestUnlocked()){P.legCtr=(P.legCtr||0)+1;if(P.legCtr>=LEG_EVERY){P.legCtr=0;ch.push("l")}}
    if(stars===3&&prev<3){P.gems+=5;gemsGain+=5}
    if(ph.hard){P.gems+=1;gemsGain+=1}
  }
  if(endless){const wv=G.wave-1;if(wv>=14)ch.push("p");else if(wv>=10)ch.push("m")}
  P.coins+=coins;const chRes=ch.map(k=>({t:k,...grantChest(k)}));
  $("oRew").textContent="+"+coins+" moedas"+(gemsGain?" · +"+gemsGain+" gemas":"")+(ch.length?" · "+ch.map(k=>CHESTS[k].n).join(", "):"")+".";
  P.xp+=gain;persist(true);
  renderOverChest(chRes,won&&!endless);
  const after=plvl(),unl=[];for(let l=before+1;l<=after;l++)unl.push(...unlocksAt(l));
  sfx(won?"win":"over");
  if(window.AUDIO)window.AUDIO.playJingle(won?"j_vitoria":"j_derrota","m_menu");
  $("oTitle").textContent=won?"Fase concluída":endless?"A fenda venceu":"A muralha caiu";
  const os=$("oStars");os.textContent="";if(won&&!endless)for(let i=0;i<3;i++){const s=document.createElement(i<stars?"span":"s");s.textContent="★";os.appendChild(s)}
  $("oText").textContent=(won?ph.n+" com a muralha em "+castle+"%. ":endless?"Você resistiu até a onda "+G.wave+". Recorde: onda "+P.best+". Semente "+G.seed+". ":"Derrota na onda "+G.wave+" de "+ph.waves+". ")+"+"+gain+" XP.";
  const ob=$("oObjs");ob.textContent="";
  if(!endless){
    for(const[ok,txt]of[[obj1,"Vencer a fase"],[obj2,"Muralha acima de 70% ("+castle+"%)"],[obj3,ph.star3.t]]){
      const row=document.createElement("div");row.className="pObj"+(ok?" ok":"");
      const ic=document.createElement("span");ic.className="stI"+(ok?"":" off");ic.textContent=ok?"★":"☆";
      row.append(ic,txt);ob.appendChild(row);
    }
  }
  $("oUnl").textContent=after>before?"Nível "+after+" alcançado"+(unl.length?". Desbloqueado: "+unl.join(", ")+".":". Dano +"+Math.round(dmgBonus()*100)+"%."):"";
  let nextSpec=null;
  if(won&&!endless){
    if(ph.s<10)nextSpec={r:ph.r,s:ph.s+1,hard:ph.hard,endless:false};
    else if(!ph.hard&&ph.r<REALMS.length-1)nextSpec={r:ph.r+1,s:1,hard:false,endless:false};
    else if(ph.hard&&ph.r<REALMS.length-1&&realmDone(ph.r+1))nextSpec={r:ph.r+1,s:1,hard:true,endless:false};
  }
  $("oGo").textContent=nextSpec?"Próxima fase":"Jogar de novo";
  $("oGo").onclick=()=>{
    $("over").classList.remove("on");
    const target=nextSpec||G.spec;
    if(!target.endless){
      const nph=makeStage(target.r,target.s,target.hard);
      if(nph.chal&&nph.chal.k==="twoSch"&&deckSchools()>2){curRealm=target.r;curHard=!!target.hard;goHome();openPre(target.r,target.s,target.hard);return}
    }
    startPhase(target);
  };
  $("tipc").classList.remove("on");$("over").classList.add("on");
  if(unlockedRealmEntry)showRealmUnlock(unlockedRealmEntry,unlockedFreeCards);
}

/* ================= fusão ================= */
function fusionOf(a,b){
  if(a.minion||b.minion)return{err:"Lacaio fixo",errKind:"minion",why:"Lacaios não podem ser fundidos."};
  const A=C[a.cls],B=C[b.cls];
  if(A.tier!==B.tier)return{err:"Níveis diferentes",errKind:"tier",why:"Nível "+A.tier+" só funde com Nível "+A.tier+"."};
  if(A.tier>=5)return{err:"Forma Divina",errKind:"max",why:"Deuses já estão no nível máximo."};
  const key=[A.s,B.s].sort().join("");
  const ra=a.rar||"C",rb=b.rar||"C";
  const isTut=!!(G&&G.ph&&G.ph.mode==="tutorial");
  if(A.tier===4){
    if(!isTut&&!areGodsUnlocked())return{err:"Panteão bloqueado",errKind:"realm",why:"Deuses liberam no Reino 6."};
    if(G&&G.units.some(u=>!u.minion&&C[u.cls]&&C[u.cls].tier===5))return{err:"Panteão cheio",errKind:"pantheon",why:"No máximo 1 Deus em campo por vez."};
    if((ra!=="L"&&ra!=="S")||(rb!=="L"&&rb!=="S"))return{err:"Requer Lendário+",errKind:"rar",why:"Use dois Nível 4 Lendários ou Supremos."};
    if(!RES[5][key])return{err:"Escolas incompatíveis",errKind:"school",why:"Essas escolas não formam um Deus."};
    return{id:RES[5][key],ra,rb,sum:10,probs:[0,0,0,0,0],divine:true,same:ra===rb,pityReady:false};
  }
  const nt=A.tier+1;
  if(!RES[nt]||!RES[nt][key])return{err:"Escolas incompatíveis",errKind:"school",why:"Essas escolas não formam fusão."};
  if(plvl()<FUSE_LV[nt]&&!(G&&G.ph&&G.ph.allowFuse&&nt<=G.ph.allowFuse)){
    return{err:"Fusão bloqueada",errKind:"level",needTier:nt,needLv:FUSE_LV[nt],why:"Fusão de Nível "+nt+" libera no nível "+FUSE_LV[nt]+" da conta"};
  }
  const sum=(RAR_V[ra]||1)+(RAR_V[rb]||1);
  const probs=fusionProbs(ra,rb);
  return{id:RES[nt][key],ra,rb,sum,probs,same:ra===rb,pityReady:(P.pityL||0)>=FUSION_PITY_MAX};
}
function fuse(a,b){
  const r=fusionOf(a,b);
  if(r.err){sfx("no");toast(r.err,r.why);return}
  const sA=C[a.cls]?C[a.cls].s:"L",sB=C[b.cls]?C[b.cls].s:"L",ax0=a.x,ay0=a.y;const abA=ABIL[a.cls],abB=ABIL[b.cls];
  const catLv=((abA&&abA.catLv)||0)+((abB&&abB.catLv)||0);
  const catRar=((abA&&abA.catRar)||0)+((abB&&abB.catRar)||0);
  const catGold=((abA&&abA.catGold)||0)+((abB&&abB.catGold)||0);
  const hadPiro=a.cls==="piro"||b.cls==="piro",hadCrio=a.cls==="crio"||b.cls==="crio",hadTemp=a.cls==="tempestade"||b.cls==="tempestade";
  const prevDmg=Math.max(st(a).dmg,st(b).dmg);
  let rar;
  if(r.divine){
    rar="D";
  }else{
    rar=rollFusionRar(r.ra,r.rb,catRar);
    if((P.pityL||0)>=FUSION_PITY_MAX){
      if(RAR_V[rar]<RAR_V.L)rar="L";
      P.pityL=0;
    }else if(rar==="L"||rar==="S"){
      P.pityL=0;
    }else{
      P.pityL=(P.pityL||0)+1;
    }
  }
  // Remove lacaios/armadilhas órfãos dos pais consumidos
  for(const u of G.units)if(u.minion&&(u.owner===a||u.owner===b))vanishMinion(u);
  G.units=G.units.filter(u=>u!==a&&!(u.minion&&(u.owner===a||u.owner===b)));
  G.traps=G.traps.filter(t=>t.owner!==a&&t.owner!==b);
  const newAb=ABIL[r.id];
  b.cls=r.id;b.rar=rar;b.lvf=(((a.lvf||1)+(b.lvf||1))/2)*Math.pow(1.12,catLv);b.pw=RAR[b.rar].m*b.lvf;b.pop=1;b.cd=0.2;b.down=false;b.rebirth=0;b.revivedWave=0;b.atkN=0;b.trapT=newAb&&newAb.trapCd?newAb.trapCd:0;b.echoT=newAb&&newAb.echoCd?newAb.echoCd:0;b.mhp=heroMaxHp(b);b.hp=b.mhp;b.healBudget=b.mhp*HEAL_CAP_PER_SEC;const c=C[r.id],nm=unitName(c,rar);
  if(catGold>0){G.gold+=catGold;G.floats.push({x:b.x,y:b.y-0.3,t:1,txt:"+"+catGold+" ouro",col:"#ffd24a"})}
  if(catLv>0)G.floats.push({x:b.x,y:b.y-0.8,t:1.1,txt:"CATALISADOR +"+catLv+" NV!",col:"#d79bff"});
  else if(catRar>0)G.floats.push({x:b.x,y:b.y-0.8,t:1.1,txt:"CATALISADOR +"+catRar+"% RAR!",col:"#d79bff"});
  if(hadPiro&&G.enemies.length)for(const e of[...G.enemies])if(!e.dead&&e.col===b.col)status(e,{burn:2},prevDmg,"F",b);
  if(hadCrio&&G.enemies.length)for(const e of[...G.enemies])if(!e.dead&&e.col===b.col)status(e,{slow:2},prevDmg,"G",b);
  if(hadTemp&&G.enemies.length){const ed=prevDmg*1.5*0.5;for(const e of[...G.enemies]){G.arcs.push({x1:b.x,y1:b.y,x2:e.x,y2:e.y,t:0.22});hurt(e,ed,b)}sfx("bolt")}
  const isTut=!!(G&&G.ph&&G.ph.mode==="tutorial");
  if(!isTut){
    track("fuses");if(c.tier===2)track("t2");if(c.tier>=3)G.madeT3=true;if(c.tier===3)track("t3");if(c.tier===4)track("t4");
    if(rar==="R")track("rareFuse");else if(rar==="E")track("epicFuse");else if(rar==="L"||rar==="S")track("legFuse");
  }
  if(G.tip===1)G.tip=2;
  const newLin=!isTut&&!P.found[r.id],newVer=!isTut&&!(P.foundR[r.id]&&P.foundR[r.id][rar]);
  if(!isTut){
    P.found[r.id]=1;
    (P.foundR[r.id]||(P.foundR[r.id]={}))[rar]=1;
    if(!r.divine)updateBestRar(r.id,rar);
    persist();
  }
  if(r.divine){
    puff(b.x,b.y,34,"#fff6c4",3.1,0.95,0.085);
    puff(b.x,b.y,20,SCH[c.s].c,2.5,0.85,0.07);
    if(!fxDivineFusion(sA,ax0,ay0,sB,b.x,b.y))G.arcs.push({beam:1,x:b.x,y:b.y,t:1.1,max:1.1});
    G.arcs.push({glow:1,x:b.x,y:b.y,r:2.4,t:1.2,max:1.2,h:c.h});
    G.arcs.push({ring:1,x:b.x,y:b.y,r:2.6,t:0.65,h:46});
    G.shake=Math.max(G.shake,0.35);
    if(isTut||shouldPlayGodVid(newLin)){
      playGodVideo(c,{isFirst:isTut||newLin,isReplay:false,unit:b});
    }else if(newLin){
      sfx("divine");
      G.banner={txt:"NOVO DEUS DESPERTOU!",t:2.4,max:2.4,col:"#fff4b8"};
      showGodReveal(c);
    }else{
      sfx("divine");
      G.godFx={x:b.x,y:b.y,t:1.5,max:1.5,col:SCH[c.s].c,n:c.n};
      G.banner={txt:"✦ "+c.n.toUpperCase()+" ✦",t:1.5,max:1.5,col:"#fff4b8"};
      toast("DESPERTAR DIVINO!",c.n);
    }
  }else if(newVer){G.floats.push({x:b.x,y:b.y-0.55,t:1.45,txt:"NOVA VERSÃO!",col:rar==="S"?"#ffffff":rar==="L"?"#fff2b0":rar==="E"?"#efd4ff":"#ffe9a3"})}
  if(!r.divine){sel=b;selAutoHide=TIP_AUTOHIDE}
  if(isTut&&window.TUT&&window.TUT.isActive())window.TUT.onAction("fuse",{tier:c.tier,divine:!!r.divine,id:r.id});
  if(!r.divine&&rar==="S"){
    sfx("rarity_s");
    G.supDim=0.30;
    puff(b.x,b.y,26,"#fff6c4",2.8,0.85,0.08);
    puff(b.x,b.y,14,"#ffb83d",2.2,0.75,0.065);
    G.arcs.push({beam:1,x:b.x,y:b.y,t:0.75,max:0.75});
    G.arcs.push({glow:1,x:b.x,y:b.y,r:1.95,t:0.95,max:0.95,h:46});
    G.arcs.push({ring:1,x:b.x,y:b.y,r:2.0,t:0.48,h:45});
    G.shake=Math.max(G.shake,0.22);
    G.banner={txt:"FUSÃO SUPREMA!",t:2.1,max:2.1,col:"#fff4b8"};
    toast(newVer?"FUSÃO SUPREMA! · NOVA VERSÃO!":"FUSÃO SUPREMA!",nm);
  }else if(rar==="L"){
    sfx("rarity_l");
    puff(b.x,b.y,30,"#ffb83d",2.5,0.75,0.075);
    puff(b.x,b.y,16,"#fff2b0",1.9,0.65,0.055);
    G.arcs.push({glow:1,x:b.x,y:b.y,r:1.6,t:0.85,max:0.85,h:44});
    G.arcs.push({ring:1,x:b.x,y:b.y,r:1.45,t:0.38,h:42});
    G.shake=Math.max(G.shake,0.2);
    G.banner={txt:"Fusão Lendária!",t:1.8,max:1.8,col:"#ffb83d"};
    toast(newVer?"Fusão Lendária! · NOVA VERSÃO!":"Fusão Lendária!",nm);
  }else if(rar==="E"){
    sfx("rarity_e");
    puff(b.x,b.y,22,"#c07bff",2.2,0.65,0.065);
    puff(b.x,b.y,10,"#efd4ff",1.6,0.55,0.048);
    G.arcs.push({glow:1,x:b.x,y:b.y,r:1.25,t:0.65,max:0.65,h:280});
    G.arcs.push({ring:1,x:b.x,y:b.y,r:1.15,t:0.35,h:280});
    G.shake=Math.max(G.shake,0.1);
    G.banner={txt:"Fusão Épica!",t:1.5,max:1.5,col:"#d79bff"};
    toast(newVer?"Fusão Épica! · NOVA VERSÃO!":"Fusão Épica!",nm);
  }else if(!r.divine){
    sfx("fuse");
    puff(b.x,b.y,16,RAR[rar].c,1.9,0.55,0.06);
    G.arcs.push({ring:1,x:b.x,y:b.y,r:0.9,t:0.3,h:c.h2});
    if(newVer){
      sfx("discover");
      G.banner={txt:newLin?"Nova linhagem!":"NOVA VERSÃO!",t:1.35,max:1.35,col:"#ffe9a3"};
      toast("NOVA VERSÃO!",nm+" ("+RAR[rar].n+")");
    }
  }
  recalc();
  if(newAb&&(newAb.trigs.includes("AO_INVOCAR")||newAb.trap||newAb.minion))triggerSummonAbil(b);
  sel=b;ui();
}
function swap(a,b){if(a.minion||b.minion)return;const ac=a.col,ar=a.r;place(a,b.col,b.r);place(b,ac,ar);recalc();if(G.tip===1)G.tip=2;sfx("summon");ui()}
function summon(){
  if(!G||G.over)return;
  if(G.noSummon){sfx("no");toast("Invocação bloqueada","Neste quebra-cabeça, só mova, troque e funda.");return}
  const c=cost();
  if(G.gold<c){sfx("no");toast("Ouro insuficiente","Vença ondas para ganhar mais.");return}
  const isTut=!!(G.ph&&G.ph.mode==="tutorial");
  let f=freeCells(),cell=null;
  if(f.length){
    if(isTut&&window.TUT&&window.TUT.currentStep()===2&&!unitAt(2,2))cell=[2,2];
    else cell=f[Math.floor(Math.random()*f.length)];
  }else{
    // Lacaios NUNCA impedem invocação: remove 1 lacaio e cede sua casa
    const mn=G.units.find(u=>u.minion&&!(G.blocked&&G.blocked.has(u.col)));
    if(mn){
      cell=[mn.col,mn.r];
      vanishMinion(mn);
      G.units=G.units.filter(u=>u!==mn);
      if(sel===mn)sel=null;
    }
  }
  if(!cell){sfx("no");toast("Formação cheia","Funda heróis do mesmo nível ou venda um.");return}
  const dk=G.deck&&G.deck.length?G.deck:P.deck;
  const cls=(isTut&&window.TUT)?window.TUT.nextSummonId():dk[Math.floor(Math.random()*dk.length)];
  const[x,y]=cell;
  G.gold-=c;G.summons++;if(!isTut)track("summons");
  const u=addUnit(cls,x,y);
  triggerSummonAbil(u);
  if(G.tip===0)G.tip=1;sfx("summon");puff(u.x,u.y,10,"#ffe9a3",1.5,0.5,0.05);ui();
  if(isTut&&window.TUT&&window.TUT.isActive())window.TUT.onAction("summon",{u});
}
const refund=u=>Math.round(12*Math.pow(2,C[u.cls].tier-1));

/* ================= desenho dos guerreiros ================= */
const RACES={humano:["#f6cfa6","#d79a6c"],elfo:["#fbe3c6","#e0b48c"],anao:["#eab890","#c58556"],orc:["#9cc46e","#5f8a3e"],goblin:["#bcd96a","#7fa536"],halfling:["#f7d0aa","#d69c70"],morto:["#e6eee7","#a3b0a8"],draconato:["#ee8d6a","#a8452f"]};
const SPR=new Map();
function paintHero(c,L,h,h2,foe,part){
  const Bd=part!==2,Wp=part!==1,t=L.t||1,sk=RACES[L.r]||RACES.humano,ink="#141b18",wood="#8a5a33",steel="#c9d1d6",steelD="#8d979e",hair=L.r==="anao"?"#c8742c":L.r==="elfo"?"#e8d28a":"#5b3a22";
  const cl=foe?`hsl(${h} 30% 40%)`:`hsl(${h} 62% 54%)`,cm=foe?`hsl(${h} 30% 30%)`:`hsl(${h} 58% 42%)`,cd=foe?`hsl(${h} 30% 18%)`:`hsl(${h} 55% 26%)`,acc=foe?`hsl(${h2} 75% 50%)`:`hsl(${h2} 85% 64%)`,accD=foe?`hsl(${h2} 60% 28%)`:`hsl(${h2} 60% 34%)`;
  const bare=L.r==="morto"||L.r==="orc"||L.r==="goblin"||L.r==="draconato";
  c.lineJoin="round";c.lineCap="round";c.lineWidth=0.03;c.strokeStyle=ink;
  const F=col=>{c.fillStyle=col;c.fill();c.stroke()};
  const P=(pts,col)=>{c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();F(col)};
  const O=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,7);F(col)};
  const limb=(x1,y1,x2,y2,w,col)=>{c.lineWidth=w+0.05;c.strokeStyle=ink;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.lineWidth=w;c.strokeStyle=col;c.stroke();c.lineWidth=0.03;c.strokeStyle=ink};
  const shaft=(y1,y2)=>limb(0.29,y1,0.29,y2,0.035,wood);
  const glow=(x,y,r)=>{const g=c.createRadialGradient(x,y,0,x,y,r*2.4);g.addColorStop(0,`hsl(${h2} 95% 75% / .7)`);g.addColorStop(1,`hsl(${h2} 95% 65% / 0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.4,0,7);c.fill();O(x,y,r,acc);c.fillStyle="#fff";c.beginPath();c.arc(x-r*0.3,y-r*0.3,r*0.3,0,7);c.fill()};
  const shine=(x1,y1,x2,y2)=>{c.strokeStyle="#ffffffaa";c.lineWidth=0.018;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.strokeStyle=ink;c.lineWidth=0.03};
  if(Bd){
    if(t>=4){const g=c.createRadialGradient(0,-0.05,0.05,0,-0.05,0.56);g.addColorStop(0,`hsl(${h2} 95% 70% / .55)`);g.addColorStop(1,`hsl(${h2} 95% 60% / 0)`);c.fillStyle=g;c.beginPath();c.arc(0,-0.05,0.56,0,7);c.fill()}
    c.fillStyle="#0007";c.beginPath();c.ellipse(0,0.45,0.27,0.05,0,0,7);c.fill();
  }
  c.save();
  if(L.r==="anao"){c.translate(0,0.06);c.scale(1.15,0.88)}else if(L.r==="halfling"||L.r==="goblin"){c.translate(0,0.07);c.scale(0.86,0.86)}else if(L.r==="orc")c.scale(1.1,1);
  if(Bd){
    if(t>=2){c.beginPath();c.moveTo(-0.19,0.03);c.quadraticCurveTo(-0.36,0.22,-0.3,0.43);c.lineTo(0.3,0.43);c.quadraticCurveTo(0.36,0.22,0.19,0.03);c.closePath();F(accD)}
    for(const x of[-0.14,0.03]){c.beginPath();c.roundRect?c.roundRect(x,0.38,0.11,0.07,0.02):c.rect(x,0.38,0.11,0.07);F("#2a1f18")}
    const g=c.createLinearGradient(-0.2,0,0.2,0.4);g.addColorStop(0,cl);g.addColorStop(0.55,cm);g.addColorStop(1,cd);
    c.beginPath();c.moveTo(-0.16,0.04);c.lineTo(0.16,0.04);c.lineTo(0.22,0.42);c.lineTo(-0.22,0.42);c.closePath();F(g);
    c.fillStyle=acc;c.beginPath();c.moveTo(-0.212,0.365);c.lineTo(0.212,0.365);c.lineTo(0.22,0.42);c.lineTo(-0.22,0.42);c.closePath();c.fill();c.stroke();
    c.beginPath();c.rect(-0.188,0.2,0.376,0.05);F("#3b2a1c");c.beginPath();c.rect(-0.03,0.195,0.06,0.06);F("#e4b548");
    P([-0.06,0.04,0.06,0.04,0,0.14],cd);
    limb(-0.17,0.09,-0.215,0.17,0.07,cm);
    if(t>=3){for(const s of[-1,1]){c.beginPath();c.arc(s*0.17,0.06,0.075,Math.PI,0);c.closePath();F("#e4b548")}O(0,0.14,0.032,acc)}
  }
  const a=L.a,big=t>=3?1.15:1;
  if(Wp){
    if(a==="cajado"){shaft(0.42,-0.3);P([0.24,-0.3,0.29,-0.36,0.34,-0.3],wood);glow(0.29,-0.38,0.065*big)}
    else if(a==="orbe")glow(0.31,-0.08,0.085*big);
    else if(a==="machado"){shaft(0.42,-0.26);c.beginPath();c.moveTo(0.29,-0.31);c.quadraticCurveTo(0.56,-0.32,0.5,-0.06);c.lineTo(0.29,-0.14);c.closePath();F(steel);shine(0.47,-0.24,0.46,-0.1)}
    else if(a==="martelo"){shaft(0.42,-0.2);c.beginPath();c.rect(0.15,-0.36,0.28,0.17);F(steel);c.beginPath();c.rect(0.15,-0.36,0.06,0.17);F(steelD);shine(0.25,-0.33,0.39,-0.33)}
    else if(a==="maca"){shaft(0.42,-0.2);for(let i=0;i<6;i++){const an=i*1.047;P([0.29+Math.cos(an-0.3)*0.08,-0.28+Math.sin(an-0.3)*0.08,0.29+Math.cos(an)*0.15,-0.28+Math.sin(an)*0.15,0.29+Math.cos(an+0.3)*0.08,-0.28+Math.sin(an+0.3)*0.08],steelD)}O(0.29,-0.28,0.09,steel)}
    else if(a==="espada"){P([0.255,0.12,0.255,-0.32,0.29,-0.42,0.325,-0.32,0.325,0.12],steel);shine(0.29,-0.36,0.29,0.08);c.beginPath();c.rect(0.2,0.09,0.18,0.045);F("#e4b548")}
    else if(a==="adaga"){P([0.26,0.11,0.29,-0.17,0.32,0.11],steel);shine(0.29,-0.1,0.29,0.08)}
    else if(a==="lanca"){shaft(0.42,-0.4);P([0.245,-0.39,0.29,-0.58,0.335,-0.39],steel);shine(0.29,-0.54,0.29,-0.42);c.beginPath();c.rect(0.25,-0.4,0.08,0.03);F(acc)}
    else if(a==="livro"){P([0.19,-0.03,0.41,-0.07,0.41,0.1,0.19,0.14],accD);P([0.21,-0.01,0.39,-0.045,0.39,0.08,0.21,0.115],"#f3ead2");c.lineWidth=0.012;c.beginPath();c.moveTo(0.3,-0.03);c.lineTo(0.3,0.1);c.stroke();c.lineWidth=0.03;glow(0.3,-0.17,0.045*big)}
    else if(a==="foice"){shaft(0.42,-0.3);c.beginPath();c.moveTo(0.29,-0.32);c.quadraticCurveTo(0.02,-0.48,-0.12,-0.24);c.quadraticCurveTo(0.08,-0.33,0.29,-0.23);c.closePath();F(steel)}
    else if(a==="arco"){c.beginPath();c.arc(0.14,0.12,0.3,-1.15,1.15);c.lineWidth=0.075;c.stroke();c.strokeStyle=wood;c.lineWidth=0.035;c.stroke();c.strokeStyle="#eee";c.lineWidth=0.012;c.beginPath();c.moveTo(0.2625,-0.154);c.lineTo(0.2625,0.394);c.stroke();c.strokeStyle=ink;c.lineWidth=0.03;c.beginPath();c.rect(0.405,0.07,0.06,0.1);F(accD)}
    limb(0.17,0.09,0.27,0.14,0.07,cm);
  }
  if(Bd&&a==="adaga")P([-0.3,0.14,-0.27,-0.14,-0.24,0.14],steel);
  if(Bd){
    if(L.r==="elfo"){P([-0.17,-0.19,-0.38,-0.32,-0.18,-0.06],sk[0]);P([0.17,-0.19,0.38,-0.32,0.18,-0.06],sk[0])}
    else if(L.r==="goblin"){P([-0.17,-0.19,-0.44,-0.17,-0.18,-0.06],sk[0]);P([0.17,-0.19,0.44,-0.17,0.18,-0.06],sk[0])}
    else if(L.r==="orc"){P([-0.17,-0.21,-0.28,-0.27,-0.19,-0.1],sk[0]);P([0.17,-0.21,0.28,-0.27,0.19,-0.1],sk[0])}
    else if(L.r==="draconato"){P([-0.15,-0.24,-0.27,-0.44,-0.06,-0.3],"#efe6cf");P([0.15,-0.24,0.27,-0.44,0.06,-0.3],"#efe6cf");P([-0.18,-0.12,-0.28,-0.1,-0.18,-0.04],sk[1]);P([0.18,-0.12,0.28,-0.1,0.18,-0.04],sk[1])}
    if(L.c==="capuz"){P([-0.12,-0.34,0.03,-0.5,0.15,-0.33],cd);O(0,-0.15,0.255,cd)}
    const hg=c.createRadialGradient(-0.07,-0.2,0.02,0,-0.13,0.22);hg.addColorStop(0,sk[0]);hg.addColorStop(1,sk[1]);
    O(0,-0.13,0.19,hg);
    // rosto
    if(L.r==="morto"){c.fillStyle=ink;c.beginPath();c.arc(-0.075,-0.13,0.048,0,7);c.arc(0.075,-0.13,0.048,0,7);c.fill();c.fillStyle=acc;c.beginPath();c.arc(-0.075,-0.13,0.02,0,7);c.arc(0.075,-0.13,0.02,0,7);c.fill();c.lineWidth=0.014;c.beginPath();for(let i=-2;i<=2;i++){c.moveTo(i*0.03,-0.045);c.lineTo(i*0.03,-0.01)}c.stroke();c.lineWidth=0.03}
    else if(foe){c.fillStyle="#fff3";c.beginPath();c.arc(-0.075,-0.13,0.04,0,7);c.arc(0.075,-0.13,0.04,0,7);c.fill();c.fillStyle="#d4281c";c.beginPath();c.arc(-0.075,-0.13,0.028,0,7);c.arc(0.075,-0.13,0.028,0,7);c.fill();c.lineWidth=0.025;c.beginPath();c.moveTo(-0.13,-0.2);c.lineTo(-0.04,-0.17);c.moveTo(0.13,-0.2);c.lineTo(0.04,-0.17);c.stroke();c.lineWidth=0.03}
    else{
      c.fillStyle="#fff";c.beginPath();c.ellipse(-0.075,-0.13,0.042,0.052,0,0,7);c.ellipse(0.075,-0.13,0.042,0.052,0,0,7);c.fill();
      c.fillStyle=ink;c.beginPath();c.arc(-0.065,-0.125,0.027,0,7);c.arc(0.085,-0.125,0.027,0,7);c.fill();
      c.fillStyle="#fff";c.beginPath();c.arc(-0.073,-0.137,0.009,0,7);c.arc(0.077,-0.137,0.009,0,7);c.fill();
      if(!bare){c.fillStyle="#e0606055";c.beginPath();c.arc(-0.125,-0.07,0.03,0,7);c.arc(0.125,-0.07,0.03,0,7);c.fill()}
      if(!L.b){c.lineWidth=0.016;c.beginPath();c.arc(0.005,-0.065,0.04,0.25,Math.PI-0.25);c.stroke();c.lineWidth=0.03}
    }
    if(L.r==="orc"||L.r==="goblin"){c.lineWidth=0.015;P([-0.09,-0.02,-0.07,-0.1,-0.05,-0.02],"#fff");P([0.05,-0.02,0.07,-0.1,0.09,-0.02],"#fff");c.lineWidth=0.03}
    if(L.b){c.beginPath();c.moveTo(-0.185,-0.1);c.quadraticCurveTo(-0.21,0.18,0,0.25);c.quadraticCurveTo(0.21,0.18,0.185,-0.1);c.quadraticCurveTo(0,0.0,-0.185,-0.1);F(L.r==="anao"?"#c8742c":"#efe9da");c.lineWidth=0.012;c.beginPath();c.moveTo(-0.07,0.04);c.lineTo(-0.05,0.18);c.moveTo(0.07,0.04);c.lineTo(0.05,0.18);c.stroke();c.lineWidth=0.03}
    const cap=col=>{c.beginPath();c.arc(0,-0.13,0.19,Math.PI*1.13,Math.PI*1.87);c.closePath();F(col)};
    const k=L.c;
    if(k==="chapeu"){c.beginPath();c.moveTo(-0.19,-0.26);c.quadraticCurveTo(-0.04,-0.5,0.1,-0.66);c.quadraticCurveTo(0.14,-0.45,0.19,-0.26);c.closePath();F(cd);c.beginPath();c.ellipse(0,-0.26,0.32,0.065,0,0,7);F(cm);c.fillStyle=acc;c.beginPath();c.rect(-0.14,-0.37,0.28,0.045);c.fill();c.stroke();O(0.1,-0.65,0.03,acc)}
    else if(k==="elmo"||k==="chifres"){
      if(k==="chifres")for(const s of[-1,1]){c.beginPath();c.moveTo(s*0.17,-0.24);c.quadraticCurveTo(s*0.38,-0.3,s*0.32,-0.5);c.quadraticCurveTo(s*0.25,-0.35,s*0.12,-0.31);c.closePath();F("#efe6cf")}
      const g=c.createLinearGradient(-0.2,-0.36,0.2,-0.16);g.addColorStop(0,"#eef2f4");g.addColorStop(1,steelD);
      c.beginPath();c.arc(0,-0.16,0.205,Math.PI,0);c.closePath();F(g);c.beginPath();c.rect(-0.2,-0.19,0.4,0.04);F(steelD);c.beginPath();c.rect(-0.02,-0.17,0.04,0.1);F(steel)}
    else if(k==="folhas"){if(!bare)cap(hair);for(let i=-2;i<=2;i++){c.beginPath();c.ellipse(i*0.085,-0.31+Math.abs(i)*0.03,0.05,0.09,i*0.35,0,7);F(i%2?"#4f9a3d":"#6fc257")}O(0,-0.3,0.025,"#e0606a")}
    else if(k==="coroa"){if(!bare)cap(hair);P([-0.17,-0.27,-0.19,-0.43,-0.085,-0.34,0,-0.47,0.085,-0.34,0.19,-0.43,0.17,-0.27],"#e4b548");O(0,-0.32,0.025,acc)}
    else if(k==="bandana"){cap(bare?sk[1]:hair);P([0.16,-0.25,0.33,-0.32,0.3,-0.17],acc);c.beginPath();c.rect(-0.168,-0.265,0.336,0.065);F(acc)}
    else if(k==="nenhum"&&!bare)cap(hair);
    if(t>=4){c.strokeStyle="#ffe9a3";c.lineWidth=0.028;c.beginPath();c.ellipse(0,-0.5,0.17,0.045,0,0,7);c.stroke();c.strokeStyle=ink;c.lineWidth=0.03}
  }
  const fist=a==="punhos";
  if(Bd)O(-0.215,0.17,fist?0.09:0.052,fist?acc:sk[0]);
  if(Wp)O(0.29,0.14,fist?0.09:0.052,fist?acc:sk[0]);
  c.restore();
}
let dpr=1;
function sprite(L,h,h2,size,foe,part){
  const S=Math.max(16,Math.round(size*dpr/8)*8),key=L.r+L.c+L.a+(L.b?1:0)+(L.t||1)+"|"+h+"|"+h2+"|"+S+(foe?"f":"")+(part||0);
  let cvs=SPR.get(key);if(cvs)return cvs;
  if(SPR.size>500)SPR.clear();
  cvs=document.createElement("canvas");cvs.width=cvs.height=S;
  const c=cvs.getContext("2d");c.translate(S/2,S*0.58);c.scale(S*0.76,S*0.76);
  paintHero(c,L,h,h2,foe,part||0);SPR.set(key,cvs);return cvs;
}
function icon(cls,size,shadow,rar){
  const el=document.createElement("canvas"),S=size*2;el.className="ico";el.width=el.height=S;el.style.width=el.style.height=size+"px";
  const c=el.getContext("2d");
  const im=typeof artSrc==="function"&&cls.role?artSrc(cls,rar):null;
  if(im){const k=Math.min(S*0.94/im.width,S*0.94/im.height),w=im.width*k,h=im.height*k;const rc=cls.tier===5?"#ffe680":(rar&&RAR[rar]?RAR[rar].c:SCH[cls.s].c);if(cls.tier>=2&&!shadow){c.shadowColor=rc;c.shadowBlur=S*0.06}c.drawImage(im,(S-w)/2,(S-h)/2,w,h);c.shadowBlur=0;
    if(cls.tier>=2&&!shadow){c.font=`700 ${S*0.2}px sans-serif`;c.fillStyle=cls.tier===5?"#fff4b8":(rar&&RAR[rar]?RAR[rar].c:"#ffd24a");c.strokeStyle="#000";c.lineWidth=S*0.03;c.textAlign="right";const mk=cls.tier===5?"✦":"★".repeat(cls.tier-1);c.strokeText(mk,S*0.97,S*0.2);c.fillText(mk,S*0.97,S*0.2)}
    if(shadow){c.globalCompositeOperation="source-in";c.fillStyle="#0a120f";c.fillRect(0,0,S,S)}return el}
  c.save();c.translate(S/2,S*0.58);c.scale(S*0.76,S*0.76);paintHero(c,cls.look,cls.h,cls.h2,false,0);c.restore();
  if(shadow){c.globalCompositeOperation="source-in";c.fillStyle="#0a120f";c.fillRect(0,0,S,S)}
  return el;
}

/* ================= arte em imagem ================= */
const ART={solD:1,infernoD:1,invernoD:1,gaiaD:1,trovaoD:1,abismoD:1,arcanjoR_C:1,arcanjoR_R:1,arcanjoR_E:1,arcanjoR_L:1,arvoreS_C:1,arvoreS_R:1,arvoreS_E:1,arvoreS_L:1,banshee_C:1,banshee_R:1,banshee_E:1,banshee_L:1,eclipseL_C:1,eclipseL_R:1,eclipseL_E:1,eclipseL_L:1,fenixI_C:1,fenixI_R:1,fenixI_E:1,fenixI_L:1,hidra_C:1,hidra_R:1,hidra_E:1,hidra_L:1,inferno_C:1,inferno_R:1,inferno_E:1,inferno_L:1,leviata_C:1,leviata_R:1,leviata_E:1,leviata_L:1,mamute_C:1,mamute_R:1,mamute_E:1,mamute_L:1,ninjaR_C:1,ninjaR_R:1,ninjaR_E:1,ninjaR_L:1,praga_C:1,praga_R:1,praga_E:1,praga_L:1,serafim_C:1,serafim_R:1,serafim_E:1,serafim_L:1,supernova_C:1,supernova_R:1,supernova_E:1,supernova_L:1,valqC_C:1,valqC_R:1,valqC_E:1,valqC_L:1,vulcano_C:1,vulcano_R:1,vulcano_E:1,vulcano_L:1,trovao_C:1,trovao_R:1,trovao_E:1,trovao_L:1,vida_C:1,vida_R:1,vida_E:1,vida_L:1,abismo_C:1,abismo_R:1,abismo_E:1,abismo_L:1,glacial_C:1,glacial_R:1,glacial_E:1,glacial_L:1,dragao_C:1,dragao_R:1,dragao_E:1,dragao_L:1,avatar_C:1,avatar_R:1,avatar_E:1,avatar_L:1,eclipse_C:1,eclipse_R:1,eclipse_E:1,eclipse_L:1,hierofante_C:1,hierofante_R:1,hierofante_E:1,hierofante_L:1,lich_C:1,lich_R:1,lich_E:1,lich_L:1,fantasma_C:1,fantasma_R:1,fantasma_E:1,fantasma_L:1,valquiria_C:1,valquiria_R:1,valquiria_E:1,valquiria_L:1,furacao_C:1,furacao_R:1,furacao_E:1,furacao_L:1,anciao_C:1,anciao_R:1,anciao_E:1,anciao_L:1,colosso_C:1,colosso_R:1,colosso_E:1,colosso_L:1,tita_C:1,tita_R:1,tita_E:1,tita_L:1,fenix_C:1,fenix_R:1,fenix_E:1,fenix_L:1,arquimago_C:1,arquimago_R:1,arquimago_E:1,arquimago_L:1,rainhaE_C:1,rainhaE_R:1,rainhaE_E:1,rainhaE_L:1,podre_C:1,podre_R:1,podre_E:1,podre_L:1,mongeT_C:1,mongeT_R:1,mongeT_E:1,mongeT_L:1,lamina_C:1,lamina_R:1,lamina_E:1,lamina_L:1,ceifador_C:1,ceifador_R:1,ceifador_E:1,ceifador_L:1,inquisidor_C:1,inquisidor_R:1,inquisidor_E:1,inquisidor_L:1,atirador_C:1,atirador_R:1,atirador_E:1,atirador_L:1,juiz_C:1,juiz_R:1,juiz_E:1,juiz_L:1,feras_C:1,feras_R:1,feras_E:1,feras_L:1,altacleriga_C:1,altacleriga_R:1,altacleriga_E:1,altacleriga_L:1,lanceiroT_C:1,lanceiroT_R:1,lanceiroT_E:1,lanceiroT_L:1,boreal_C:1,boreal_R:1,boreal_E:1,boreal_L:1,espectro_C:1,espectro_R:1,espectro_E:1,espectro_L:1,bosque_C:1,bosque_R:1,bosque_E:1,bosque_L:1,oraculo_C:1,oraculo_R:1,oraculo_E:1,oraculo_L:1,nevasca_C:1,nevasca_R:1,nevasca_E:1,nevasca_L:1,magma_C:1,magma_R:1,magma_E:1,magma_L:1,plasma_C:1,plasma_R:1,plasma_E:1,plasma_L:1,forja_C:1,forja_R:1,forja_E:1,forja_L:1,vapor_C:1,vapor_R:1,vapor_E:1,vapor_L:1,solar_C:1,solar_R:1,solar_E:1,solar_L:1,cinzas_C:1,cinzas_R:1,cinzas_E:1,cinzas_L:1,lanterna:1,e_f:1,e_h:1,e_l:1,e_s:1,b_forest:1,b_swamp:1,b_sand:1,b_snow:1,b_lava:1,b_abyss:1,domadora:1,cogumelos:1,ent:1,gnoma:1,grifo:1,tempestade:1,mercador:1,corvos:1,sentinela:1,novica:1,cacadora:1,arcanjo:1,alquimista:1,brasa:1,yeti:1,bardo:1,rainhaE:1,valquiria:1,furacao:1,anciao:1,colosso:1,hierofante:1,eclipse:1,lich:1,fantasma:1,avatar:1,dragao:1,glacial:1,trovao:1,vida:1,abismo:1,bosque:1,juiz:1,inquisidor:1,feras:1,atirador:1,podre:1,mongeT:1,lamina:1,ceifador:1,tita:1,fenix:1,arquimago:1,dragonesa:1,paladino:1,rainha:1,runas:1,forja:1,vapor:1,solar:1,cinzas:1,plasma:1,magma:1,nevasca:1,oraculo:1,boreal:1,lanceiroT:1,espectro:1,altacleriga:1,piro:1,crio:1,druida:1,ladino:1,xama:1,monge:1,lanceira:1,sombra:1,elfa:1,anao:1,necro:1,cleriga:1,e_g:1,e_r:1,e_b:1,e_a:1};
const IMG={},MIMG={},RIMG_TRY={};let artLeft=0;
for(const k in ART){const im=new Image();artLeft++;im.onload=()=>{IMG[k]=im;ART_CACHE.clear();if(--artLeft===0&&document.body.classList.contains("home"))renderHome()};im.onerror=()=>{artLeft--};im.src="img/"+k+".png"}
// Mapa editável de arte dos lacaios temporários (INV)
const MART={lobo:"img/m_lobo.png",esqueleto:"img/m_esqueleto.png",torreta:"img/m_torreta.png",broto:"img/m_broto.png"};
for(const k in MART){const im=new Image();im.onload=()=>{MIMG[k]=im;ART_CACHE.clear()};im.onerror=()=>{};im.src=MART[k]}
const ART_CACHE=new Map();
/* ================= efeitos em sprite (FXART) ================= */
// Mapa editável de sprites de efeitos (img/fx/*.png). add:1 = fundo preto desenhado com "lighter" (aditivo).
// Se algum sprite não carregar, o jogo usa automaticamente o efeito procedural de fallback.
const FXART={
  // projéteis por escola (fx_projeteis 3×2 — 96 px)
  proj_F:{src:"img/fx/fx_proj_fogo.png",add:1,dir:Math.PI},
  proj_G:{src:"img/fx/fx_proj_gelo.png",add:1,dir:Math.PI},
  proj_L:{src:"img/fx/fx_proj_luz.png",add:1,dir:0,sz:0.74},
  proj_N:{src:"img/fx/fx_proj_natureza.png",add:1,dir:Math.PI},
  proj_R:{src:"img/fx/fx_proj_raio.png",add:1,dir:Math.PI},
  proj_S:{src:"img/fx/fx_proj_sombra.png",add:1,dir:Math.PI},
  // projéteis físicos (fx_fisicos 2×2 — PNG transparente)
  flecha:{src:"img/fx/fx_flecha.png",dir:0,sz:0.95},
  adaga:{src:"img/fx/fx_adaga.png",dir:0,sz:0.72},
  lanca:{src:"img/fx/fx_lanca.png",dir:0,sz:1.05},
  pedra:{src:"img/fx/fx_pedra.png",dir:0,sz:0.82},
  // impactos por escola (fx_impactos 3×2 — 160 px)
  imp_F:{src:"img/fx/fx_imp_fogo.png",add:1},
  imp_G:{src:"img/fx/fx_imp_gelo.png",add:1},
  imp_L:{src:"img/fx/fx_imp_luz.png",add:1},
  imp_N:{src:"img/fx/fx_imp_natureza.png",add:1},
  imp_R:{src:"img/fx/fx_imp_raio.png",add:1},
  imp_S:{src:"img/fx/fx_imp_sombra.png",add:1},
  // status sobre o inimigo (fx_status 3×3 — 48 px)
  st_burn:{src:"img/fx/fx_st_burn.png",add:1},
  st_frost:{src:"img/fx/fx_st_frost.png",add:1},
  st_slow:{src:"img/fx/fx_st_slow.png",add:1},
  st_stun:{src:"img/fx/fx_st_stun.png",add:1},
  st_poison:{src:"img/fx/fx_st_poison.png",add:1},
  st_weaken:{src:"img/fx/fx_st_weaken.png",add:1},
  st_mark:{src:"img/fx/fx_st_mark.png",add:1},
  st_lumen:{src:"img/fx/fx_st_lumen.png",add:1},
  st_umbra:{src:"img/fx/fx_st_umbra.png",add:1},
  // reações elementais (fx_reacoes 3×2 — 220 px)
  re_vapor:{src:"img/fx/fx_re_vapor.png",add:1},
  re_praga:{src:"img/fx/fx_re_praga.png",add:1},
  re_estilhacar:{src:"img/fx/fx_re_estilhacar.png",add:1},
  re_eclipse:{src:"img/fx/fx_re_eclipse.png",add:1},
  re_prisao:{src:"img/fx/fx_re_prisao.png",add:1},
  re_critico:{src:"img/fx/fx_re_critico.png",add:1},
  // armadilhas no chão (fx_armadilhas 3×2 — 120 px, PNG transparente)
  arm_espinhos:{src:"img/fx/fx_arm_espinhos.png"},
  arm_mina_gelo:{src:"img/fx/fx_arm_mina_gelo.png"},
  arm_poca:{src:"img/fx/fx_arm_poca.png"},
  arm_runa:{src:"img/fx/fx_arm_runa.png"},
  arm_lava:{src:"img/fx/fx_arm_lava.png"},
  arm_praga:{src:"img/fx/fx_arm_praga.png"},
  // divino e meteoro (fx_divino 3×3)
  alma_L:{src:"img/fx/fx_alma_sol.png",add:1},
  alma_F:{src:"img/fx/fx_alma_chama.png",add:1},
  alma_G:{src:"img/fx/fx_alma_gelo.png",add:1},
  alma_N:{src:"img/fx/fx_alma_natureza.png",add:1},
  alma_R:{src:"img/fx/fx_alma_tempestade.png",add:1},
  alma_S:{src:"img/fx/fx_alma_abismo.png",add:1},
  pilar:{src:"img/fx/fx_pilar_divino.png",add:1},
  onda:{src:"img/fx/fx_onda_divina.png",add:1},
  meteoro:{src:"img/fx/fx_meteoro.png",add:1}
};
const FXIMG={};
for(const k in FXART){const im=new Image();im.onload=()=>{FXIMG[k]=im};im.onerror=()=>{};im.src=FXART[k].src}
// Pool fixo de efeitos (zero alocação por frame, máx. ~120 simultâneos)
const FX_MAX=120,FXP=[];
for(let i=0;i<FX_MAX;i++)FXP.push({on:false,key:"",im:null,add:false,x:0,y:0,t:0,max:0.25,delay:0,s0:1,s1:1,rot:0,vr:0,size:1,kind:"pop",ex:0,ey:0,trail:false,sw:0,ph:0,onEnd:null});
let fxN=0;
function fxClear(){for(let i=0;i<FX_MAX;i++){FXP[i].on=false;FXP[i].onEnd=null}fxN=0}
function fxSpawn(key,x,y,o){
  const im=FXIMG[key];if(!im||!G)return null;
  if(fxN>=Math.min(FX_MAX,FXQ.max))return null;
  o=o||{};
  for(let i=0;i<FX_MAX;i++){
    const f=FXP[i];if(f.on)continue;
    f.on=true;f.key=key;f.im=im;f.add=!!FXART[key].add;f.x=x;f.y=y;f.t=0;f.max=o.t||0.25;f.delay=o.delay||0;
    f.s0=o.s0!=null?o.s0:1;f.s1=o.s1!=null?o.s1:1;f.rot=o.rot||0;f.vr=o.vr||0;f.size=o.size||1;
    f.kind=o.kind||"pop";f.ex=o.ex!=null?o.ex:x;f.ey=o.ey!=null?o.ey:y;f.trail=!!o.trail;f.sw=o.sw||0;f.ph=o.ph||0;f.onEnd=o.onEnd||null;
    fxN++;return f;
  }
  return null;
}
function fxStep(dt){
  if(!fxN)return;
  for(let i=0;i<FX_MAX;i++){
    const f=FXP[i];if(!f.on)continue;
    f.t+=dt;
    if(f.t>=f.delay+f.max){f.on=false;fxN--;const cb=f.onEnd;f.onEnd=null;if(cb){try{cb()}catch(err){warnOnce("fxEnd:"+(err&&err.message),"Erro em efeito: "+err)}}}
  }
}
const _fxPt=[0,0];
function fxPos(f,p){
  if(f.kind==="fly"){_fxPt[0]=f.x+(f.ex-f.x)*p;_fxPt[1]=f.y+(f.ey-f.y)*p;return _fxPt}
  if(f.kind==="meteor"){const e=p*p;_fxPt[0]=f.x+(f.ex-f.x)*e;_fxPt[1]=f.y+(f.ey-f.y)*e;return _fxPt}
  if(f.kind==="soul"){const e=1-Math.pow(1-p,2),sw=Math.sin(p*Math.PI)*f.sw;_fxPt[0]=f.x+(f.ex-f.x)*e+Math.cos(p*6.5+f.ph)*sw*0.5;_fxPt[1]=f.y+(f.ey-f.y)*e-sw*0.7;return _fxPt}
  _fxPt[0]=f.x;_fxPt[1]=f.y;return _fxPt;
}
function fxDraw(){
  if(!fxN)return;
  const ntr=FXQ.trail;
  for(let i=0;i<FX_MAX;i++){
    const f=FXP[i];if(!f.on||f.t<f.delay)continue;
    const p=Math.min(1,(f.t-f.delay)/f.max),im=f.im,A=FXART[f.key];
    let al=1,scl=1,rot=f.rot+f.vr*(f.t-f.delay);
    if(f.kind==="pop"){const e=1-Math.pow(1-Math.min(1,p/0.55),3);scl=f.s0+(f.s1-f.s0)*e;al=p<0.35?1:1-(p-0.35)/0.65}
    else if(f.kind==="soul"){scl=1-0.35*p;al=p>0.85?(1-p)/0.15:Math.min(1,p*6)}
    else if(f.kind==="pillar"){al=Math.sin(p*Math.PI);scl=0.65+0.35*Math.min(1,p*3)}
    else if(f.kind==="wave"){scl=f.s0+(f.s1-f.s0)*(1-Math.pow(1-p,2));al=1-p}
    if(al<=0.01)continue;
    const pt=fxPos(f,p),X=SX(pt[0],pt[1]),Y=SY(pt[1]),s=sc(pt[1]),L=f.size*fh*s*scl*(A.sz||1),k=L/Math.max(im.width,im.height),w=im.width*k,h=im.height*k;
    if(f.kind==="pillar"){ctx.save();if(f.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al;ctx.drawImage(im,X-w*scl/2,Y-h,w*scl,h);ctx.restore();continue}
    if(f.kind==="wave"){ctx.save();if(f.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al;ctx.translate(X,Y);ctx.scale(1,0.62);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();continue}
    if(f.kind==="fly"){rot=Math.atan2(SY(f.ey)-SY(f.y),SX(f.ex,f.ey)-SX(f.x,f.y))-(A.dir||0)}
    if(f.trail&&ntr>0&&(f.kind==="fly"||f.kind==="meteor"||f.kind==="soul")){
      for(let j=ntr;j>=1;j--){
        const q=p-0.07*j;if(q<0)continue;
        const tp=fxPos(f,q),TX=SX(tp[0],tp[1]),TY=SY(tp[1]),ts=Math.pow(0.82,j);
        ctx.save();if(f.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al*0.32/j;
        ctx.translate(TX,TY);if(rot)ctx.rotate(rot);ctx.drawImage(im,-w*ts/2,-h*ts/2,w*ts,h*ts);ctx.restore();
      }
    }
    ctx.save();if(f.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al;
    ctx.translate(X,Y);if(rot)ctx.rotate(rot);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();
  }
}
function shotFxKey(s){
  if(s.fxk!==undefined)return s.fxk;
  let k=null;const u=s.u;
  if(u&&u.minion)k=u.mKind==="torreta"?"proj_R":null;
  else if(u&&C[u.cls]){const a=C[u.cls].look.a;k=s.form==="arrow"?"flecha":a==="adaga"?"adaga":a==="lanca"?"lanca":a==="martelo"?"pedra":("proj_"+(s.sch||C[u.cls].s))}
  s.fxk=(k&&FXIMG[k])?k:null;return s.fxk;
}
function drawShotSprite(s){
  const k=shotFxKey(s);if(!k)return false;
  const im=FXIMG[k],A=FXART[k],x=SX(s.x,s.y),y=SY(s.y),tx=SX(s.t.x,s.t.y),ty=SY(s.t.y),ang=Math.atan2(ty-y,tx-x);
  const L=fh*(0.62+(s.big-1)*0.08)*sc(s.y)*(A.sz||1),kk=L/Math.max(im.width,im.height),w=im.width*kk,h=im.height*kk;
  const ntr=FXQ.trail,ca=Math.cos(ang),sa=Math.sin(ang);
  for(let j=ntr;j>=1;j--){
    const off=j*L*0.24,ts=Math.pow(0.8,j);
    ctx.save();if(A.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3/j;
    ctx.translate(x-ca*off,y-sa*off);ctx.rotate(ang-(A.dir||0));ctx.drawImage(im,-w*ts/2,-h*ts/2,w*ts,h*ts);ctx.restore();
  }
  ctx.save();if(A.add)ctx.globalCompositeOperation="lighter";
  ctx.translate(x,y);ctx.rotate(ang-(A.dir||0));ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();
  return true;
}
function fxImpact(sch,x,y,big){fxSpawn("imp_"+sch,x,y,{t:0.25,s0:0.6,s1:1.1,size:0.78*(big||1),rot:Math.random()*0.6-0.3})}
function fxReact(key,e){
  if(!fxSpawn("re_"+key,e.x,e.y-0.2,{t:0.5,s0:0.4,s1:1.2,size:1.55,rot:(Math.random()-.5)*0.35,vr:(Math.random()<0.5?-1:1)*0.7}))return;
  G.shake=Math.max(G.shake,0.12);
}
function fxMelee(u,tg){
  if(!u||u.minion||!tg||!C[u.cls])return;
  const a=C[u.cls].look.a,k=a==="adaga"?"adaga":a==="lanca"?"lanca":a==="martelo"?"pedra":null;
  if(k&&FXIMG[k])fxSpawn(k,u.x,u.y-0.3,{kind:"fly",ex:tg.x,ey:tg.y,t:0.12,size:0.62,trail:true});
}
function trapFxKey(tr){return tr.kind==="mina_gelo"?"arm_mina_gelo":tr.kind==="runa"?"arm_runa":tr.kind==="poca"?(tr.sch==="S"?"arm_praga":"arm_poca"):(tr.cls==="vulcano"?"arm_lava":"arm_espinhos")}
function drawTrapSprite(tr,im,x,y,s,now){
  const L=cw*0.8*s*(1+tr.pop*0.25),k=L/Math.max(im.width,im.height),w=im.width*k,h=im.height*k;
  ctx.drawImage(im,x-w/2,y-h/2,w,h);
  const pl=0.16+0.14*Math.sin(now*4+tr.col*1.3+tr.y);
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=pl;ctx.drawImage(im,x-w/2,y-h/2,w,h);ctx.restore();
}
const SOUL_KEY={L:"alma_L",F:"alma_F",G:"alma_G",N:"alma_N",R:"alma_R",S:"alma_S"};
function fxDivineFusion(sA,ax,ay,sB,bx,by){
  const ka=SOUL_KEY[sA],kb=SOUL_KEY[sB];
  const s1=fxSpawn(ka,ax,ay-0.2,{kind:"soul",ex:bx,ey:by-0.25,t:0.7,size:0.95,sw:0.9,ph:0,trail:true});
  const s2=fxSpawn(kb,bx+(bx>=2?-1.1:1.1),by+0.35,{kind:"soul",ex:bx,ey:by-0.25,t:0.7,size:0.95,sw:0.9,ph:Math.PI,trail:true});
  fxSpawn("pilar",bx,by+0.35,{kind:"pillar",t:1.1,delay:0.6,size:4.6});
  fxSpawn("onda",bx,by+0.3,{kind:"wave",t:0.8,delay:0.62,s0:0.3,s1:2.6,size:1.8});
  return !!(s1||s2);
}
function tryRarArt(rk){
  if(RIMG_TRY[rk]||IMG[rk])return;
  RIMG_TRY[rk]=1;
  const im=new Image();
  im.onload=()=>{IMG[rk]=im;ART_CACHE.clear();if(document.body.classList.contains("home"))renderHome();if($("grim").classList.contains("on"))openGrim();if($("tipc").classList.contains("on")){$("tipc").dataset.u="";placeTip()}};
  im.onerror=()=>{};
  im.src="img/"+rk+".png";
}
function artSrc(c,rar){
  if(!c)return null;
  if(c.tier===1||c.tier===5)return IMG[c.id]||null;
  const ar=rar==="S"?"L":rar;
  if(ar&&c.tier>=2&&c.tier<5){const rk=c.id+"_"+ar;if(IMG[rk])return IMG[rk];tryRarArt(rk)}
  if(IMG[c.id])return IMG[c.id];
  let best=null,score=-1;
  for(const id of BASES){if(!IMG[id])continue;const b=C[id];const sc2=(b.s===c.s?2:0)+(b.role===c.role?1:0);if(sc2>score){score=sc2;best=id}}
  return best?IMG[best]:null;
}
function artKey(c,rar){
  if(!c)return"";
  if(c.tier===1)return IMG[c.id]?c.id:c.id+"b";
  if(c.tier===5)return IMG[c.id]?c.id:c.id+"d";
  const ar=rar==="S"?"L":rar;
  if(ar&&c.tier>=2&&IMG[c.id+"_"+ar])return c.id+"_"+ar;
  if(IMG[c.id])return c.id;
  return c.id+"b";
}
const EART={g:"e_g",r:"e_r",m:"e_r",b:"e_b",a:"e_a",boss:"e_a",l:"e_l",h:"e_h",s:"e_s",f:"e_f"};
// Atlas de animação quadro a quadro dos inimigos (carregados 1x; funciona em file:// e HTTP/PWA)
const ENEMY_ANIM={};
(function loadEnemyAnims(){
  const registerMeta=(eid,st,meta)=>{
    if(!meta||!meta.image||!Array.isArray(meta.frames)||!meta.frames.length)return;
    const im=new Image();
    const entry={img:im,meta,ready:false};
    (ENEMY_ANIM[eid]||(ENEMY_ANIM[eid]={}))[st]=entry;
    im.onload=()=>{entry.ready=true};
    im.src=meta.image;
  };
  if(window.ENEMY_ANIM_META&&typeof window.ENEMY_ANIM_META==="object"){
    for(const eid in window.ENEMY_ANIM_META){
      for(const st in window.ENEMY_ANIM_META[eid])registerMeta(eid,st,window.ENEMY_ANIM_META[eid][st]);
    }
    return;
  }
  const loadPack=(eid,st,jsonUrl)=>{
    fetch(jsonUrl).then(r=>r.ok?r.json():null).then(meta=>registerMeta(eid,st,meta)).catch(()=>{});
  };
  fetch("img/anim/index.json").then(r=>r.ok?r.json():null).catch(()=>null).then(idx=>{
    const map=idx||{e_g:{walk:"img/anim/e_g_walk.json",atk:"img/anim/e_g_atk.json"}};
    for(const eid in map){
      for(const st in map[eid])loadPack(eid,st,map[eid][st]);
    }
  });
})();
const BOSS={forest:["b_forest","Rei Goblin"],swamp:["b_swamp","Bruxa do Pântano"],sand:["b_sand","Faraó Esquecido"],snow:["b_snow","Wyrm de Gelo"],lava:["b_lava","Senhor do Magma"],abyss:["b_abyss","Devorador do Abismo"]};
const BOSS_ORDER=["forest","swamp","sand","snow","lava","abyss"];
function bossFor(n){return BOSS[G.ph.endless?BOSS_ORDER[Math.floor((n-1)/5)%6]:G.ph.th]}
// Fundos em img/fundos/*.jpg com carregamento preguiçoso e fallback procedural
const BG={
  forest:"img/fundos/bg_forest.jpg",
  swamp:"img/fundos/bg_swamp.jpg",
  sand:"img/fundos/bg_sand.jpg",
  snow:"img/fundos/bg_snow.jpg",
  lava:"img/fundos/bg_lava.jpg",
  abyss:"img/fundos/bg_abyss.jpg"
};
const MAPBG={
  forest:"img/fundos/map_forest.jpg",
  swamp:"img/fundos/map_swamp.jpg",
  sand:"img/fundos/map_sand.jpg",
  snow:"img/fundos/map_snow.jpg",
  lava:"img/fundos/map_lava.jpg",
  abyss:"img/fundos/map_abyss.jpg"
};
const MENUBG={
  B:"img/fundos/menu_forja.jpg",
  H:"img/fundos/menu_herois.jpg",
  L:"img/fundos/menu_loja.jpg",
  M:"img/fundos/menu_missoes.jpg",
  D:"img/fundos/menu_desafios.jpg"
};
const BG_OVERLAY_ALPHA=0.35; // Opacidade do gradiente escuro na batalha (0 no topo -> 0.35 embaixo)
const BG_CACHE=new Map();
function loadBg(url,onLoad){
  if(!url)return null;
  let ent=BG_CACHE.get(url);
  if(ent){
    if(ent.st==="ok")return ent.im;
    if(ent.st==="loading"&&onLoad)ent.cbs.push(onLoad);
    return null;
  }
  const im=new Image();im.decoding="async";
  ent={st:"loading",im,cbs:onLoad?[onLoad]:[]};
  BG_CACHE.set(url,ent);
  im.onload=()=>{ent.st="ok";const cbs=ent.cbs;ent.cbs=[];for(const fn of cbs)fn(im)};
  im.onerror=()=>{ent.st="err";ent.cbs=[]};
  im.src=url;
  return null;
}
function battleTheme(){return G&&G.ph.endless?BOSS_ORDER[Math.floor(((G.wave||1)-1)/5)%6]:(G?G.ph.th:"forest")}
// imagem pronta no tamanho exato (com brilho de nível), em cache
function artCanvas(key,img,hpx,glow,tint){
  const k=key+"|"+Math.round(hpx)+"|"+(glow||"")+"|"+(tint||"");let cv2=ART_CACHE.get(k);if(cv2)return cv2;
  if(ART_CACHE.size>300)ART_CACHE.clear();
  const sc3=hpx/img.height,w=Math.max(1,Math.round(img.width*sc3)),h=Math.max(1,Math.round(hpx)),pad=glow?Math.round(h*0.08):0;
  cv2=document.createElement("canvas");cv2.width=w+pad*2;cv2.height=h+pad*2;const c=cv2.getContext("2d");
  if(tint)c.filter=tint;
  if(glow){c.shadowColor=glow;c.shadowBlur=pad*0.9;c.drawImage(img,pad,pad,w,h);c.shadowBlur=0}
  c.drawImage(img,pad,pad,w,h);c.filter="none";cv2.pad=pad;ART_CACHE.set(k,cv2);return cv2;
}

/* ================= cenário ================= */
const cv=$("cv"),ctx=cv.getContext("2d");
let W=0,H=0,cw=60,fh=60,wh=20,eH=200,bg=null;
function resize(){const r=$("stage").getBoundingClientRect();if(r.width<10||r.height<10)return;dpr=Math.min(3,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cw=W/LANES;fh=Math.min(cw*0.95,H*0.165);wh=Math.max(20,fh*0.34);eH=H-FROWS*fh-wh;if(G)buildBg()}
new ResizeObserver(resize).observe($("stage"));
const sc=y=>y>=EROWS?1:0.6+0.4*Math.max(0,Math.min(1,y/EROWS));
function SY(y){if(y>=EROWS)return eH+(y-EROWS)*fh;const t=y/EROWS;return eH*t*(0.5+0.5*t)}
const SX=(x,y)=>W/2+(x-2)*cw*sc(y);
function unSY(py){if(py>=eH)return EROWS+(py-eH)/fh;const v=Math.max(0,py/eH);return EROWS*(-0.5+Math.sqrt(0.25+2*v))}
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const WOOD={forest:["#9a7246","#6b4a2a"],swamp:["#7a6a4c","#4c4030"],sand:["#c9a56b","#8a6a3c"],snow:["#a9b8c4","#6f8191"],lava:["#5a4a46","#2e2422"],abyss:["#5d5080","#352b52"]};
function buildBg(){
  if(W<20||H<20||!G)return;
  const name=battleTheme(),th=TH[name],wd=WOOD[name];
  G.bgTh=name;
  // Carregamento preguiçoso: reino atual + pré-carrega o próximo reino
  const bgIm=loadBg(BG[name],()=>{if(G&&battleTheme()===name)buildBg()});
  const nxtIdx=(BOSS_ORDER.indexOf(name)+1)%BOSS_ORDER.length;
  loadBg(BG[BOSS_ORDER[nxtIdx]]);
  bg=document.createElement("canvas");bg.width=cv.width;bg.height=cv.height;
  const b=bg.getContext("2d");b.scale(dpr,dpr);const R=rng(11+G.idx*7);
  const lane=(c,w,col)=>{b.fillStyle=col;b.beginPath();const ys=[];for(let y=-1.5;y<=EROWS+0.001;y+=0.25)ys.push(y);ys.forEach((y,i)=>{const X=SX(c-w,y),Y=SY(y);i?b.lineTo(X,Y):b.moveTo(X,Y)});for(let i=ys.length-1;i>=0;i--){const y=ys[i];b.lineTo(SX(c+w,y),SY(y))}b.closePath();b.fill()};
  let g;
  if(bgIm){
    // Imagem de fundo em modo "cover" centralizada sem distorcer
    const sc2=Math.max(W/bgIm.width,H/bgIm.height),dw=bgIm.width*sc2,dh=bgIm.height*sc2;
    b.drawImage(bgIm,(W-dw)/2,(H-dh)/2,dw,dh);
    // Gradiente escuro (0 -> BG_OVERLAY_ALPHA de cima para baixo)
    g=b.createLinearGradient(0,0,0,H);
    g.addColorStop(0,"rgba(0,0,0,0)");
    g.addColorStop(1,`rgba(0,0,0,${BG_OVERLAY_ALPHA})`);
    b.fillStyle=g;b.fillRect(0,0,W,H);
    // Guias semitransparentes das 5 colunas
    for(let c=0;c<LANES;c++){
      lane(c,0.42,"rgba(8,14,12,0.22)");
      b.strokeStyle="rgba(255,244,210,0.16)";b.lineWidth=1.2;
      b.beginPath();
      for(let y=-0.8;y<=EROWS+0.001;y+=0.35){const X=SX(c-0.44,y),Y=SY(y);y===-0.8?b.moveTo(X,Y):b.lineTo(X,Y)}
      b.stroke();
      b.beginPath();
      for(let y=-0.8;y<=EROWS+0.001;y+=0.35){const X=SX(c+0.44,y),Y=SY(y);y===-0.8?b.moveTo(X,Y):b.lineTo(X,Y)}
      b.stroke();
    }
    const fy=eH;b.fillStyle="#00000077";b.fillRect(0,fy-3,W,6);
    g=b.createLinearGradient(0,eH,0,eH+FROWS*fh);g.addColorStop(0,"rgba(28,20,14,0.72)");g.addColorStop(1,"rgba(18,12,8,0.84)");b.fillStyle=g;b.fillRect(0,eH,W,FROWS*fh);
  }else{
    // Fallback procedural atual (quando imagem falha ou ainda não carregou)
    g=b.createLinearGradient(0,0,0,eH);g.addColorStop(0,th.out);g.addColorStop(0.3,th.b2);g.addColorStop(1,th.g);b.fillStyle=g;b.fillRect(0,0,W,eH+2);
    b.globalAlpha=0.22;for(let i=0;i<40;i++){const y=R()*EROWS,s=sc(y);b.fillStyle=R()<0.5?th.b1:th.b2;b.beginPath();b.ellipse(SX(R()*5-0.5,y),SY(y),cw*0.5*s,fh*0.18*s,0,0,7);b.fill()}b.globalAlpha=1;
    for(let c=0;c<LANES;c++){lane(c,0.44,th.r[0]);lane(c,0.4,th.r[1]);lane(c,0.24,th.r[2]+"55")}
    for(let i=0;i<70;i++){const y=R()*EROWS,c=Math.floor(R()*6)-0.5,s=sc(y),X=SX(c+(R()-.5)*0.12,y),Y=SY(y);
      if(R()<0.5){b.fillStyle=th.peb[0];b.beginPath();b.ellipse(X,Y,4.5*s,3*s,0,0,7);b.fill();b.fillStyle=th.peb[1];b.beginPath();b.ellipse(X-1*s,Y-1*s,2.6*s,1.6*s,0,0,7);b.fill()}
      else{b.strokeStyle=th.light?"#6a7f5a":"#4f8a4f";b.lineWidth=1.6*s;b.beginPath();for(let k=-1;k<=1;k++){b.moveTo(X,Y);b.lineTo(X+k*3*s,Y-6*s)}b.stroke()}}
    g=b.createLinearGradient(0,0,0,eH*0.4);g.addColorStop(0,th.out);g.addColorStop(1,th.out+"00");b.fillStyle=g;b.fillRect(0,0,W,eH*0.4);
    b.fillStyle=th.out;for(let x=-10;x<W+20;x+=18+R()*16){const h=10+R()*18;b.beginPath();b.moveTo(x-12,0);b.lineTo(x,h);b.lineTo(x+12,0);b.closePath();b.fill()}
    const fy=eH;b.fillStyle="#00000055";b.fillRect(0,fy-3,W,6);
    g=b.createLinearGradient(0,eH,0,eH+FROWS*fh);g.addColorStop(0,"#3a2c1e");g.addColorStop(1,"#241a10");b.fillStyle=g;b.fillRect(0,eH,W,FROWS*fh);
  }
  for(let r=0;r<FROWS;r++)for(let c=0;c<LANES;c++){
    const x=c*cw+3,y=eH+r*fh+3,w=cw-6,h=fh-6,rad=Math.min(10,fh*0.14);
    b.save();if(bgIm)b.globalAlpha=0.84;
    b.fillStyle="#0007";b.beginPath();b.roundRect?b.roundRect(x+1,y+3,w,h,rad):b.rect(x+1,y+3,w,h);b.fill();
    const pg=b.createLinearGradient(0,y,0,y+h);pg.addColorStop(0,wd[0]);pg.addColorStop(1,wd[1]);
    b.fillStyle=pg;b.beginPath();b.roundRect?b.roundRect(x,y,w,h,rad):b.rect(x,y,w,h);b.fill();
    b.strokeStyle="#00000040";b.lineWidth=1;for(let k=1;k<3;k++){b.beginPath();b.moveTo(x+4,y+h*k/3);b.lineTo(x+w-4,y+h*k/3);b.stroke()}
    b.strokeStyle="#ffffff30";b.lineWidth=1.5;b.beginPath();b.moveTo(x+rad,y+1);b.lineTo(x+w-rad,y+1);b.stroke();
    b.fillStyle="#00000030";for(const[px2,py2]of[[x+5,y+5],[x+w-5,y+5],[x+5,y+h-5],[x+w-5,y+h-5]]){b.beginPath();b.arc(px2,py2,1.6,0,7);b.fill()}
    b.restore();
    if(G.blocked&&G.blocked.has(c)){
      b.fillStyle="#1c090bcc";b.beginPath();b.roundRect?b.roundRect(x,y,w,h,rad):b.rect(x,y,w,h);b.fill();
      b.strokeStyle="#e0604a88";b.lineWidth=2;b.beginPath();b.moveTo(x+8,y+8);b.lineTo(x+w-8,y+h-8);b.moveTo(x+w-8,y+8);b.lineTo(x+8,y+h-8);b.stroke();
      b.strokeStyle="#e0604aaa";b.lineWidth=1.5;b.beginPath();b.roundRect?b.roundRect(x+1,y+1,w-2,h-2,rad):b.rect(x+1,y+1,w-2,h-2);b.stroke();
    }
  }
  // muralha
  const wy=eH+FROWS*fh;g=b.createLinearGradient(0,wy,0,H);g.addColorStop(0,"#9aa29b");g.addColorStop(1,"#596159");b.fillStyle=g;b.fillRect(0,wy,W,H-wy);
  b.strokeStyle="#00000035";b.lineWidth=1;for(let row=0;row<2;row++){const yy=wy+(row+1)*(H-wy)/2;b.beginPath();b.moveTo(0,yy);b.lineTo(W,yy);b.stroke();for(let x=(row%2)*14;x<W;x+=28){b.beginPath();b.moveTo(x,yy-(H-wy)/2);b.lineTo(x,yy);b.stroke()}}
  b.fillStyle="#b9c1ba";b.strokeStyle="#2b302c";b.lineWidth=1.5;const mw=cw*0.22;for(let x=mw*0.3;x<W;x+=mw*1.9){b.beginPath();b.rect(x,wy-wh*0.42,mw,wh*0.42);b.fill();b.stroke()}
  b.fillStyle="#2b302c";b.fillRect(0,wy-1,W,2);
  // vinheta
  const v=b.createRadialGradient(W/2,H*0.55,Math.min(W,H)*0.35,W/2,H*0.55,Math.max(W,H)*0.8);v.addColorStop(0,"#0000");v.addColorStop(1,"#0009");b.fillStyle=v;b.fillRect(0,0,W,H);
}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
const SUP_AURA=new Map();
function getSupAura(rad){
  const sz=Math.max(24,Math.round(rad*2/8)*8);
  if(SUP_AURA.has(sz))return SUP_AURA.get(sz);
  const cv2=document.createElement("canvas");cv2.width=cv2.height=sz;
  const g=cv2.getContext("2d"),cx=sz/2,r=sz*0.48;
  const rg=g.createRadialGradient(cx,cx,r*0.08,cx,cx,r);
  rg.addColorStop(0,"rgba(255,253,235,0.92)");
  rg.addColorStop(0.45,"rgba(255,220,115,0.52)");
  rg.addColorStop(0.82,"rgba(255,184,61,0.16)");
  rg.addColorStop(1,"rgba(255,184,61,0)");
  g.fillStyle=rg;g.beginPath();g.arc(cx,cx,r,0,7);g.fill();
  // Borda com leve brilho arco-íris prismático em segmentos leves
  const cols=["#ffe680","#ff9ee0","#8fe8ff","#b6ff9e","#ffd27a","#c79bff"];
  g.lineWidth=Math.max(2,sz*0.028);
  for(let i=0;i<cols.length;i++){
    const a0=i*(Math.PI*2/cols.length),a1=(i+1)*(Math.PI*2/cols.length);
    g.strokeStyle=cols[i];g.globalAlpha=0.55;
    g.beginPath();g.arc(cx,cx,r*0.86,a0,a1);g.stroke();
  }
  g.globalAlpha=1;
  SUP_AURA.set(sz,cv2);return cv2;
}
function drawUnit(u,x,y,ghost){
  const c=C[u.cls],L=c.look,now=performance.now()/1000,schc=SCH[c.s].c,ur=u.rar||"C",rarc=u.minion?"#6ee7ff":(RAR[ur]?RAR[ur].c:"#fff0a6"),sup=!u.minion&&c.tier>=2&&(ur==="S"||c.tier===5),leg=!u.minion&&c.tier>=2&&(ur==="L"||sup);
  if(!ghost&&u.shakeT>0)x+=Math.sin(now*68)*6*(u.shakeT/0.28);
  ctx.globalAlpha=ghost?0.9:1;
  const base=y+fh*0.36;
  ctx.beginPath();ctx.ellipse(x,base,cw*0.36,fh*0.12,0,0,7);ctx.fillStyle="#0008";ctx.fill();
  ctx.beginPath();ctx.ellipse(x,base-2,cw*(u.minion?0.28:0.34),fh*(u.minion?0.09:0.11),0,0,7);ctx.fillStyle=rarc+"44";ctx.fill();ctx.lineWidth=u.minion?2:2.4;ctx.strokeStyle=rarc;ctx.stroke();
  if(u.minion){
    const mcol=schc,bob=Math.sin(now*4+u.col)*2;
    // Anel/brilho da cor da escola do invocador por baixo
    ctx.save();
    ctx.globalAlpha=0.45+0.18*Math.sin(now*4.5+u.col);
    const mgr=ctx.createRadialGradient(x,base-2,cw*0.04,x,base-2,cw*0.36);
    mgr.addColorStop(0,mcol+"aa");mgr.addColorStop(0.65,mcol+"44");mgr.addColorStop(1,mcol+"00");
    ctx.fillStyle=mgr;ctx.beginPath();ctx.ellipse(x,base-2,cw*0.36,fh*0.13,0,0,7);ctx.fill();
    ctx.globalAlpha=0.85;ctx.strokeStyle=mcol;ctx.lineWidth=2;ctx.setLineDash([4,3]);
    ctx.beginPath();ctx.ellipse(x,base-2,cw*0.30,fh*0.10,0,0,7);ctx.stroke();ctx.setLineDash([]);
    ctx.restore();
    const mim=MIMG[u.mKind];
    if(mim){
      // Escala ~75% de um herói nível 1 (1.12 * 0.75 = 0.84) + aparência levemente translúcida
      const hpx=fh*0.84*(1+u.pop*0.2),art=artCanvas("m_"+u.mKind+"_"+C[u.cls].s,mim,hpx*dpr,mcol),aw=art.width/dpr,ah=art.height/dpr,pd=art.pad/dpr;
      const p=u.atk>0?1-u.atk/0.3:-1,sw=p>=0?Math.sin(p*Math.PI):0,lunge=u.mKind==="torreta"?0:-sw*fh*0.14;
      ctx.save();ctx.globalAlpha=0.84;ctx.translate(x,base+lunge+bob*0.4+pd*0.35);ctx.scale(u.face||1,1);
      ctx.drawImage(art,-aw/2,-ah+pd,aw,ah);
      ctx.restore();
    }else{
      const szm=fh*0.72*(1+u.pop*0.2),col=(u.mKind==="lobo"||u.mKind==="broto")?"#86d957":u.mKind==="esqueleto"?"#c06bd9":"#8fd3ff";
      ctx.save();ctx.globalAlpha=0.85;ctx.translate(x,base-fh*0.3+bob);
      ctx.fillStyle=col+"cc";ctx.strokeStyle=mcol;ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(0,0,szm*0.34,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle="#141b18";ctx.font=`700 ${Math.max(12,szm*0.38)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(u.mKind==="lobo"?"🐺":u.mKind==="esqueleto"?"☠":u.mKind==="broto"?"🌱":"⚡",0,1);
      ctx.restore();
    }
    if(u.hp<u.mhp){const bw=cw*0.48,bx=x-bw/2,by=y-fh*0.58;rr(bx-1,by-1,bw+2,5,2.5);ctx.fillStyle="#000b";ctx.fill();rr(bx,by,bw*Math.max(0,u.hp/u.mhp),3,1.5);ctx.fillStyle=mcol;ctx.fill()}
    ctx.globalAlpha=1;return;
  }
  ctx.beginPath();ctx.ellipse(x,base-2,cw*0.28,fh*0.085,0,0,7);ctx.lineWidth=1.2;ctx.strokeStyle=schc;ctx.stroke();
  if((c.tier>=3||leg)&&!u.down){ctx.globalAlpha*=0.4+0.25*Math.sin(now*3+u.col);ctx.beginPath();ctx.ellipse(x,base-2,cw*0.42,fh*0.15,0,0,7);ctx.lineWidth=sup?3.2:leg?2.8:2.4;ctx.strokeStyle=sup?`hsl(${(now*90+u.col*45)%360} 92% 76%)`:leg?"#ffb83d":rarc;ctx.stroke();ctx.globalAlpha=ghost?0.9:1}
  if(sup&&!u.down){
    const pulse=0.92+0.12*Math.sin(now*Math.PI*2/1.5+u.col),rad=fh*0.86,ac=getSupAura(rad*dpr),dw=rad*2*pulse;
    ctx.save();ctx.translate(x,base-fh*0.48);ctx.rotate(now*0.75);ctx.globalAlpha=(ghost?0.8:1)*(0.78+0.18*Math.sin(now*Math.PI*2/1.5));
    ctx.drawImage(ac,-dw/2,-dw/2,dw,dw);ctx.restore();ctx.globalAlpha=ghost?0.9:1;
  }else if(leg&&!u.down){ctx.globalAlpha=(ghost?0.9:1)*(0.45+0.2*Math.sin(now*3.5+u.col));const gr=ctx.createRadialGradient(x,base-fh*0.48,fh*0.05,x,base-fh*0.48,fh*0.72);gr.addColorStop(0,"#ffb83daa");gr.addColorStop(0.6,"#ffe27a44");gr.addColorStop(1,"#ffb83d00");ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,base-fh*0.48,fh*0.72,0,7);ctx.fill();ctx.globalAlpha=ghost?0.9:1}
  const sz=fh*1.32*(1+u.pop*0.2),im=artSrc(c,ur);
  if(im){
    const ar=ur==="S"?"L":ur,own=!!((c.tier>=2&&c.tier<5&&IMG[c.id+"_"+ar])||IMG[c.id]);
    const hpx=fh*(1.12+0.07*(c.tier-1))*(1+u.pop*0.2),glow=sup?"#fff4b8":leg?"#ffb83d":(c.tier>=2&&!(c.tier>=4&&own)?rarc:""),art=artCanvas(artKey(c,ur),im,hpx*dpr,glow),aw=art.width/dpr,ah=art.height/dpr,pd=art.pad/dpr;
    if(u.down){ctx.save();ctx.translate(x,base-fh*0.1);ctx.rotate(-1.4);ctx.globalAlpha=0.5;ctx.filter="grayscale(1)";ctx.drawImage(art,-aw/2,-ah+pd,aw,ah);ctx.restore();ctx.filter="none";ctx.globalAlpha=1;ctx.fillStyle="#ffffffcc";ctx.font=`700 ${fh*0.2}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.fillText("z",x+cw*0.2,y-fh*0.25+Math.sin(now*2)*3);return}
    const idle=Math.sin(now*2.2+u.col*1.7+u.r)*0.025,p=u.atk>0?1-u.atk/0.3:-1,sw=p>=0?Math.sin(p*Math.PI):0;
    const lunge=c.role==="V"?-sw*fh*0.2:0,lean=c.role==="V"?0:-sw*0.1;
    if(c.tier>=4&&!own&&!leg){ctx.globalAlpha=0.5+0.2*Math.sin(now*3);const gr=ctx.createRadialGradient(x,base-hpx*0.45,0,x,base-hpx*0.45,hpx*0.7);gr.addColorStop(0,rarc+"aa");gr.addColorStop(1,rarc+"00");ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,base-hpx*0.45,hpx*0.7,0,7);ctx.fill();ctx.globalAlpha=ghost?0.9:1}
    ctx.save();ctx.translate(x,base+lunge+pd*0.4);ctx.rotate(lean*(u.face||1));ctx.scale((u.face||1)*(1-idle*0.5),1+idle);
    ctx.drawImage(art,-aw/2,-ah+pd,aw,ah);
    if(sw>0.2&&c.role!=="V"){ctx.globalAlpha=sw*0.55;ctx.fillStyle=`hsl(${c.h2} 95% 72%)`;ctx.beginPath();ctx.arc(aw*0.3,-ah*0.62,hpx*0.14*sw,0,7);ctx.fill();ctx.globalAlpha=1}
    ctx.restore();
    if(c.tier>=4&&!own){ctx.strokeStyle="#ffe9a3";ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(x,base-hpx*1.02+Math.sin(now*2)*2,hpx*0.16,hpx*0.045,0,0,7);ctx.stroke()}
  }else{
  if(u.down){
    ctx.save();ctx.translate(x,base-fh*0.12);ctx.rotate(-1.35);ctx.globalAlpha=0.55;ctx.filter="grayscale(1)";
    ctx.drawImage(sprite(L,c.h,c.h2,sz,false,0),-sz/2,-sz*0.58,sz,sz);ctx.restore();ctx.filter="none";ctx.globalAlpha=1;
    ctx.fillStyle="#ffffffcc";ctx.font=`700 ${fh*0.2}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.fillText("z",x+cw*0.2,y-fh*0.25+Math.sin(now*2)*3);
    return;
  }
  const idle=Math.sin(now*2.2+u.col*1.7+u.r)*0.02;
  const p=u.atk>0?1-u.atk/0.3:-1,sw=p>=0?Math.sin(p*Math.PI):0,a=L.a;
  const melee=a==="machado"||a==="martelo"||a==="maca"||a==="espada"||a==="foice",jab=a==="punhos"||a==="adaga"||a==="lanca",cast=a==="cajado"||a==="orbe"||a==="livro";
  const lunge=c.role==="V"?-sw*fh*0.18:0;
  ctx.save();ctx.translate(x,base+lunge);ctx.scale(u.face||1,1);
  const bh=sz*(1+idle);
  ctx.drawImage(sprite(L,c.h,c.h2,sz,false,1),-sz/2,-0.92*bh+sz*0.02,sz,bh);
  const hx=0.22*sz,hy=-0.24*sz-idle*sz*0.5;
  let ang=Math.sin(now*2+u.col)*0.04,ax=0;
  if(p>=0){if(melee)ang=sw*1.15-Math.sin(p*Math.PI*2)*0.3;else if(cast)ang=-sw*0.5;else if(jab)ax=sw*sz*0.15;else{ang=-sw*0.14;ax=-sw*sz*0.05}}
  ctx.translate(hx+ax,hy);ctx.rotate(ang);ctx.translate(-hx,-hy);
  ctx.drawImage(sprite(L,c.h,c.h2,sz,false,2),-sz/2,-sz*0.92-idle*sz*0.5,sz,sz);
  if(cast&&sw>0.2){ctx.globalAlpha=sw*0.6;ctx.fillStyle=`hsl(${c.h2} 90% 70%)`;ctx.beginPath();ctx.arc(hx,hy-(a==="cajado"?0.4:0.17)*sz,sz*0.13*sw,0,7);ctx.fill()}
  ctx.restore();
  }
  ctx.globalAlpha=ghost?0.9:1;
  if(u.stun>0){ctx.fillStyle="#ffe55c";for(let i=0;i<3;i++){const a2=now*6+i*2.094;ctx.beginPath();ctx.arc(x+Math.cos(a2)*cw*0.22,y-fh*0.62+Math.sin(a2)*fh*0.06,2.5,0,7);ctx.fill()}}
  if(G.gritoT>0){ctx.strokeStyle="#9fd3ff99";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-fh*0.1,fh*0.5,0,7);ctx.stroke()}
  // marca ✦ sobre o herói Supremo
  if(sup&&!u.down){
    const sy=y-fh*0.92+Math.sin(now*Math.PI*2/1.5)*2.5;
    ctx.font=`700 ${Math.max(13,fh*0.27)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.lineWidth=3;ctx.strokeStyle="#5c3800cc";ctx.strokeText("✦",x,sy);
    ctx.fillStyle="#fff7cc";ctx.fillText("✦",x,sy);
    ctx.textBaseline="alphabetic";
  }
  // gemas de nível
  const n=c.tier,gs=Math.max(3.5,fh*0.07);
  for(let i=0;i<n;i++){const gx=x+(i-(n-1)/2)*gs*2.3,gy=base+fh*0.06;ctx.beginPath();ctx.moveTo(gx,gy-gs);ctx.lineTo(gx+gs,gy);ctx.lineTo(gx,gy+gs);ctx.lineTo(gx-gs,gy);ctx.closePath();ctx.fillStyle=rarc;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle="#141b18";ctx.stroke()}
  if(u.hp<u.mhp&&!ghost){const bw=cw*0.6,bx=x-bw/2,by=y-fh*0.78;rr(bx-1,by-1,bw+2,6,3);ctx.fillStyle="#000b";ctx.fill();rr(bx,by,bw*Math.max(0,u.hp/u.mhp),4,2);ctx.fillStyle=u.hp/u.mhp>0.5?"#7bd957":u.hp/u.mhp>0.25?"#f2c14e":"#e0604a";ctx.fill()}
  ctx.globalAlpha=1;
}
function drawEnemy(e,now,reachCol){
  const s=sc(e.y),x=SX(e.x,e.y),y=SY(e.y),p=e.lk.split(","),sz=fh*1.18*e.sz*s;
  const feet=y+fh*0.32*s,moving=e.y<e.lim-0.01&&e.stunT<=0,bob=moving?Math.abs(Math.sin(e.walk))*sz*0.05:0,tilt=moving?Math.sin(e.walk)*0.08:0,lunge=e.fight>0?Math.sin(e.fight/0.25*Math.PI)*fh*0.15*s:0,k=e.hitT>0?1.1:1;
  ctx.beginPath();ctx.ellipse(x,feet+(e.fly?fh*0.25*s:0),sz*0.26,sz*0.07,0,0,7);ctx.fillStyle="#0007";ctx.fill();
  if(reachCol){
    const flyOff=e.fly?fh*0.25*s:0;
    ctx.save();
    ctx.fillStyle=reachCol;ctx.globalAlpha=RANGE_STYLE.enemyFillAlpha;
    ctx.beginPath();ctx.ellipse(x,feet-sz*0.44-flyOff,sz*0.34,sz*0.46,0,0,7);ctx.fill();
    ctx.strokeStyle=reachCol;ctx.globalAlpha=RANGE_STYLE.enemyStrokeAlpha;ctx.lineWidth=1.8;
    ctx.beginPath();ctx.ellipse(x,feet-sz*0.44-flyOff,sz*0.34,sz*0.46,0,0,7);ctx.stroke();
    ctx.restore();
  }
  if(e.slowT>0){ctx.fillStyle="#bfeaff66";ctx.beginPath();ctx.ellipse(x,feet,sz*0.32,sz*0.1,0,0,7);ctx.fill()}
  if(e.shatter>0){ctx.strokeStyle="#9eeeff";ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(x,feet,sz*0.38,sz*0.13,0,0,7);ctx.stroke()}
  if(e.eclipseT>0){ctx.strokeStyle="#e8a8ff";ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(x,feet,sz*0.4,sz*0.14,0,0,7);ctx.stroke()}
  if(e.weakT>0){ctx.strokeStyle="#b98cff";ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.lineDashOffset=now*20;ctx.beginPath();ctx.ellipse(x,feet,sz*0.36,sz*0.12,0,0,7);ctx.stroke();ctx.setLineDash([])}
  if(e.healK){ctx.strokeStyle=`rgb(123 255 176 / ${0.35+0.25*Math.sin(now*5)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,feet,sz*0.42,sz*0.14,0,0,7);ctx.stroke()}
  const ek=e.k==="boss"?bossFor(G.wave)[0]:EART[e.k],eim=IMG[ek]||IMG[EART[e.k]];
  const anPack=ENEMY_ANIM[ek];
  const activeAn=anPack?((e.animSt==="atk"&&anPack.atk&&anPack.atk.ready)?anPack.atk:(anPack.walk&&anPack.walk.ready?anPack.walk:null)):null;
  ctx.save();
  if(activeAn){
    const flyOff=e.fly?fh*0.25*s+Math.sin(now*6+e.x)*3:0;
    ctx.translate(x,feet-flyOff);
    ctx.scale(k,k);
    const meta=activeAn.meta,nFr=meta.frames.length;
    const fi=e.animSt==="atk"
      ?Math.min(nFr-1,Math.max(0,Math.floor((e.animT||0)*meta.fps)))
      :(moving?(Math.floor((e.animT||0)*meta.fps)%nFr):0);
    const fr=meta.frames[fi]||meta.frames[0],piv=meta.pivot||{x:fr.w/2,y:fr.h};
    const scA=(sz*1.08)/meta.frameH;
    const dw=fr.w*scA,dh=fr.h*scA;
    if(e.hitT>0)ctx.filter="brightness(2.2) saturate(0.2)";
    ctx.drawImage(activeAn.img,fr.x,fr.y,fr.w,fr.h,-piv.x*scA,-piv.y*scA,dw,dh);
    if(e.hitT>0)ctx.filter="none";
  }else{
    ctx.translate(x,feet-bob+lunge-(e.fly?fh*0.25*s+Math.sin(now*6+e.x)*3:0));ctx.rotate(tilt);ctx.scale(k,k);
    if(e.fly&&!IMG.e_f){const fl=Math.sin(now*14+e.x)*0.5;ctx.fillStyle="#3a2a4a";ctx.strokeStyle="#141b18";ctx.lineWidth=1.5;for(const sd of[-1,1]){ctx.beginPath();ctx.moveTo(sd*sz*0.08,-sz*0.45);ctx.lineTo(sd*sz*0.48,-sz*(0.7+fl*0.2));ctx.lineTo(sd*sz*0.36,-sz*0.4);ctx.lineTo(sd*sz*0.44,-sz*0.3);ctx.closePath();ctx.fill();ctx.stroke()}}
    if(eim){const hpx=sz*0.95,tint=IMG[ek]?"":(e.k==="s"?"hue-rotate(200deg)":e.k==="h"?"hue-rotate(60deg) brightness(1.15)":e.k==="l"?"hue-rotate(-40deg)":""),art=artCanvas(ek,eim,hpx*dpr,e.boss?"#ff3b2a":"",tint),aw=art.width/dpr,ah=art.height/dpr,pd=art.pad/dpr;ctx.drawImage(art,-aw/2,-ah+pd,aw,ah)}
    else ctx.drawImage(sprite({r:p[0],c:p[1],a:p[2],b:false,t:e.boss?3:1},e.eh,e.boss?45:0,sz,true,0),-sz/2,-sz*0.92,sz,sz);
    if(e.shield&&!eim){const sr=sz*0.16;ctx.beginPath();ctx.moveTo(-sr,-sz*0.42);ctx.lineTo(sr,-sz*0.42);ctx.lineTo(sr,-sz*0.2);ctx.lineTo(0,-sz*0.08);ctx.lineTo(-sr,-sz*0.2);ctx.closePath();ctx.fillStyle="#c9d1d6";ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle="#141b18";ctx.stroke();ctx.fillStyle="#5a7fb0";ctx.fillRect(-sr*0.2,-sz*0.4,sr*0.4,sz*0.28)}
  }
  ctx.restore();
  if(e.stunT>0){ctx.fillStyle="#ffe55c";for(let i=0;i<3;i++){const a=now*6+i*2.094;ctx.beginPath();ctx.arc(x+Math.cos(a)*sz*0.2,feet-sz*0.95+Math.sin(a)*sz*0.05,2.4,0,7);ctx.fill()}}
  if(e.hp<e.max||e.boss){const bw=sz*(e.boss?0.8:0.5),by=feet-sz*(e.boss?1.02:0.98)-(e.fly?fh*0.25*s:0);rr(x-bw/2-1,by-1,bw+2,5,2.5);ctx.fillStyle="#000b";ctx.fill();rr(x-bw/2,by,bw*Math.max(0,e.hp/e.max),3,1.5);ctx.fillStyle=e.boss?"#e4b548":"#e0604a";ctx.fill()}
  // Ícones de status flutuando sobre o inimigo (até 3 lado a lado, balanço leve; MARCA gira lentamente)
  const stKeys=[];
  if(e.markT>0)stKeys.push("st_mark");
  if(e.stunT>0)stKeys.push("st_stun");
  if(e.burnT>0)stKeys.push("st_burn");
  if(e.slowT>0)stKeys.push(e.slowF>=0.45?"st_frost":"st_slow");
  if(e.poisT>0)stKeys.push("st_poison");
  if(e.weakT>0)stKeys.push("st_weaken");
  if(e.lumenT>0)stKeys.push("st_lumen");
  if(e.umbraT>0)stKeys.push("st_umbra");
  const stSpr=stKeys.filter(k=>FXIMG[k]).slice(0,3);
  if(stSpr.length){
    const my=feet-sz*(e.boss?1.18:1.14)-(e.fly?fh*0.25*s:0),isz=Math.max(14,sz*0.28);
    ctx.save();ctx.globalCompositeOperation="lighter";
    for(let idx=0;idx<stSpr.length;idx++){
      const k=stSpr[idx],im=FXIMG[k],mx=x+(idx-(stSpr.length-1)/2)*(isz*1.08),bobS=Math.sin(now*4.2+e.x*2+idx*1.7)*2;
      ctx.save();ctx.translate(mx,my+bobS);
      if(k==="st_mark")ctx.rotate(now*1.4);
      const kk=isz/Math.max(im.width,im.height),sw=im.width*kk,sh=im.height*kk;
      ctx.drawImage(im,-sw/2,-sh/2,sw,sh);
      ctx.restore();
    }
    ctx.restore();
  }else{
    const mkIcos=[];
    if(e.lumenT>0)mkIcos.push(["☀","#ffe27a"]);
    if(e.umbraT>0)mkIcos.push(["☾","#c98dff"]);
    if(e.markT>0)mkIcos.push(["⌖","#ff9ee0"]);
    if(mkIcos.length){
      const my=feet-sz*(e.boss?1.15:1.1)-(e.fly?fh*0.25*s:0),fs=Math.max(10,sz*0.2);
      ctx.font=`700 ${fs}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
      mkIcos.forEach((it,idx)=>{
        const mx=x+(idx-(mkIcos.length-1)/2)*(fs*1.05);
        ctx.beginPath();ctx.arc(mx,my,fs*0.58,0,7);ctx.fillStyle="#0b120fcc";ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=it[1];ctx.stroke();
        ctx.fillStyle=it[1];ctx.fillText(it[0],mx,my+0.5);
      });
      ctx.textBaseline="alphabetic";
    }
  }
}
function drawShot(s){
  if(drawShotSprite(s))return;
  const x=SX(s.x,s.y),y=SY(s.y),tx=SX(s.t.x,s.t.y),ty=SY(s.t.y),ang=Math.atan2(ty-y,tx-x),k=(0.8+(s.big-1)*0.15)*fh/70*sc(s.y);
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(k,k);const U=60;
  if(s.sup){
    const tg=ctx.createLinearGradient(-U*0.75,0,0,0);
    tg.addColorStop(0,"rgba(255,184,61,0)");tg.addColorStop(0.55,"rgba(255,226,122,0.55)");tg.addColorStop(1,"rgba(255,253,225,0.95)");
    ctx.strokeStyle=tg;ctx.lineWidth=U*0.14;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(-U*0.72,0);ctx.lineTo(0,0);ctx.stroke();
    ctx.shadowColor="#ffe27a";ctx.shadowBlur=12;
  }else if(s.el!=="plain"){ctx.shadowColor=s.col;ctx.shadowBlur=8}
  if(s.form==="arrow"){const L=U*0.42;ctx.strokeStyle="#c9a66b";ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-L/2,0);ctx.lineTo(L/2,0);ctx.stroke();ctx.fillStyle=s.el==="plain"?"#dfe6ea":s.col;ctx.beginPath();ctx.moveTo(L/2+U*0.1,0);ctx.lineTo(L/2-U*0.03,-U*0.06);ctx.lineTo(L/2-U*0.03,U*0.06);ctx.closePath();ctx.fill();ctx.strokeStyle="#ece2c6";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-L/2,0);ctx.lineTo(-L/2-U*0.07,-U*0.05);ctx.moveTo(-L/2,0);ctx.lineTo(-L/2-U*0.07,U*0.05);ctx.stroke()}
  else if(s.el==="ice"){ctx.fillStyle="#a8e4ff";ctx.beginPath();ctx.moveTo(U*0.17,0);ctx.lineTo(0,-U*0.07);ctx.lineTo(-U*0.12,0);ctx.lineTo(0,U*0.07);ctx.closePath();ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=1;ctx.stroke()}
  else if(s.el==="bolt"){ctx.strokeStyle="#ffe55c";ctx.lineWidth=3;ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(U*0.14,0);for(let i=1;i<=4;i++)ctx.lineTo(U*(0.14-i*0.11),(i%2?1:-1)*U*0.1*Math.random());ctx.stroke()}
  else{const R=U*(s.el==="fire"?0.12:0.09);ctx.fillStyle=s.col;if(s.el==="fire"){ctx.beginPath();ctx.moveTo(-R*0.5,-R*0.85);ctx.lineTo(-R*2.8,0);ctx.lineTo(-R*0.5,R*0.85);ctx.closePath();ctx.fill()}ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle=s.el==="fire"?"#fff2b0":"#fff";ctx.beginPath();ctx.arc(R*0.2,0,R*0.45,0,7);ctx.fill()}
  ctx.restore();
}
const P2=(x,y)=>[SX(x,y),SY(y)];
function cellOf(px,py){if(py<eH||py>=eH+FROWS*fh)return null;const c=Math.floor(px/cw),r=Math.floor((py-eH)/fh);if(c<0||c>=LANES||r<0||r>=FROWS)return null;return[c,r]}
const cellC=(c,r)=>[c*cw+cw/2,eH+r*fh+fh/2];
// Estilo editável do indicador de alcance (cores e opacidades)
const RANGE_STYLE={
  fillAlpha:0.16,        // preenchimento da faixa principal (cor da escola)
  adjFillAlpha:0.11,     // preenchimento das colunas adjacentes
  strokeAlpha:0.74,      // contorno tracejado da faixa de alcance
  dash:[7,5],            // padrão do tracejado [traço, espaço]
  dashSpeed:24,          // velocidade da animação do tracejado (px/s; desligada em Efeitos = Baixo)
  lineWidth:1.8,         // espessura do contorno tracejado
  enemyFillAlpha:0.14,   // halo leve nos inimigos dentro do alcance
  enemyStrokeAlpha:0.85, // contorno leve nos inimigos dentro do alcance
  auraColor:"#63e68a",   // SUP: cor verde das casas atingidas pela AURA
  auraFillAlpha:0.22,
  auraStrokeAlpha:0.85,
  trapColor:"#ffb84d",   // ARM: cor das casas onde pode plantar armadilhas
  trapFillAlpha:0.20,
  trapStrokeAlpha:0.86,
  summonColor:"#6ee7ff", // INV: cor da casa onde o lacaio pode surgir
  summonFillAlpha:0.22,
  summonStrokeAlpha:0.88
};
function auraCells(unit,col,row){
  if(unit.minion)return[];
  const c=C[unit.cls],ab=ABIL[unit.cls],out=[];
  if(ab&&(ab.globalDmg||ab.globalSpd||ab.globalDr||ab.globalHeal)){
    for(let r=0;r<FROWS;r++)for(let l=0;l<LANES;l++)if(!(G.blocked&&G.blocked.has(l)))out.push([l,r]);
    return out;
  }
  if(ab&&(ab.auraSpd||ab.auraDmg||ab.auraDr||ab.auraSlow||ab.auraHeal)){
    for(const[dc,dr]of[[-1,0],[1,0],[0,-1],[0,1]]){
      const nc=col+dc,nr=row+dr;
      if(nc>=0&&nc<LANES&&nr>=0&&nr<FROWS&&!(G.blocked&&G.blocked.has(nc)))out.push([nc,nr]);
    }
    return out;
  }
  if(c&&(c.role==="SUPP"||(c.fxm&&c.fxm.buff))){
    for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
      if(!dc&&!dr)continue;
      const nc=col+dc,nr=row+dr;
      if(nc>=0&&nc<LANES&&nr>=0&&nr<FROWS&&!(G.blocked&&G.blocked.has(nc)))out.push([nc,nr]);
    }
  }
  return out;
}
function trapSpots(unit,col){
  if(unit.minion)return[];
  const ab=ABIL[unit.cls];if(!ab||!ab.trap)return[];
  const max=ab.trapMax||2,out=[];
  for(let i=0;i<max;i++)out.push({col,y:EROWS-0.95-i*1.55,kind:ab.trap});
  return out;
}
function summonCells(unit,col,row,pv){
  if(unit.minion)return[];
  const ab=ABIL[unit.cls];if(!ab||!ab.minion)return[];
  const free=[];
  for(let r=0;r<FROWS;r++)for(let l=0;l<LANES;l++){
    if(G.blocked&&G.blocked.has(l))continue;
    if(l===col&&r===row)continue;
    const occ=unitAt(l,r);
    if(occ){
      if(pv.mode==="move"&&occ===pv.src){}
      else if(pv.mode==="fuse"&&(occ===pv.src||(occ.minion&&(occ.owner===pv.src||occ.owner===pv.target)))){}
      else continue;
    }
    free.push([l,r]);
  }
  if(!free.length)return[];
  free.sort((a,b)=>(Math.abs(a[0]-col)+Math.abs(a[1]-row))-(Math.abs(b[0]-col)+Math.abs(b[1]-row)));
  const minD=Math.abs(free[0][0]-col)+Math.abs(free[0][1]-row);
  return free.filter(p=>Math.abs(p[0]-col)+Math.abs(p[1]-row)===minD);
}
function activeReachPreview(){
  if(!G||G.over)return null;
  let pv=null;
  if(drag&&drag.moved&&G.units.includes(drag.u)){
    const cc=cellOf(drag.px,drag.py);
    if(cc&&!(G.blocked&&G.blocked.has(cc[0]))){
      const t=unitAt(cc[0],cc[1]);
      if(t&&t!==drag.u){
        if(t.minion)pv={unit:drag.u,col:drag.u.col,row:drag.u.r,mode:"drag",src:drag.u,target:null};
        else{
          const fz=fusionOf(drag.u,t);
          if(!fz.err&&fz.id)pv={unit:{cls:fz.id,col:cc[0],r:cc[1],minion:false},col:cc[0],row:cc[1],mode:"fuse",src:drag.u,target:t};
          else pv={unit:drag.u,col:cc[0],row:cc[1],mode:"swap",src:drag.u,target:t};
        }
      }else pv={unit:drag.u,col:cc[0],row:cc[1],mode:"move",src:drag.u,target:null};
    }else pv={unit:drag.u,col:drag.u.col,row:drag.u.r,mode:"drag",src:drag.u,target:null};
  }else if(sel&&G.units.includes(sel)){
    pv={unit:sel,col:sel.col,row:sel.r,mode:"sel",src:sel,target:null};
  }
  if(!pv)return null;
  const c=C[pv.unit.cls];
  pv.colHex=(c&&SCH[c.s])?SCH[c.s].c:"#ffe9a3";
  pv.bands=reachCells(pv.unit,pv.col,pv.row);
  return pv;
}
function traceBandPath(col,yA,yB,hw){
  const ys=[yA],step=0.5;
  if(yA<EROWS){
    const endE=Math.min(EROWS,yB);
    for(let y=Math.floor(yA/step+1)*step;y<endE-1e-4;y+=step)ys.push(y);
    if(yB>EROWS)ys.push(EROWS);
  }
  if(yB>yA+1e-4)ys.push(yB);
  ctx.beginPath();
  for(let i=0;i<ys.length;i++){const y=ys[i],X=SX(col-hw,y),Y=SY(y);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}
  for(let i=ys.length-1;i>=0;i--){const y=ys[i];ctx.lineTo(SX(col+hw,y),SY(y))}
  ctx.closePath();
}
function drawReachOverlay(pv,now){
  if(!pv)return;
  const animDash=FXQ!==FXQ_CFG.baixo&&RANGE_STYLE.dashSpeed>0;
  const dashOff=animDash?-now*RANGE_STYLE.dashSpeed:0;
  ctx.save();
  // 1) Faixas de alcance no campo (cor da escola + tracejado animado)
  for(const b of pv.bands){
    const yA=Math.max(0,b.yMin),yB=Math.min(WALLY,b.yMax);
    if(yB<=yA+0.02)continue;
    traceBandPath(b.col,yA,yB,0.44);
    ctx.fillStyle=pv.colHex;
    ctx.globalAlpha=b.prio===0?RANGE_STYLE.fillAlpha:RANGE_STYLE.adjFillAlpha;
    ctx.fill();
    ctx.strokeStyle=pv.colHex;
    ctx.globalAlpha=b.prio===0?RANGE_STYLE.strokeAlpha:RANGE_STYLE.strokeAlpha*0.78;
    ctx.lineWidth=RANGE_STYLE.lineWidth;
    ctx.setLineDash(RANGE_STYLE.dash);
    ctx.lineDashOffset=dashOff;
    ctx.stroke();
  }
  // 2) Extra SUP: casas atingidas pela AURA (verde)
  const aCells=auraCells(pv.unit,pv.col,pv.row);
  let auraSet=null;
  if(aCells.length){
    auraSet=new Set();
    for(const[ac,ar]of aCells){
      auraSet.add(ac+","+ar);
      const[cx2,cy2]=cellC(ac,ar);
      rr(cx2-cw/2+4,cy2-fh/2+4,cw-8,fh-8,8);
      ctx.fillStyle=RANGE_STYLE.auraColor;ctx.globalAlpha=RANGE_STYLE.auraFillAlpha;ctx.fill();
      ctx.strokeStyle=RANGE_STYLE.auraColor;ctx.globalAlpha=RANGE_STYLE.auraStrokeAlpha;ctx.lineWidth=2;
      ctx.setLineDash(RANGE_STYLE.dash);ctx.lineDashOffset=dashOff;ctx.stroke();
    }
  }
  // 3) Extra ARM: casas onde pode plantar armadilhas
  const tSpots=trapSpots(pv.unit,pv.col);
  if(tSpots.length){
    for(const ts of tSpots){
      const yA=Math.max(0,ts.y-0.46),yB=Math.min(EROWS,ts.y+0.46);
      traceBandPath(ts.col,yA,yB,0.38);
      ctx.fillStyle=RANGE_STYLE.trapColor;ctx.globalAlpha=RANGE_STYLE.trapFillAlpha;ctx.fill();
      ctx.strokeStyle=RANGE_STYLE.trapColor;ctx.globalAlpha=RANGE_STYLE.trapStrokeAlpha;ctx.lineWidth=1.8;
      ctx.setLineDash(RANGE_STYLE.dash);ctx.lineDashOffset=dashOff;ctx.stroke();
      const[tx,ty]=P2(ts.col,ts.y),r=Math.max(10,cw*0.2*sc(ts.y));
      ctx.setLineDash([]);ctx.globalAlpha=0.85;ctx.fillStyle=RANGE_STYLE.trapColor;
      ctx.font=`700 ${r}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(ts.kind==="mina_gelo"?"❄":ts.kind==="poca"?"☣":ts.kind==="runa"?"⚡":"▲",tx,ty);
    }
    ctx.textBaseline="alphabetic";
  }
  // 4) Extra INV: casa(s) onde o lacaio pode surgir
  const sCells=summonCells(pv.unit,pv.col,pv.row,pv);
  if(sCells.length){
    for(let i=0;i<sCells.length;i++){
      const[sc2,sr2]=sCells[i],[cx2,cy2]=cellC(sc2,sr2);
      const pad=auraSet&&auraSet.has(sc2+","+sr2)?7:4;
      const kAlpha=i===0?1:0.55;
      rr(cx2-cw/2+pad,cy2-fh/2+pad,cw-pad*2,fh-pad*2,8);
      ctx.fillStyle=RANGE_STYLE.summonColor;ctx.globalAlpha=RANGE_STYLE.summonFillAlpha*kAlpha;ctx.fill();
      ctx.strokeStyle=RANGE_STYLE.summonColor;ctx.globalAlpha=RANGE_STYLE.summonStrokeAlpha*kAlpha;ctx.lineWidth=2;
      ctx.setLineDash(RANGE_STYLE.dash);ctx.lineDashOffset=dashOff;ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  ctx.restore();
}
function draw(){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(G.godFx){
    const gf=G.godFx,p=1-gf.t/gf.max,zm=1+0.06*Math.sin(p*Math.PI);
    ctx.translate(W/2,H/2);ctx.scale(zm,zm);ctx.translate(-W/2,-H/2);
  }
  if(G.shake>0&&FXQ.shake>0)ctx.translate((Math.random()-.5)*8*FXQ.shake*G.shake/0.35,(Math.random()-.5)*8*FXQ.shake*G.shake/0.35);
  if(bg)ctx.drawImage(bg,0,0,W,H);else ctx.clearRect(0,0,W,H);
  const now=performance.now()/1000,th=TH[G.bgTh||G.ph.th];
  for(const d of G.decals){const[x,y]=P2(d.x,d.y),s=sc(d.y);ctx.globalAlpha=Math.min(1,d.t)*0.5;ctx.fillStyle=d.el==="fire"?"#140d08":d.el==="ice"?"#d4f1ff":"#4f8f35";ctx.beginPath();ctx.ellipse(x,y,d.r*cw*s,d.r*fh*0.4*s,0,0,7);ctx.fill()}
  ctx.globalAlpha=1;
  // armadilhas (ARM)
  for(const tr of G.traps){
    const[x,y]=P2(tr.col,tr.y),s=sc(tr.y);
    const tim=FXIMG[trapFxKey(tr)];
    if(tim){drawTrapSprite(tr,tim,x,y,s,now);continue}
    const r=cw*0.28*s*(1+tr.pop*0.25);
    const col=tr.kind==="mina_gelo"?"#9eeeff":tr.kind==="poca"?"#86d957":tr.kind==="runa"?"#ffe55c":(tr.sch==="F"?"#ff8a3c":"#c06bd9");
    ctx.fillStyle=col+"44";ctx.strokeStyle=col;ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,r,r*0.48,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=col;ctx.font=`700 ${Math.max(10,r*0.9)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(tr.kind==="mina_gelo"?"❄":tr.kind==="poca"?"☣":tr.kind==="runa"?"⚡":"▲",x,y);
    ctx.textBaseline="alphabetic";
  }
  // prévia da próxima onda
  if(!G.inWave&&G.next){const pv=preview(G.next);ctx.font=`700 ${Math.max(12,fh*0.2)}px "Alegreya Sans",sans-serif`;ctx.textAlign="left";ctx.textBaseline="middle";
    for(let c=0;c<LANES;c++){const o=pv[c];if(!o.n)continue;const y=SY(0.5),x=SX(c,0.5),hot=o.n>=Math.max(4,G.next.list.length*0.3);
      const lab="×"+o.n,w=fh*0.36+ctx.measureText(lab).width+12;rr(x-w/2,y-fh*0.2,w,fh*0.4,fh*0.2);ctx.fillStyle=hot?"#5a1d0ecc":"#000b";ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=o.top==="boss"?"#ffb83d":hot?"#ff7a5c":"#ffffff55";ctx.stroke();
      const k=o.top,F=FOES[G.ph.th],lk=k==="g"?F.g:(k==="r"||k==="m")?F.r:k==="b"?F.b:k==="boss"?F.boss:XL[k],pp=lk[0].split(",");
      const isz=fh*0.42,pk=k==="boss"?bossFor(G.wave)[0]:EART[k],pim=IMG[pk]||IMG[EART[k]];if(pim){const a2=artCanvas("pv"+pk,pim,isz*0.9*dpr,"",""),aw=a2.width/dpr,ah=a2.height/dpr;ctx.drawImage(a2,x-w/2+4+(isz-aw)/2,y-ah/2,aw,ah)}else ctx.drawImage(sprite({r:pp[0],c:pp[1],a:pp[2],b:false,t:1},lk[1],0,isz,true,0),x-w/2+2,y-isz*0.58,isz,isz);
      ctx.fillStyle="#fff";ctx.fillText(lab,x-w/2+fh*0.36+6,y+1)}
    ctx.textBaseline="alphabetic";
    if(G.next.pat!=="linha"){ctx.font=`700 ${Math.max(12,fh*0.19)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";const t="Próxima: "+PATN[G.next.pat];ctx.lineWidth=4;ctx.strokeStyle="#000c";ctx.strokeText(t,W/2,SY(1.5));ctx.fillStyle="#ffd24a";ctx.fillText(t,W/2,SY(1.5))}
  }
  const moving=drag&&drag.moved;
  const reachPv=activeReachPreview();
  if(reachPv)drawReachOverlay(reachPv,now);
  if(moving){for(const u of G.units){if(u===drag.u)continue;const ok=!fusionOf(drag.u,u).err,[x,y]=cellC(u.col,u.r);rr(x-cw/2+3,y-fh/2+3,cw-6,fh-6,8);ctx.lineWidth=2;ctx.strokeStyle=ok?"#e4b548":"#ffffff40";ctx.setLineDash(ok?[6,4]:[]);ctx.lineDashOffset=FXQ===FXQ_CFG.baixo?0:-now*14;ctx.stroke();ctx.setLineDash([])}}
  if(sel&&G.units.includes(sel)&&!moving){const[x,y]=cellC(sel.col,sel.r);rr(x-cw/2+2,y-fh/2+2,cw-4,fh-4,9);ctx.lineWidth=2.5;ctx.strokeStyle="#ffe9a3";ctx.stroke()}
  // entidades por profundidade
  const all=[];for(const e of G.enemies)all.push([e.y,e,0]);for(const u of G.units)if(!(moving&&drag.u===u))all.push([u.y,u,1]);
  all.sort((a,b)=>a[0]-b[0]);
  for(const it of all){if(it[2]){const[x,y]=cellC(it[1].col,it[1].r);drawUnit(it[1],x,y)}else{const e=it[1],inR=reachPv&&reachPv.bands.some(b=>enemyInReach(b,e));drawEnemy(e,now,inR?reachPv.colHex:null)}}
  if(G.mFade&&G.mFade.length){
    for(const mf of G.mFade){
      const al=Math.max(0,mf.t/mf.max),[fx,fy]=P2(mf.x,mf.y),mim=MIMG[mf.kind];
      ctx.save();ctx.globalAlpha=al*0.7;
      if(mim){const hpx=fh*0.84*(0.55+0.45*al),art=artCanvas("mf_"+mf.kind,mim,hpx*dpr,mf.col),aw=art.width/dpr,ah=art.height/dpr,pd=art.pad/dpr;ctx.drawImage(art,fx-aw/2,fy+fh*0.36-ah+pd-(1-al)*12,aw,ah)}
      ctx.strokeStyle=mf.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(fx,fy+fh*0.34,cw*0.34*(1.2-0.4*al),fh*0.11*(1.2-0.4*al),0,0,7);ctx.stroke();
      ctx.restore();
    }
  }
  for(const s of G.shots)drawShot(s);
  for(const a of G.arcs){ctx.globalAlpha=Math.min(1,a.t*6);
    if(a.beam){
      const[x,y]=P2(a.x,a.y),f=Math.max(0,Math.min(1,a.t/(a.max||0.75))),bw=cw*(0.55+0.55*(1-f));
      const bg2=ctx.createLinearGradient(x-bw/2,0,x+bw/2,0);
      bg2.addColorStop(0,"rgba(255,220,120,0)");bg2.addColorStop(0.32,`rgba(255,226,130,${0.55*f})`);bg2.addColorStop(0.5,`rgba(255,255,240,${0.95*f})`);bg2.addColorStop(0.68,`rgba(255,226,130,${0.55*f})`);bg2.addColorStop(1,"rgba(255,220,120,0)");
      ctx.fillStyle=bg2;ctx.fillRect(x-bw/2,0,bw,y+fh*0.2);
    }
    else if(a.glow){const[x,y]=P2(a.x,a.y),s=sc(a.y),rad=Math.max(10,a.r*fh*s*(1.25-0.4*(a.t/(a.max||0.65)))),al=Math.max(0,Math.min(1,a.t/(a.max||0.65)));const gr=ctx.createRadialGradient(x,y,2,x,y,rad);gr.addColorStop(0,`hsla(${a.h},95%,86%,${0.82*al})`);gr.addColorStop(0.45,`hsla(${a.h},90%,60%,${0.42*al})`);gr.addColorStop(1,`hsla(${a.h},90%,50%,0)`);ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,rad,0,7);ctx.fill()}
    else if(a.ring){const[x,y]=P2(a.x,a.y),s=sc(a.y);ctx.fillStyle=`hsl(${a.h} 85% 70% / .18)`;ctx.strokeStyle=`hsl(${a.h} 85% 75%)`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,Math.max(1,a.r*cw*s*(1-a.t*2)),Math.max(1,a.r*fh*0.55*s*(1-a.t*2)),0,0,7);ctx.fill();ctx.stroke()}
    else if(a.slash){const[x,y]=P2(a.x,a.y),s=sc(a.y);ctx.strokeStyle="#fff";ctx.lineCap="round";ctx.lineWidth=fh*0.06;ctx.beginPath();ctx.arc(x,y,fh*0.32*s,Math.PI*0.15,Math.PI*0.85);ctx.stroke()}
    else{ctx.strokeStyle="#fff7b0";ctx.shadowColor="#ffe55c";ctx.shadowBlur=8;ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.beginPath();const[x1,y1]=P2(a.x1,a.y1),[x2,y2]=P2(a.x2,a.y2);ctx.moveTo(x1,y1);for(let i=1;i<4;i++){const f=i/4;ctx.lineTo(x1+(x2-x1)*f+(Math.random()-.5)*cw*0.25,y1+(y2-y1)*f+(Math.random()-.5)*fh*0.25)}ctx.lineTo(x2,y2);ctx.stroke();ctx.shadowBlur=0}}
  ctx.globalAlpha=1;
  fxDraw();
  if(!th.light)ctx.globalCompositeOperation="lighter";
  for(const p of G.parts){
    const[x,y]=P2(p.x,p.y),pr=p.r*fh*sc(p.y);
    ctx.globalAlpha=Math.max(0,p.t/p.l);ctx.fillStyle=p.col;
    if(p.star){
      ctx.beginPath();ctx.moveTo(x,y-pr*1.6);ctx.lineTo(x+pr*0.45,y-pr*0.45);ctx.lineTo(x+pr*1.6,y);ctx.lineTo(x+pr*0.45,y+pr*0.45);ctx.lineTo(x,y+pr*1.6);ctx.lineTo(x-pr*0.45,y+pr*0.45);ctx.lineTo(x-pr*1.6,y);ctx.lineTo(x-pr*0.45,y-pr*0.45);ctx.closePath();ctx.fill();
    }else{ctx.beginPath();ctx.arc(x,y,pr,0,7);ctx.fill()}
  }
  ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
  {const[col,vx,vy,n]=th.amb;ctx.fillStyle=col;for(let i=0;i<n;i++){const sx0=(Math.sin(i*91.7)*0.5+0.5)*W,sy0=(Math.sin(i*47.3)*0.5+0.5)*eH;const x=((sx0+vx*now*22+Math.sin(now*0.4+i)*14)%W+W)%W,y=((sy0+vy*now*22+Math.cos(now*0.5+i*2)*10)%eH+eH)%eH;ctx.globalAlpha=0.3+0.3*Math.sin(now*2+i*1.7);ctx.beginPath();ctx.arc(x,y,1.2+(i%3)*0.6,0,7);ctx.fill()}}
  ctx.globalAlpha=1;
  // barra da muralha
  {const wy=eH+FROWS*fh,bw=W*0.56,bx=(W-bw)/2,by=wy+(H-wy)/2-6,ml=G.maxLives||100,f=Math.max(0,G.lives/ml);rr(bx-2,by-2,bw+4,16,8);ctx.fillStyle=G.wallT>0?"#5a1d0e":"#1b1f1c";ctx.fill();rr(bx,by,bw*f,12,6);ctx.fillStyle=f>0.5?"#7bd957":f>0.25?"#f2c14e":"#e0604a";ctx.fill();ctx.font=`700 11px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.fillStyle="#fff";ctx.fillText(ml===1?("Muralha "+Math.ceil(G.lives)+"/1"):("Muralha "+Math.ceil(G.lives)+"%"),W/2,by+10)}
  for(const f of G.floats){const[x,y]=P2(f.x,f.y);ctx.globalAlpha=Math.min(1,f.t*2);ctx.font=`700 ${Math.max(13,fh*0.24)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#000a";ctx.strokeText(f.txt,x,y);ctx.fillStyle=f.col;ctx.fillText(f.txt,x,y);ctx.globalAlpha=1}
  if(moving){
    const cc=cellOf(drag.px,drag.py),t=cc&&unitAt(cc[0],cc[1]);
    if(cc){
      const[x,y]=cellC(cc[0],cc[1]),blk=G.blocked&&G.blocked.has(cc[0]);
      const fz0=(t&&t!==drag.u)?fusionOf(drag.u,t):null;
      const lockedDrag=blk||(G.inWave&&(!t||(fz0&&fz0.err)))||(fz0&&(fz0.errKind==="level"||fz0.errKind==="realm"));
      rr(x-cw/2+1,y-fh/2+1,cw-2,fh-2,10);
      ctx.strokeStyle=lockedDrag?"#e0604a":(fz0&&!fz0.err)?"#e4b548":(t&&t!==drag.u)?"#9fd3ff":"#fff";
      ctx.lineWidth=3;ctx.stroke();
    }
    drawUnit(drag.u,drag.px,drag.py-fh*0.3,true);
    if(!t&&cc&&G.inWave&&!(G.blocked&&G.blocked.has(cc[0]))){
      const[cx2,cy2]=cellC(cc[0],cc[1]),nm="Reorganize na preparação";
      ctx.font=`700 ${Math.max(11,fh*0.18)}px "Alegreya Sans",sans-serif`;
      const w=ctx.measureText(nm).width+16,lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(14,cy2-fh*0.95);
      rr(lx-w/2,ly-12,w,24,8);ctx.fillStyle="#3a1c18";ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle="#ff7a5c";ctx.stroke();
      ctx.fillStyle="#ffd2c8";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(nm,lx,ly);ctx.textBaseline="alphabetic";
    }else if(t&&t!==drag.u){
      const fz=fusionOf(drag.u,t),[cx2,cy2]=cellC(cc[0],cc[1]);
      ctx.font=`700 ${Math.max(12,fh*0.2)}px "Alegreya Sans",sans-serif`;
      if(fz.errKind==="level"||fz.errKind==="realm"){
        const nm=fz.errKind==="level"?("🔒 Nível "+fz.needTier+" (conta Nv "+fz.needLv+")"):"🔒 Libera no Reino 6";
        const w=ctx.measureText(nm).width+18,lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(14,cy2-fh*0.95);
        rr(lx-w/2,ly-13,w,26,8);ctx.fillStyle="#241a1a";ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle="#ff7a5c";ctx.stroke();
        ctx.fillStyle="#ffd8c8";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(nm,lx,ly);ctx.textBaseline="alphabetic";
      }else if(fz.divine){
        if(fz.id)preloadGodVid(fz.id);
        const pre="✦ Fusão Divina ✦",f1=Math.max(13,fh*0.22);
        ctx.font=`700 ${f1}px "Alegreya Sans",sans-serif`;
        const w=ctx.measureText(pre).width+26,hh=32;
        const lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(hh/2+4,cy2-fh*0.98);
        rr(lx-w/2,ly-hh/2,w,hh,10);ctx.fillStyle="#1f1608";ctx.fill();ctx.lineWidth=2.4;ctx.strokeStyle=`hsl(${(now*90)%360} 92% 74%)`;ctx.stroke();
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff3b0";ctx.fillText(pre,lx,ly+1);ctx.textBaseline="alphabetic";
      }else if(fz.id){
        const fc=C[fz.id],pre="→ "+fc.n,isz=Math.max(22,fh*0.38);
        const allSup=fz.probs[4]>=100;
        const rt=allSup?"✦ SUPREMO 100%!":(fz.pityReady?"★ Lendário+ garantido!":RAR_ORD.map((k,i)=>fz.probs[i]>0?(k+" "+fz.probs[i]+"%"):"").filter(Boolean).join(" · "));
        const f1=Math.max(12,fh*0.2),f2=Math.max(10,fh*0.16);
        ctx.font=`700 ${f1}px "Alegreya Sans",sans-serif`;const w1=ctx.measureText(pre).width;
        ctx.font=`700 ${f2}px "Alegreya Sans",sans-serif`;const w2=ctx.measureText(rt).width;
        const w=isz+Math.max(w1,w2)+20,hh=Math.max(34,isz+8);
        const lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(hh/2+4,cy2-fh*0.98);
        const pvRar=allSup?"S":fz.pityReady?"L":(P.bestRar[fz.id]||RAR_ORD[fz.probs.indexOf(Math.max(...fz.probs))]||"C");
        rr(lx-w/2,ly-hh/2,w,hh,8);ctx.fillStyle="#ffe9a3";ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=allSup?`hsl(${(now*120)%360} 90% 62%)`:fz.pityReady?"#ffb83d":RAR[pvRar].c;ctx.stroke();
        const fim=artSrc(fc,pvRar);
        if(fim){const hfit=isz*Math.min(1,fim.height/fim.width),fa=artCanvas("pv_"+artKey(fc,pvRar),fim,hfit*dpr,"",""),aw=fa.width/dpr,ah=fa.height/dpr;ctx.drawImage(fa,lx-w/2+6+(isz-aw)/2,ly-ah/2,aw,ah)}
        else ctx.drawImage(sprite(fc.look,fc.h,fc.h2,isz,false,0),lx-w/2+6,ly-isz*0.58,isz,isz);
        ctx.textAlign="left";ctx.textBaseline="middle";
        ctx.font=`700 ${f1}px "Alegreya Sans",sans-serif`;ctx.fillStyle="#1b1a12";ctx.fillText(pre,lx-w/2+isz+10,ly-hh*0.2);
        ctx.font=`700 ${f2}px "Alegreya Sans",sans-serif`;ctx.fillStyle=(allSup||fz.pityReady)?"#9c5b00":"#4b3b18";ctx.fillText(rt,lx-w/2+isz+10,ly+hh*0.22);ctx.textBaseline="alphabetic";
      }else{
        const nm=t.minion?"Lacaio (fixo)":G.inWave?"Reorganize na preparação":(fz.errKind==="rar"||fz.errKind==="school"||fz.errKind==="pantheon"||fz.errKind==="max")?fz.err:"Trocar de lugar";
        const w=ctx.measureText(nm).width+16,lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(14,cy2-fh*0.95);
        rr(lx-w/2,ly-12,w,24,8);ctx.fillStyle=(t.minion||G.inWave)?"#ffd2c4":"#cfe8ff";ctx.fill();ctx.fillStyle="#1b1a12";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(nm,lx,ly);ctx.textBaseline="alphabetic";
      }
    }
  }
  if(G.godFx){
    const gf=G.godFx,al=Math.max(0,Math.min(1,gf.t/gf.max)),[gx,gy]=P2(gf.x,gf.y);
    ctx.save();ctx.globalAlpha=0.42*al;ctx.fillStyle="#080512";ctx.fillRect(-10,-10,W+20,H+20);
    ctx.globalAlpha=0.85*al;ctx.strokeStyle="#fff4b8";ctx.lineWidth=3;
    for(let i=0;i<6;i++){const ang=now*1.8+i*Math.PI/3;ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx+Math.cos(ang)*W*0.9,gy+Math.sin(ang)*H*0.9);ctx.stroke()}
    ctx.restore();
  }
  if(G.supDim>0){ctx.fillStyle=`rgba(6,4,14,${0.58*(G.supDim/0.30)})`;ctx.fillRect(-10,-10,W+20,H+20)}
  if(G.aim){ctx.strokeStyle=`rgb(255 138 60 / ${0.5+0.3*Math.sin(now*6)})`;ctx.lineWidth=4;ctx.strokeRect(2,2,W-4,H-4)}
  if(G.banner){const b=G.banner,al=Math.max(0,Math.min(1,b.t*3,((b.max||1.3)-b.t)*6));ctx.globalAlpha=al;const fs=Math.min(W*0.11,fh*0.8);ctx.font=`700 ${fs}px "Grenze Gotisch",serif`;ctx.textAlign="center";ctx.lineWidth=6;ctx.strokeStyle="#000c";const by=eH*0.45;ctx.strokeText(b.txt,W/2,by);ctx.fillStyle=b.col;ctx.fillText(b.txt,W/2,by);ctx.globalAlpha=1}
  if(G.flash>0){ctx.fillStyle=`rgb(208 60 50 / ${G.flash*0.5})`;ctx.fillRect(-10,-10,W+20,H+20)}
}

/* ================= interface ================= */
let toastT=0;
function toast(a,b,ms){const t=$("toast");t.textContent=a;if(b){const s=document.createElement("span");s.textContent=b;t.appendChild(s)}t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),ms||2600)}
function chips(el,c,u){
  if(!el||!c)return;
  el.textContent="";
  const add=(t,col)=>{const s=document.createElement("span");s.className="chip";s.textContent=t;if(col)s.style.borderColor=col;el.appendChild(s)};
  const sch=safeEntry(SCH,c.s,"SCH",{n:"?",c:"#fff"});
  add("Nível "+c.tier,"#e4b548");add(sch.n,sch.c);const r=u?u.rar:c.rar;if(r){const ri=safeEntry(RAR,r,"RAR",{n:"?",c:"#fff"});add(ri.n,ri.c)}
  for(const[t,p]of (u?unitFx(u):c.fx)){const fi=safeEntry(FX,t,"FX",{n:"?"});add(fi.n+" "+p)}
  if(u){const s=st(u);add("Dano "+s.dmg.toFixed(1));add(s.rate.toFixed(2)+" atq/s");add("Alcance "+s.range.toFixed(1));add("Poder ×"+u.pw.toFixed(2))}
}
function tick(){
  try{
    if(!G)return;
    $("vGold").textContent=Math.floor(G.gold);$("vLives").textContent=Math.ceil(G.lives);
    const c=cost();$("vCost").textContent=G.noSummon?"Bloq.":c;
    const bSum=$("bSummon");bSum.disabled=!!G.noSummon;bSum.classList.toggle("poor",!G.noSummon&&G.gold<c);
    if(G.ph.timed)$("vWave").textContent=(G.ph.waves===1?"Chefe":"Onda "+G.wave+"/"+G.ph.waves)+" · "+fmtTime(G.speedT);
    $("wProg").firstElementChild.style.width=(G.inWave?Math.round((1-(G.queue.length+G.enemies.length)/Math.max(1,G.waveN+G.enemies.length*0))*100):0)+"%";
    const bw=$("bWave");bw.disabled=G.inWave;bw.classList.toggle("call",!G.inWave);
    const savedSec=Math.ceil(Math.max(0,G.nextT)),prepBonus=Math.round(savedSec*PREP_GOLD_PER_SEC);
    const isTutM=!!(G.ph&&G.ph.mode==="tutorial");
    $("vWaveBtn").textContent=G.inWave?"⚔":isTutM?"▶":(savedSec+"s");
    $("vWaveSub").textContent=G.inWave?"Combate":isTutM?"Iniciar":("+"+prepBonus+" ouro");
    const pb=$("prepBar");
    if(pb){
      const showPrep=!G.inWave&&!G.over;
      pb.classList.toggle("on",showPrep);
      if(showPrep){
        $("prepTime").textContent=isTutM?"—":(savedSec+"s");
        $("prepStart").textContent=isTutM?"Iniciar onda ▸":("Iniciar onda ▸"+(prepBonus>0?" (+"+prepBonus+"🪙)":""));
      }
    }
    const sp=$("bSpell");sp.disabled=!!G.noMeteor;sp.classList.toggle("ready",!G.noMeteor&&G.mana>=100);sp.setAttribute("aria-pressed",!G.noMeteor&&G.aim);
    sp.querySelector("em").style.background=G.noMeteor?"none":`conic-gradient(#ff8a3c ${G.mana*3.6}deg,transparent 0)`;sp.querySelector("em").style.webkitMask=sp.querySelector("em").style.mask="radial-gradient(circle,transparent 62%,#000 64%)";
    for(const[id,k,max,on]of[["oG","cdG",25,"gritoT"],["oR","cdR",30,"rajadaT"],["oH","cdH",40,""]]){const b=$(id),cd=G[k];b.classList.toggle("ready",cd<=0);b.classList.toggle("on",!!(on&&G[on]>0));const em=b.querySelector("em");em.style.background=cd>0?`conic-gradient(#0009 ${cd/max*360}deg,transparent 0)`:"none"}
    placeTip();
  }catch(err){warnOnce("tick:"+(err&&err.message||err),"Erro em tick: "+err)}
}
const TIPS=["Toque em <b>INVOCAR</b>: um herói sorteado do seu deck entra na formação.","Arraste um herói sobre outro do <b>mesmo nível</b> para fundir. Sobre um de nível diferente, eles trocam de lugar.","Vanguarda (machado, espada) segura a frente; arqueiros e magos atacam de trás. Toque em <b>▶</b> para chamar a onda."];
function ui(){
  try{
    if(!G)return;
    $("vWave").textContent=G.ph.endless?"Onda "+G.wave:"Onda "+G.wave+"/"+G.ph.waves;
    $("hName").textContent=G.ph.n+(G.aff.length?" · "+G.aff.join(", "):"");
    const h=$("hint");if(h)h.style.display="none";
    tick();
  }catch(err){warnOnce("ui:"+(err&&err.message||err),"Erro em ui: "+err)}
}
let openLinTip=null;
function showLinTip(tg){
  try{
    const tip=$("linTip");if(!tip||!G)return;
    if(!tg||openLinTip===tg){openLinTip=null;tip.classList.remove("on");return}
    openLinTip=tg;
    const m=safeEntry(LINEAGE_META,tg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff",th:[2,3,4],v:[0,0,0]}),n=(G.lin&&G.lin[tg])||0,tr=linTier(tg);
    const rows=m.th.map((need,i)=>{
      const act=tr>=need;
      const pct=tg==="CELESTIAL"?(m.v[i]*100)+"% HP/s":Math.round(m.v[i]*100)+"%";
      const txt=tg==="ARCANO"?("+"+pct+" dano mágico"+(i===2?" · ataques encadeiam +1 alvo":""))
        :tg==="GUERREIRO"?("+"+pct+" HP"+(i===2?" · 15% chance de bloquear golpe":""))
        :tg==="FERA"?("+"+pct+" vel. ataque"+(i===2?" · golpes aplicam sangramento":""))
        :tg==="CELESTIAL"?("Cura aliados "+pct+(i===2?" · 1 reviver por onda":""))
        :tg==="SOMBRIO"?("Morte explode "+pct+" HP máx."+(i===2?" · executa <12% HP":""))
        :("Status duram +"+pct+(i===2?" · reações +50% dano":""));
      return `<div class="ltR${act?" act":""}"><b>(${need})</b> ${txt}</div>`;
    }).join("");
    tip.innerHTML=`<div class="ltH"><span style="color:${m.c}">${m.ico} ${m.n.toUpperCase()}</span><span>${n}/4</span></div>${rows}`;
    tip.classList.add("on");
  }catch(err){warnOnce("showLinTip:"+(err&&err.message||err),"Erro em showLinTip: "+err)}
}
function renderLinBar(){
  try{
    const bar=$("linBar");if(!bar||!G)return;
    const list=LINEAGE_ORD.filter(tg=>(G.lin&&G.lin[tg]>0)).sort((a,b)=>(G.linTier[b]-G.linTier[a])||(G.lin[b]-G.lin[a]));
    bar.textContent="";
    for(const tg of list){
      const m=safeEntry(LINEAGE_META,tg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff"}),n=G.lin[tg],tr=G.linTier[tg]||0,nxt=n<2?2:n<3?3:4;
      const b=document.createElement("button");
      b.className="linPill"+(tr>=2?" on":"")+(tr>=4?" t4":"")+(G.linFlash&&G.linFlash[tg]>0?" glow":"");
      if(tr>=2){b.style.borderColor=m.c;b.style.color=m.c}
      b.textContent=m.ico+" "+tg+" "+n+"/"+nxt;
      b.onclick=e=>{e.stopPropagation();showLinTip(tg)};
      bar.appendChild(b);
    }
    if(G.linFlash)for(const k in G.linFlash)G.linFlash[k]=0;
  }catch(err){warnOnce("renderLinBar:"+(err&&err.message||err),"Erro em renderLinBar: "+err)}
}
function placeTip(){try{placeTip0()}catch(err){warnOnce("placeTip:"+(err&&err.message||err),"Erro em placeTip: "+err);const t=$("tipc");if(t)t.classList.remove("on")}}
function placeTip0(){
  const t=$("tipc");if(!t)return;
  if(!G||!sel||!G.units.includes(sel)||(drag&&drag.moved)||G.over){t.classList.remove("on");return}
  const c=C[sel.cls];
  if(!c){warnOnce("C:"+sel.cls,"Herói ausente em C: "+sel.cls);t.classList.remove("on");return}
  const[x,y]=cellC(sel.col,sel.r),w=210,hh=t.offsetHeight||130;
  let left=Math.max(6,Math.min(W-w-6,x-w/2)),top=y-fh*0.95-hh;if(top<4)top=y+fh*0.55;
  t.style.left=left+"px";t.style.top=Math.max(4,Math.min(H-hh-4,top))+"px";
  const tk=sel.cls+(sel.rar||"C")+(sel.minion?"M":"")+sel.col+sel.r+Math.round(sel.hp);
  if(t.dataset.u!==tk){t.dataset.u=tk;const s=st(sel),r=sel.rar||"C",ab=sel.minion?null:ABIL[sel.cls];
    $("tIco").replaceChildren(icon(c,40,false,r));
    if(sel.minion){
      if(MIMG[sel.mKind]){const mEl=document.createElement("img");mEl.src=MIMG[sel.mKind].src;mEl.alt=sel.mKind;mEl.style.width="40px";mEl.style.height="40px";mEl.style.objectFit="contain";$("tIco").replaceChildren(mEl)}
      t.classList.remove("sup","divine");$("tName").classList.remove("supName");
      $("tName").textContent=sel.mKind==="lobo"?"Lobo Espiritual":sel.mKind==="esqueleto"?"Esqueleto Sombrio":sel.mKind==="broto"?"Broto Guardião":"Torreta Elétrica";
      $("tName").style.color="#9fd3ff";
      $("tSub").textContent="Lacaio temporário · dura até o fim da onda";
      $("tStat").textContent="Vida "+Math.ceil(sel.hp)+"/"+Math.ceil(sel.mhp)+" · Dano "+s.dmg.toFixed(0)+" · "+s.rate.toFixed(2)+"/s. Não pode ser fundido, movido nem vendido; cede a casa se invocar sem espaço.";
      $("bSell").hidden=true;
    }else{
      const tr=safeEntry(TROLE,heroTRole(sel.cls),"TROLE",{n:"?",c:"#fff"});
      const ri=safeEntry(RAR,r,"RAR",{n:"?",c:"#fff"});
      const si=safeEntry(SCH,c.s,"SCH",{n:"?",c:"#fff"});
      const tgs=heroTags(sel.cls).map(k=>safeEntry(LINEAGE_META,k,"LINEAGE_META",{ico:"?",n:"?"}).ico+k).join(" ");
      const isSup=c.tier>=2&&r==="S",isDiv=c.tier===5||r==="D";
      t.classList.toggle("sup",isSup);
      t.classList.toggle("divine",isDiv);
      $("tName").classList.toggle("supName",isSup||isDiv);
      $("tName").textContent=unitName(c,r);$("tName").style.color=(isSup||isDiv)?"":((c.tier>=2&&r==="L")?"#ffb83d":"");
      $("tSub").textContent="Nível "+c.tier+" · "+(isDiv?"✦ DIVINO":isSup?"✦ SUPREMO":ri.n)+" · "+tr.n+" · "+si.n+(tgs?" · "+tgs:"");
      $("tStat").textContent="Vida "+Math.ceil(sel.hp)+"/"+Math.ceil(sel.mhp)+" · Dano "+s.dmg.toFixed(0)+" · "+s.rate.toFixed(2)+"/s."+(ab?" "+ab.trigs.map(k=>safeEntry(TRIG,k,"TRIG",{ico:"?"}).ico).join("")+" "+ab.desc:" "+unitFx(sel).map(f=>safeEntry(FX,f[0],"FX",{n:"?"}).n+" "+f[1]).join(", ")+".");
      $("bSell").hidden=!!G.noSummon;$("bSell").textContent="Vender +"+refund(sel);
    }
  }
  t.classList.add("on");
}
$("bSell").onclick=()=>{if(!G||!sel||!G.units.includes(sel)||G.noSummon||sel.minion)return;const r=refund(sel);G.gold+=r;puff(sel.x,sel.y,8,"#e4b548",1.4,0.4,0.05);G.floats.push({x:sel.x,y:sel.y,t:0.8,txt:"+"+r,col:"#ffd24a"});G.units=G.units.filter(u=>u!==sel&&!(u.minion&&u.owner===sel));G.traps=G.traps.filter(t=>t.owner!==sel);sel=null;sfx("summon");recalc();ui()};
$("bSummon").onclick=()=>summon();
$("bSpell").onclick=()=>{if(!G||G.over)return;if(G.noMeteor){sfx("no");toast("Meteoro bloqueado","Regra especial deste desafio.");return}if(G.mana<100){sfx("no");toast("Meteoro carregando","Abates enchem o anel.");return}G.aim=!G.aim;if(G.aim)toast("Toque no campo","O meteoro cai onde você tocar.");tick()};
$("oG").onclick=()=>order("g");$("oR").onclick=()=>order("r");$("oH").onclick=()=>order("h");
function drawChest(t,size){
  const el=document.createElement("canvas"),S=size*2,k=CHESTS[t].col;el.width=el.height=S;el.style.width=el.style.height=size+"px";el.className="ico";
  const c=el.getContext("2d");c.scale(S,S);c.lineWidth=0.035;c.strokeStyle="#141b18";c.lineJoin="round";
  const g=c.createLinearGradient(0,0.2,0,0.9);g.addColorStop(0,k[0]);g.addColorStop(1,k[1]);
  c.fillStyle="#0006";c.beginPath();c.ellipse(0.5,0.88,0.4,0.06,0,0,7);c.fill();
  c.beginPath();c.rect(0.12,0.46,0.76,0.4);c.fillStyle=g;c.fill();c.stroke();
  c.beginPath();c.moveTo(0.12,0.46);c.quadraticCurveTo(0.12,0.16,0.5,0.16);c.quadraticCurveTo(0.88,0.16,0.88,0.46);c.closePath();c.fillStyle=k[0];c.fill();c.stroke();
  c.fillStyle=k[2];for(const x of[0.2,0.72]){c.beginPath();c.rect(x,0.19,0.08,0.67);c.fill();c.stroke()}
  c.beginPath();c.rect(0.12,0.43,0.76,0.06);c.fill();c.stroke();
  c.beginPath();c.rect(0.43,0.4,0.14,0.18);c.fillStyle="#e4b548";c.fill();c.stroke();c.fillStyle=t==="l"?"#d79bff":"#141b18";c.beginPath();c.arc(0.5,0.48,t==="l"?0.04:0.025,0,7);c.fill();
  return el;
}
let mSub="day",aCat="bat";
function countReadyDaily(){
  const q=quests();let r=0,all=0;
  q.ids.forEach((qi,i)=>{const m=QUESTS[qi],p=Math.min(m.n,q.prog[m.k]||0);if(q.done[i])all++;else if(p>=m.n)r++});
  if(!q.done.b&&all>=3)r++;
  return r;
}
function countReadyWeekly(){
  const wq=weeklyQuests();let r=0,all=0;
  WEEKLY_Q.forEach((m,i)=>{const p=Math.min(m.n,wq.prog[m.k]||0);if(wq.done[i])all++;else if(p>=m.n)r++});
  if(!wq.done.b&&all>=WEEKLY_Q.length)r++;
  return r;
}
function countReadyAch(cat){
  let r=0;
  for(const a of ACH){
    if(cat&&a.cat!==cat)continue;
    const cl=P.ach[a.id]||0;if(cl>=3)continue;
    const val=a.v();
    for(let lv=cl;lv<3;lv++)if(val>=a.g[lv])r++;
  }
  return r;
}
function countReadyRealmChests(){
  let r=0;
  for(let ri=0;ri<REALMS.length;ri++){
    const tot=realmStars(ri);
    for(const[needSt]of REALM_CHESTS)if(!P.rChests[ri+"_"+needSt]&&tot>=needSt)r++;
  }
  return r;
}
function renderQuests(){
  const rDay=countReadyDaily(),rWk=countReadyWeekly(),rAch=countReadyAch(),rCal=calReady()?1:0;
  $("msDay").textContent=rDay||"";$("msWk").textContent=rWk||"";$("msAch").textContent=rAch||"";$("msCal").textContent=rCal||"";
  $("tmN").textContent=(rDay+rWk+rAch+rCal)||"";
  const tfN=$("tfN");if(tfN)tfN.textContent=countReadyRealmChests()||"";
  document.querySelectorAll(".mTabs button[data-mt]").forEach(b=>b.setAttribute("aria-selected",b.dataset.mt===mSub));
  const box=$("quests"),head=$("mSecHead"),sub=$("mSecSub"),cats=$("aCats");
  box.textContent="";cats.hidden=mSub!=="ach";
  const row=(title,subT,prog,goal,done,label,onClaim)=>{
    const el=document.createElement("div");el.className="qs"+(done?" done":"");const tx=document.createElement("div");tx.className="tx";
    const nm=document.createElement("div");nm.className="nm";nm.textContent=title;const mt=document.createElement("div");mt.className="mt";mt.textContent=subT;
    const pb=document.createElement("div");pb.className="pb";const i=document.createElement("i");i.style.width=Math.min(100,prog/Math.max(1,goal)*100)+"%";pb.appendChild(i);tx.append(nm,mt,pb);
    const b=document.createElement("button");b.className="btn go";b.textContent=done?"Resgatado":label;b.disabled=done||prog<goal;
    b.onclick=()=>{if(b.disabled)return;onClaim();persist();sfx("discover");renderHome()};el.append(tx,b);box.appendChild(el)};

  if(mSub==="day"){
    head.firstElementChild.textContent="Missões de hoje";sub.textContent="Renova em "+fmtMidnight();sub.dataset.cd="day";
    const q=quests();let all=0;
    q.ids.forEach((qi,i)=>{const m=QUESTS[qi],p=Math.min(m.n,q.prog[m.k]||0);if(q.done[i])all++;
      row(m.t,p+"/"+m.n,p,m.n,!!q.done[i],"+"+m.c+" moedas",()=>{q.done[i]=1;P.coins+=m.c;hToast("+"+m.c+" moedas!")})});
    row("Bônus do dia","Resgate as três missões para ganhar um Baú de Prata e 5 gemas",all,3,!!q.done.b,"Prata + 5 gemas",()=>{q.done.b=1;P.gems+=5;hToast(chestToast("p",grantChest("p"))+" +5 gemas.")});
  }else if(mSub==="wk"){
    head.firstElementChild.textContent="Missões semanais";sub.textContent="Renova em "+fmtNextMonday();sub.dataset.cd="wk";
    const wq=weeklyQuests();let all=0;
    WEEKLY_Q.forEach((m,i)=>{const p=Math.min(m.n,wq.prog[m.k]||0);if(wq.done[i])all++;
      row(m.t,p+"/"+m.n,p,m.n,!!wq.done[i],"+"+m.g+" gemas",()=>{wq.done[i]=1;P.gems+=m.g;hToast("+"+m.g+" gemas!")})});
    row("Bônus semanal","Complete todas as 5 missões da semana para ganhar um Baú de Ouro",all,WEEKLY_Q.length,!!wq.done.b,"Baú de Ouro",()=>{wq.done.b=1;hToast(chestToast("o",grantChest("o")))});
  }else if(mSub==="ach"){
    const totDone=ACH.reduce((s,a)=>s+(P.ach[a.id]||0),0);
    head.firstElementChild.textContent="Conquistas ("+totDone+"/"+(ACH.length*3)+")";sub.textContent="Permanentes · Bronze, Prata e Ouro";delete sub.dataset.cd;
    cats.textContent="";
    for(const ct of ACH_CATS){
      const b=document.createElement("button");b.setAttribute("aria-selected",aCat===ct.id);
      const em=document.createElement("em");em.textContent=countReadyAch(ct.id)||"";
      b.append(ct.n,em);b.onclick=()=>{aCat=ct.id;renderQuests()};cats.appendChild(b);
    }
    const tNames=["Bronze","Prata","Ouro"];
    const list=ACH.filter(a=>a.cat===aCat);
    list.sort((a,b)=>{
      const ca=P.ach[a.id]||0,cb=P.ach[b.id]||0;
      const ra=ca<3&&a.v()>=a.g[ca]?1:0,rb=cb<3&&b.v()>=b.g[cb]?1:0;
      if(ra!==rb)return rb-ra;
      if((ca>=3)!==(cb>=3))return ca>=3?1:-1;
      return 0;
    });
    for(const a of list){
      const cl=P.ach[a.id]||0,val=a.v(),doneAll=cl>=3,lv=doneAll?2:cl,goal=a.g[lv],rew=a.r[lv],can=!doneAll&&val>=goal;
      const el=document.createElement("div");el.className="ach t"+(lv+1)+(doneAll?" done":"");
      const tx=document.createElement("div");tx.className="tx";
      const nm=document.createElement("div");nm.className="nm";
      const tr=document.createElement("span");tr.className="tr t"+(lv+1);tr.textContent=doneAll?"Ouro ✓":tNames[lv];
      nm.append(a.n,tr);
      const mt=document.createElement("div");mt.className="mt";
      mt.textContent=a.d+" · "+Math.min(val,goal).toLocaleString("pt-BR")+"/"+goal.toLocaleString("pt-BR")+" ("+a.g.map(x=>x.toLocaleString("pt-BR")).join(" / ")+")";
      const pb=document.createElement("div");pb.className="pb";const i=document.createElement("i");i.style.width=Math.min(100,val/Math.max(1,goal)*100)+"%";pb.appendChild(i);
      tx.append(nm,mt,pb);
      const btn=document.createElement("button");btn.className="btn go";
      if(doneAll){btn.textContent="Completa";btn.disabled=true}
      else{btn.append("+",String(rew)," ",curIco("g"));btn.disabled=!can}
      btn.onclick=()=>{if(btn.disabled)return;P.ach[a.id]=cl+1;P.gems+=rew;persist();sfx("discover");hToast(a.n+" ("+tNames[lv]+"): +"+rew+" gemas!");renderHome()};
      el.append(tx,btn);box.appendChild(el);
    }
  }else if(mSub==="cal"){
    const cal=calState(),ready=calReady();
    head.firstElementChild.textContent="Calendário de Entrada (7 dias)";
    sub.textContent=ready?"Recompensa de hoje disponível!":"Próximo dia em "+fmtMidnight();
    if(!ready)sub.dataset.cd="day";else delete sub.dataset.cd;
    const note=document.createElement("div");note.className="pMod";
    note.innerHTML="<b>Sem perder progresso:</b> se você faltar um dia, o calendário continua exatamente de onde parou. Dias resgatados: <b>"+(P.st.logins||0)+"</b>.";
    const grid=document.createElement("div");grid.className="calGrid";
    CAL_REWS.forEach((cr,idx)=>{
      const got=idx<cal.step,isNow=idx===cal.step&&ready;
      const d=document.createElement("div");d.className="calDay"+(cr.day===7?" d7":"")+(got?" got":isNow?" now":"");
      const tx=document.createElement("div");
      const dn=document.createElement("div");dn.className="dn";dn.textContent="Dia "+cr.day;
      const dr=document.createElement("div");dr.className="dr";dr.textContent=cr.lbl;
      tx.append(dn,dr);
      const ico=cr.chest?drawChest(cr.chest,cr.day===7?42:34):curIco(cr.gems?"g":"c");
      const btn=document.createElement("button");btn.className="btn go";
      btn.textContent=got?"Resgatado":isNow?"Resgatar":(idx===cal.step?"Volte amanhã":"Bloqueado");
      btn.disabled=!isNow;
      btn.onclick=()=>{
        if(btn.disabled)return;
        if(cr.coins)P.coins+=cr.coins;
        if(cr.gems)P.gems+=cr.gems;
        const calRes=cr.chest?grantChest(cr.chest):null;
        cal.last=today();cal.step++;
        if(cal.step>=7){cal.step=0;cal.cycles=(cal.cycles||0)+1}
        track("logins");persist();sfx(cr.day===7?"win":"discover");
        hToast("Dia "+cr.day+": "+cr.lbl+"!"+(calRes?" "+chestToast(cr.chest,calRes):""));renderHome();
      };
      if(cr.day===7)d.append(ico,tx,btn);else d.append(dn,ico,dr,btn);
      grid.appendChild(d);
    });
    box.append(note,grid);
  }
}
document.querySelectorAll(".mTabs button[data-mt]").forEach(b=>b.onclick=()=>{mSub=b.dataset.mt;renderQuests()});
function applyMenuTabBg(tab){
  const tb=$("menuTabBg"),sh=$("menuTabShade");if(!tb||!sh)return;
  const url=MENUBG[tab];
  if(!url){tb.classList.remove("on");sh.classList.remove("on");return}
  const show=im=>{
    if($("home").dataset.tab!==tab)return;
    tb.style.backgroundImage=`url("${url}")`;
    tb.classList.add("on");sh.classList.add("on");
  };
  const im=loadBg(url,show);
  if(im)show(im);
  else{tb.classList.remove("on");sh.classList.remove("on")}
}
function setTab(t){
  if(t==="D"&&!realmDone(0)){sfx("no");hToast("Conclua o Reino 1 (Fase 10) para liberar os Desafios!");return}
  $("home").dataset.tab=t;document.querySelectorAll(".tabs button[data-t]").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));
  applyMenuTabBg(t);
  if(t==="F")drawRealmBg();
  if(t==="D")renderChallenges();
}
document.querySelectorAll(".tabs button[data-t]").forEach(b=>b.onclick=()=>{if(b.dataset.t==="F"&&$("home").dataset.tab==="F"){playNext();return}setTab(b.dataset.t)});
// Botão JOGAR: na aba do mapa, abre a próxima fase ainda não vencida
function nextOpenStage(){for(let r=0;r<REALMS.length;r++)for(let s=1;s<=10;s++)if(isStageOpen(r,s,false)&&stageStars(r,s,false)===0)return{r,s};return null}
function playNext(){const nx=nextOpenStage();if(!nx){hToast("Campanha concluída! Escolha uma fase no mapa.");return}openPre(nx.r,nx.s,false)}
setInterval(()=>{try{if(document.body.classList.contains("home")&&!document.hidden)renderAltar()}catch(e){if(!window._altarWarn){window._altarWarn=1;console.warn("altar",e)}}},1000);
{const cb=$("hCodes"),tut=$("cfgReplayTut");if(cb&&tut){tut.after(cb);cb.style.display="block";cb.textContent="Códigos"}}
let pendingSwap=null,showFuses=false,hFiltersInit=false;
const hFilters={q:"",sch:"",rar:"",role:"",lin:"",sort:"lv"};
const normTxt=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const heroPower=id=>{const c=C[id],R=safeEntry(ROLE,c&&c.role,"ROLE",ROLE.V);return heroPw(id)*c.dmg*R.dmg*c.rate};
function heroHasAoE(id){
  const c=C[id],ab=ABIL[id];
  if(!c)return false;
  if(c.fxm&&c.fxm.chain)return true;
  if(ab&&(ab.rad||ab.targets||ab.trap||ab.echoEvery))return true;
  return id==="tempestade"||id==="druida"||id==="lanceira"||id==="piro"||id==="crio";
}
function normRoleFilter(id){const r=heroTRole(id);return r==="SUPP"?"SUP":r}
function initHeroControls(){
  if(hFiltersInit)return;
  hFiltersInit=true;
  const fSch=$("fSch"),fRar=$("fRar"),fRole=$("fRole"),fLin=$("fLin"),fSort=$("fSort"),hSearch=$("hSearch");
  const addOpt=(sel,v,t)=>{const o=document.createElement("option");o.value=v;o.textContent=t;sel.appendChild(o)};
  addOpt(fSch,"","Escola: Todas");
  for(const k in SCH)addOpt(fSch,k,SCH[k].n);
  addOpt(fRar,"","Raridade: Todas");
  for(const k of["C","R","E","L"])addOpt(fRar,k,RAR[k].n);
  addOpt(fRole,"","Papel: Todos");
  for(const[k,n]of[["V","Vanguarda"],["A","Atirador"],["M","Mago"],["SUP","Suporte"],["ARM","Armadilheiro"],["INV","Invocador"],["CAT","Catalisador"]])addOpt(fRole,k,n);
  addOpt(fLin,"","Linhagem: Todas");
  for(const k of LINEAGE_ORD)addOpt(fLin,k,LINEAGE_META[k].ico+" "+LINEAGE_META[k].n);
  fSch.onchange=()=>{hFilters.sch=fSch.value;renderHeroes()};
  fRar.onchange=()=>{hFilters.rar=fRar.value;renderHeroes()};
  fRole.onchange=()=>{hFilters.role=fRole.value;renderHeroes()};
  fLin.onchange=()=>{hFilters.lin=fLin.value;renderHeroes()};
  fSort.onchange=()=>{hFilters.sort=fSort.value;renderHeroes()};
  hSearch.oninput=()=>{hFilters.q=hSearch.value;renderHeroes()};
  $("hFilterReset").onclick=()=>{
    hFilters.q="";hFilters.sch="";hFilters.rar="";hFilters.role="";hFilters.lin="";hFilters.sort="lv";
    hSearch.value="";fSch.value="";fRar.value="";fRole.value="";fLin.value="";fSort.value="lv";
    renderHeroes();
  };
  const dkName=$("dkName");
  dkName.oninput=()=>{
    const d=P.decks[P.activeDeck];if(!d)return;
    d.name=dkName.value.slice(0,20)||("Deck "+(P.activeDeck+1));
    const tab=$("dkTabs").children[P.activeDeck];
    if(tab&&tab.firstElementChild)tab.firstElementChild.textContent=d.name;
    persist();
  };
  dkName.onblur=()=>{
    const d=P.decks[P.activeDeck];if(!d)return;
    d.name=dkName.value.trim().slice(0,20)||("Deck "+(P.activeDeck+1));
    dkName.value=d.name;persist();renderHeroes();
  };
  dkName.onkeydown=e=>{if(e.key==="Enter")dkName.blur()};
  $("bClearDeck").onclick=()=>{
    pendingSwap=null;
    P.decks[P.activeDeck].cards.length=0;
    syncActiveDeck();persist();sfx("no");hToast("Deck limpo");renderHeroes();
  };
  $("dkSwapCancel").onclick=()=>{pendingSwap=null;renderHeroes()};
  $("bAutoDeck").onclick=()=>{
    const ab=$("autoBar");ab.hidden=!ab.hidden;
  };
  document.querySelectorAll("#autoBar button[data-auto]").forEach(b=>{
    b.onclick=()=>{
      $("autoBar").hidden=true;
      buildAutoDeck(b.dataset.auto);
    };
  });
}
function buildAutoDeck(mode){
  const owned=BASES.filter(id=>P.heroes[id]);
  if(!owned.length){sfx("no");hToast("Nenhum herói disponível");return}
  let pick=[],label="";
  if(mode==="strong"){
    const byPow=[...owned].sort((a,b)=>heroPower(b)-heroPower(a));
    const add=id=>{if(id&&!pick.includes(id)&&pick.length<6)pick.push(id)};
    add(byPow.find(id=>normRoleFilter(id)==="V"));
    add(byPow.find(id=>C[id].role!=="V"));
    add(byPow.find(id=>heroHasAoE(id)));
    add(byPow.find(id=>normRoleFilter(id)==="SUP"));
    for(const id of byPow)add(id);
    label="Mais forte";
  }else if(mode==="grim"){
    const missingMap=new Map();
    for(const idA of owned)for(const idB of owned){
      const key=[C[idA].s,C[idB].s].sort().join(""),fid=RES[2][key];
      if(!fid)continue;
      const probs=fusionProbs(C[idA].rar,C[idB].rar),f=P.foundR[fid]||{};
      const miss=[];
      for(let i=0;i<5;i++)if(probs[i]>0&&!f[RAR_ORD[i]])miss.push(fid+":"+RAR_ORD[i]+":"+(probs[i]+(!P.found[fid]?40:0)));
      if(miss.length)missingMap.set(idA+"|"+idB,miss);
    }
    const covered=new Set();
    const scoreWith=cand=>{
      let sc=0;
      const tmp=[...pick,cand];
      const seen=new Set();
      for(const a of tmp){
        for(const b of[cand]){
          const m1=missingMap.get(a+"|"+b)||[];
          for(const item of m1){
            const[fid,r,w]=item.split(":"),k=fid+":"+r;
            if(!covered.has(k)&&!seen.has(k)){seen.add(k);sc+=Number(w)}
          }
        }
      }
      return sc*100+heroPower(cand)*0.01;
    };
    while(pick.length<Math.min(6,owned.length)){
      let best=null,bv=-1;
      for(const id of owned){
        if(pick.includes(id))continue;
        const v=scoreWith(id);
        if(v>bv){bv=v;best=id}
      }
      if(!best)break;
      pick.push(best);
      for(const a of pick){
        for(const item of(missingMap.get(a+"|"+best)||[])){
          const[fid,r]=item.split(":");covered.add(fid+":"+r);
        }
      }
    }
    label="Caçar versões do Grimório ("+covered.size+" alvos)";
  }else{
    // Sinergia de linhagem
    const evalDeck=arr=>{
      const cnt={};
      for(const id of arr)for(const tg of heroTags(id))cnt[tg]=(cnt[tg]||0)+1;
      let sc=0;
      for(const tg of LINEAGE_ORD){
        const n=cnt[tg]||0;
        if(n>=4)sc+=420;else if(n>=3)sc+=220;else if(n>=2)sc+=95;
      }
      for(const id of arr)sc+=heroPower(id)*0.05;
      return sc;
    };
    let bestArr=null,bestSc=-1,bestTag="";
    const byPow=[...owned].sort((a,b)=>heroPower(b)-heroPower(a));
    for(const tg of LINEAGE_ORD){
      const arr=[];
      for(const id of byPow)if(heroTags(id).includes(tg)&&arr.length<4)arr.push(id);
      while(arr.length<Math.min(6,owned.length)){
        let nxt=null,nv=-1;
        for(const id of byPow){
          if(arr.includes(id))continue;
          const v=evalDeck([...arr,id]);
          if(v>nv){nv=v;nxt=id}
        }
        if(!nxt)break;
        arr.push(nxt);
      }
      const sc=evalDeck(arr);
      if(sc>bestSc){bestSc=sc;bestArr=arr;bestTag=LINEAGE_META[tg].n}
    }
    pick=bestArr||byPow.slice(0,6);
    label="Sinergia de linhagem ("+bestTag+")";
  }
  pendingSwap=null;
  P.decks[P.activeDeck].cards=[...pick];
  syncActiveDeck();persist();sfx("discover");
  hToast("Deck automático: "+label);
  renderHeroes();
}
function renderDeckAnalysis(){
  const box=$("deckAnalysis");if(!box)return;
  box.textContent="";
  const dk=P.deck;
  // 1) Escolas + Fusões Nv 2
  const schCnt={};
  for(const id of dk){const s=C[id].s;schCnt[s]=(schCnt[s]||0)+1}
  const schKeys=Object.keys(schCnt);
  const fuseIds=[];
  const fuseSeen=new Set();
  for(let i=0;i<schKeys.length;i++)for(let j=i;j<schKeys.length;j++){
    const k=[schKeys[i],schKeys[j]].sort().join(""),fid=RES[2][k];
    if(fid&&!fuseSeen.has(fid)){fuseSeen.add(fid);fuseIds.push(fid)}
  }
  const rSch=document.createElement("div");rSch.className="daRow";
  const lSch=document.createElement("span");lSch.className="daLbl";lSch.textContent="Escolas";rSch.appendChild(lSch);
  if(schKeys.length){
    for(const s of schKeys){
      const sp=document.createElement("span");sp.className="daChip";sp.style.borderColor=SCH[s].c;sp.style.color=SCH[s].c;
      sp.textContent=SCH[s].n+" ×"+schCnt[s];rSch.appendChild(sp);
    }
  }else{
    const sp=document.createElement("span");sp.className="daChip dim";sp.textContent="Nenhuma";rSch.appendChild(sp);
  }
  const fBtn=document.createElement("button");fBtn.className="daChip daBtn";
  fBtn.textContent="Fusões possíveis: "+fuseIds.length+"/21 "+(showFuses?"▾":"▸");
  fBtn.onclick=()=>{showFuses=!showFuses;renderDeckAnalysis()};
  rSch.appendChild(fBtn);
  box.appendChild(rSch);

  const fList=document.createElement("div");fList.className="daFuses";fList.hidden=!showFuses;
  if(showFuses){
    if(!fuseIds.length){
      const emp=document.createElement("span");emp.className="daChip dim";emp.textContent="Adicione cartas ao deck para ver as fusões de nível 2.";fList.appendChild(emp);
    }else{
      for(const fid of fuseIds){
        const fc=C[fid],it=document.createElement("div");it.className="daFItem";it.style.borderLeftColor=SCH[fc.s].c;
        const cntV=P.foundR[fid]?RAR_ORD.filter(r=>P.foundR[fid][r]).length:0;
        const tx=document.createElement("div");tx.style.minWidth="0";
        const fn=document.createElement("div");fn.className="fn";fn.textContent=fc.n;
        const fm=document.createElement("div");fm.className="fm";fm.textContent=SCH[fc.s].n+" · "+cntV+"/5 ver.";
        tx.append(fn,fm);
        it.append(icon(fc,24,!P.found[fid]),tx);
        fList.appendChild(it);
      }
    }
  }
  box.appendChild(fList);

  // 2) Linhagens
  const linCnt={};
  for(const id of dk)for(const tg of heroTags(id))linCnt[tg]=(linCnt[tg]||0)+1;
  const rLin=document.createElement("div");rLin.className="daRow";
  const lLin=document.createElement("span");lLin.className="daLbl";lLin.textContent="Linhagens";rLin.appendChild(lLin);
  const activeLins=LINEAGE_ORD.filter(tg=>linCnt[tg]>0).sort((a,b)=>(linCnt[b]||0)-(linCnt[a]||0));
  if(activeLins.length){
    for(const tg of activeLins){
      const n=linCnt[tg],m=LINEAGE_META[tg],tier=n>=4?4:n>=3?3:n>=2?2:0;
      const sp=document.createElement("span");sp.className="daChip"+(tier?" act":" dim");
      if(tier){sp.style.borderColor=m.c;sp.style.color=m.c}
      sp.textContent=m.ico+" "+m.n+" "+n+(tier?" ("+tier+"/4)":"/2");
      sp.title=m.d;
      rLin.appendChild(sp);
    }
  }else{
    const sp=document.createElement("span");sp.className="daChip dim";sp.textContent="—";rLin.appendChild(sp);
  }
  box.appendChild(rLin);

  // 3) Chance de Lendário (FUSION_SAME / FUSION_SUM via fusionProbs)
  const rLeg=document.createElement("div");rLeg.className="daRow";
  const lLeg=document.createElement("span");lLeg.className="daLbl";lLeg.textContent="Lendário";rLeg.appendChild(lLeg);
  let bestLeg=-1,bestSup=0,bestPair="";
  for(let i=0;i<dk.length;i++)for(let j=i;j<dk.length;j++){
    const ra=C[dk[i]].rar,rb=C[dk[j]].rar,pr=fusionProbs(ra,rb),lp=pr[3]+pr[4];
    if(lp>bestLeg){bestLeg=lp;bestSup=pr[4];bestPair=ra+"+"+rb}
  }
  const spLeg=document.createElement("span");spLeg.className="daChip";
  if(bestLeg>=0){
    spLeg.style.borderColor="#ffb83d";spLeg.style.color="#ffe27a";
    spLeg.textContent="Máx. "+bestLeg+"%"+(bestSup>0?" (incl. "+bestSup+"% Supremo)":"")+" · par "+bestPair;
  }else{
    spLeg.className="daChip dim";spLeg.textContent="—";
  }
  rLeg.appendChild(spLeg);
  box.appendChild(rLeg);

  // 4) Avisos
  const warns=[];
  if(!dk.length)warns.push("Deck vazio");
  else{
    if(dk.length<6)warns.push("Incompleto ("+dk.length+"/6)");
    if(schKeys.length===1)warns.push("Só uma escola");
    if(!dk.some(id=>normRoleFilter(id)==="SUP"))warns.push("Sem suporte");
    if(!dk.some(id=>normRoleFilter(id)==="V"))warns.push("Sem vanguarda");
    if(!dk.some(id=>heroHasAoE(id)))warns.push("Sem dano em área");
    if(dk.every(id=>C[id].role==="V"))warns.push("Sem antiaéreo");
  }
  const rW=document.createElement("div");rW.className="daRow";
  const lW=document.createElement("span");lW.className="daLbl";lW.textContent="Avisos";rW.appendChild(lW);
  if(warns.length){
    for(const w of warns){const sp=document.createElement("span");sp.className="daChip warn";sp.textContent="⚠ "+w;rW.appendChild(sp)}
  }else{
    const sp=document.createElement("span");sp.className="daChip ok";sp.textContent="✓ Deck equilibrado";rW.appendChild(sp);
  }
  box.appendChild(rW);
}
function renderHeroes(){
  initHeroControls();
  syncActiveDeck();
  const curD=P.decks[P.activeDeck];
  $("deckN").textContent=P.deck.length+"/6";
  // Abas dos 3 decks salvos
  const tabs=$("dkTabs");tabs.textContent="";
  for(let i=0;i<3;i++){
    const d=P.decks[i],b=document.createElement("button");b.className="dkTab";
    b.setAttribute("aria-selected",i===P.activeDeck);
    const sp=document.createElement("span");sp.textContent=d.name;
    const sm=document.createElement("small");sm.textContent=d.cards.length+"/6";
    b.append(sp,sm);
    b.onclick=()=>{if(P.activeDeck===i)return;pendingSwap=null;setActiveDeck(i);persist();sfx("summon");renderHeroes()};
    tabs.appendChild(b);
  }
  const dkName=$("dkName");
  if(document.activeElement!==dkName)dkName.value=curD.name;
  // Aviso de troca quando deck está cheio
  const sw=$("dkSwap");
  if(pendingSwap&&C[pendingSwap]){
    sw.hidden=false;
    $("dkSwapTxt").textContent="Toque em uma carta do deck para trocar por "+C[pendingSwap].n;
  }else{pendingSwap=null;sw.hidden=true}
  // 6 espaços do deck (tocar remove ou troca; arrastar reordena)
  const dk=$("deck");dk.textContent="";
  for(let i=0;i<6;i++){
    const id=P.deck[i],b=document.createElement("button");
    b.className="slot"+(id?" full":"")+(id&&pendingSwap?" swapPick":"");
    b.dataset.idx=String(i);
    if(id){
      const c=C[id],h=P.heroes[id];
      b.style.borderColor=RAR[c.rar].c;
      b.appendChild(icon(c,60));
      const dot=document.createElement("span");dot.className="sSch";dot.style.background=SCH[c.s].c;b.appendChild(dot);
      if(h){const lv=document.createElement("span");lv.className="sLv";lv.textContent="Nv "+h.lv;b.appendChild(lv)}
      b.setAttribute("aria-label",c.n+" (toque para remover ou arraste para reordenar)");
      b.onpointerdown=e=>{
        if(e.button>0)return;
        const sx=e.clientX,sy=e.clientY;let moved=false,overIdx=i;
        try{b.setPointerCapture(e.pointerId)}catch(err){}
        const slots=()=>[...dk.querySelectorAll(".slot")];
        const move=ev=>{
          if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){moved=true;b.classList.add("dragging")}
          if(!moved)return;
          overIdx=i;
          for(const sl of slots()){
            const r=sl.getBoundingClientRect();
            const hit=ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom;
            const si=Number(sl.dataset.idx);
            sl.classList.toggle("dropOver",hit&&si!==i&&si<P.deck.length);
            if(hit&&si<P.deck.length)overIdx=si;
          }
        };
        const end=()=>{
          b.removeEventListener("pointermove",move);
          b.removeEventListener("pointerup",end);
          b.removeEventListener("pointercancel",end);
          b.classList.remove("dragging");
          for(const sl of slots())sl.classList.remove("dropOver");
          if(moved){
            if(overIdx!==i&&overIdx>=0&&overIdx<P.deck.length){
              const[mv]=P.deck.splice(i,1);
              P.deck.splice(overIdx,0,mv);
              syncActiveDeck();persist();sfx("summon");renderHeroes();
            }
          }else{
            if(pendingSwap){
              P.deck[i]=pendingSwap;
              pendingSwap=null;
              syncActiveDeck();persist();sfx("summon");renderHeroes();
            }else{
              P.deck.splice(i,1);
              syncActiveDeck();persist();sfx("no");renderHeroes();
            }
          }
        };
        b.addEventListener("pointermove",move);
        b.addEventListener("pointerup",end);
        b.addEventListener("pointercancel",end);
      };
    }else{
      b.textContent="+";b.setAttribute("aria-label","Espaço vazio");b.disabled=true;
    }
    dk.appendChild(b);
  }
  renderDeckAnalysis();
  // Coleção com busca, filtros e ordenação
  const ownTotal=BASES.filter(id=>P.heroes[id]).length;
  const qNorm=normTxt(hFilters.q.trim());
  const hasFilter=!!(qNorm||hFilters.sch||hFilters.rar||hFilters.role||hFilters.lin||hFilters.sort!=="lv");
  $("hFilterReset").hidden=!hasFilter;
  let list=BASES.filter(id=>{
    const c=C[id],h=P.heroes[id];
    if(hFilters.sch&&c.s!==hFilters.sch)return false;
    if(hFilters.rar&&c.rar!==hFilters.rar)return false;
    if(hFilters.role&&normRoleFilter(id)!==hFilters.role)return false;
    if(hFilters.lin&&!heroTags(id).includes(hFilters.lin))return false;
    if(qNorm&&!normTxt(h?c.n:"").includes(qNorm))return false;
    return true;
  });
  const rIdx=id=>RAR_ORD.indexOf(C[id].rar);
  const unlSet=unlockedSchools();
  list.sort((a,b)=>{
    const oa=P.heroes[a]?2:(unlSet.has(C[a].s)?1:0),ob=P.heroes[b]?2:(unlSet.has(C[b].s)?1:0);
    if(ob!==oa)return ob-oa;
    if(oa===0&&ob===0){
      const ra2=schoolRealm(C[a].s),rb2=schoolRealm(C[b].s);
      if(ra2!==rb2)return ra2-rb2;
    }
    if(hFilters.sort==="lv"){
      const la=(P.heroes[a]||{}).lv||0,lb=(P.heroes[b]||{}).lv||0;
      return (lb-la)||(((P.heroes[b]||{}).cards||0)-((P.heroes[a]||{}).cards||0))||(rIdx(b)-rIdx(a));
    }
    if(hFilters.sort==="rar")return (rIdx(b)-rIdx(a))||(((P.heroes[b]||{}).lv||0)-((P.heroes[a]||{}).lv||0));
    if(hFilters.sort==="sch")return C[a].s.localeCompare(C[b].s)||(rIdx(b)-rIdx(a));
    if(hFilters.sort==="pow")return heroPower(b)-heroPower(a);
    return 0;
  });
  $("collN").textContent=(list.length!==BASES.length?list.length+" filtrados · ":"")+ownTotal+"/"+BASES.length;
  const co=$("coll");co.textContent="";
  for(const id of list){
    const c=C[id],h=P.heroes[id],r=RAR[c.rar],si=SCH[c.s],tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});
    const inDk=P.deck.includes(id),schOpen=unlSet.has(c.s),lockedSch=!h&&!schOpen;
    const b=document.createElement("button");
    b.className="hc card-heroi"+(h?"":lockedSch?" lock schLock":" lock")+(inDk?" inDk":"");
    b.dataset.rar=lockedSch?"C":c.rar;
    b.dataset.sch=c.s;
    if(!lockedSch&&(c.rar==="L"||c.rar==="S"||c.rar==="D")){const sh=document.createElement("span");sh.className="hc-sheen";sh.setAttribute("aria-hidden","true");b.appendChild(sh)}
    const art=document.createElement("div");art.className="hc-art";
    art.appendChild(icon(c,60,!h));
    const gem=document.createElement("span");gem.className="hc-gem";gem.textContent=h?("Nv "+h.lv):(lockedSch?"🔒":r.n[0]);art.appendChild(gem);
    const nm=document.createElement("div");nm.className="nm";nm.textContent=h?c.n:"???";
    const rr2=document.createElement("div");rr2.className="rr";rr2.style.color=lockedSch?"var(--dim)":r.c;rr2.textContent=r.n+(h?" · Nv "+h.lv:"");
    const meta=document.createElement("div");meta.className="metaRow";
    const mSch=document.createElement("span");mSch.className="mBadge";mSch.style.borderColor=si.c;mSch.style.color=si.c;mSch.textContent=si.n;
    const mRol=document.createElement("span");mRol.className="mBadge";mRol.style.borderColor=tr.c;mRol.style.color=tr.c;mRol.textContent=tr.n;
    meta.append(mSch,mRol);
    const lRow=document.createElement("div");lRow.className="linRow";
    for(const ltg of heroTags(id)){
      const lm=LINEAGE_META[ltg];if(!lm)continue;
      const sp=document.createElement("span");sp.className="linIco";sp.textContent=lm.ico;sp.style.color=lm.c;sp.style.borderColor=lm.c+"88";sp.title=lm.n;
      lRow.appendChild(sp);
    }
    b.append(art,nm,rr2,meta,lRow);
    if(h){
      const need=cardsNeed(id),price=h.lv<10?UPG[h.lv-1]:0,canUp=!!(need&&h.cards>=need&&P.coins>=price);
      const pb=document.createElement("div");pb.className="pb"+(need&&h.cards>=need?" ok":"");
      const bar=document.createElement("i");bar.style.width=(need?Math.min(100,h.cards/need*100):100)+"%";pb.appendChild(bar);
      const ct=document.createElement("div");ct.className="ct";ct.textContent=need?h.cards+"/"+need+" cartas":"Nível máximo";
      b.append(pb,ct);
      if(inDk){const d=document.createElement("div");d.className="dk";d.textContent="DECK";b.appendChild(d)}
      const info=document.createElement("span");info.className="hInfo"+(canUp?" up":"");info.textContent=canUp?"⬆":"i";
      info.title=canUp?"Pronto para evoluir!":"Detalhes e evolução";
      info.onclick=e=>{e.stopPropagation();openHero(id)};
      b.appendChild(info);
    }else if(lockedSch){
      const ct=document.createElement("div");ct.className="ct";ct.textContent="🔒 Libera no Reino "+schoolRealm(c.s);b.appendChild(ct);
    }else{
      const ct=document.createElement("div");ct.className="ct";ct.textContent="Em baús";b.appendChild(ct);
    }
    b.onclick=()=>{
      if(!h){openHero(id);return}
      if(inDk){openHero(id);return}
      if(P.deck.length<6){
        P.deck.push(id);pendingSwap=null;
        syncActiveDeck();persist();sfx("summon");renderHeroes();
      }else{
        pendingSwap=id;sfx("summon");renderHeroes();
        $("dkSwap").scrollIntoView({behavior:"smooth",block:"nearest"});
      }
    };
    co.appendChild(b);
  }
}
function openHero(id){
  try{
    const c=C[id];if(!c){warnOnce("openHero:"+id,"Herói ausente em C: "+id);return}
    const h=P.heroes[id],r=safeEntry(RAR,c.rar,"RAR",{n:"?",c:"#fff"}),ab=ABIL[id],si=safeEntry(SCH,c.s,"SCH",{n:"?",c:"#fff"});
    const lockedSch=!h&&!isSchoolUnlocked(c.s),reqR=schoolRealm(c.s);
    $("heroName").textContent=h?c.n:lockedSch?"🔒 Herói bloqueado":"Herói não encontrado";
    $("heroIco").replaceChildren(icon(c,96,!h));
    const tg=$("heroTags");tg.textContent="";const add=(t,col)=>{const s=document.createElement("span");s.className="chip";s.textContent=t;if(col)s.style.borderColor=col;tg.appendChild(s)};
    add(r.n,r.c);add(si.n,si.c);
    const tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});add(tr.n,tr.c);
    for(const ltg of heroTags(id)){const m=safeEntry(LINEAGE_META,ltg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff"});add(m.ico+" "+m.n,m.c)}
    if(h)add("Nível "+h.lv,"#e4b548");
    if(lockedSch)add("🔒 Libera no Reino "+reqR,"#e4b548");
    $("heroDesc").textContent=h?(ab?(c.desc+" "+ab.trigs.map(k=>{const ti=safeEntry(TRIG,k,"TRIG",{ico:"?",n:"?"});return ti.ico+" "+ti.n}).join(" + ")+": "+ab.desc):c.desc):lockedSch?("Libera no Reino "+reqR+" ("+(REALMS[reqR-1]?REALMS[reqR-1].n:"Reino "+reqR)+"). Vença o chefe do Reino "+(reqR-1)+" para liberar a escola "+si.n+"."):"Sai em baús. Quanto mais raro, melhor o baú precisa ser.";
    const fx=$("heroFx");fx.textContent="";
    if(h){for(const[t,p]of c.fx){const s=document.createElement("span");s.className="chip";s.textContent=safeEntry(FX,t,"FX",{n:"?"}).n+" "+p;fx.appendChild(s)}
      for(const t of["Dano "+(c.dmg*heroPw(id)).toFixed(1),c.rate.toFixed(2)+" atq/s","Alcance "+c.range.toFixed(1)]){const s=document.createElement("span");s.className="chip";s.textContent=t;fx.appendChild(s)}}
    const up=$("heroUp"),dk=$("heroDeck");up.hidden=dk.hidden=!h;
    if(h){
      const need=cardsNeed(id),price=h.lv<10?UPG[h.lv-1]:0,inDeck=P.deck.includes(id);
      $("heroProg").textContent=need?"Cartas: "+h.cards+"/"+need+". Cada nível soma +12% de dano e de vida, e as fusões herdam a média dos dois pais.":"Nível máximo alcançado.";
      up.textContent=need?"Evoluir · "+price+" moedas":"Nível máximo";up.disabled=!need||h.cards<need||P.coins<price;
      up.onclick=()=>{if(up.disabled)return;h.cards-=need;P.coins-=price;h.lv++;track("upgrades");persist();sfx("discover");renderHome();openHero(id)};
      dk.textContent=inDeck?"Tirar do deck":P.deck.length>=6?"Deck cheio (6)":"Pôr no deck";dk.disabled=(!inDeck&&P.deck.length>=6);
      dk.onclick=()=>{if(dk.disabled)return;if(inDeck)P.decks[P.activeDeck].cards=P.deck.filter(x=>x!==id);else P.decks[P.activeDeck].cards.push(id);syncActiveDeck();persist();sfx("summon");renderHome();openHero(id)};
    }else $("heroProg").textContent="";
    $("hero").classList.add("on");
  }catch(err){warnOnce("openHero:"+(err&&err.message||err),"Erro em openHero: "+err)}
}
$("heroClose").onclick=()=>$("hero").classList.remove("on");
$("hero").onclick=e=>{if(e.target===$("hero"))$("hero").classList.remove("on")};
function curIco(cur){
  if(cur==="g"){const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","gico");s.setAttribute("aria-hidden","true");s.innerHTML='<polygon points="12,2 21,9 12,22 3,9" fill="#9b4dff" stroke="#2d0c57" stroke-width="1.8" stroke-linejoin="round"/><polygon points="12,2 16,9 12,22 8,9" fill="#c78bff" opacity=".7"/><polygon points="12,2 8,9 3,9" fill="#e9c8ff" opacity=".8"/><polygon points="12,2 21,9 16,9" fill="#6d22c9" opacity=".75"/>';return s}
  const i=document.createElement("i");i.className="cico";return i;
}
let hToastT=0;
function hToast(msg){const t=$("hToast");if(!t)return;t.textContent=msg;t.classList.add("on");clearTimeout(hToastT);hToastT=setTimeout(()=>t.classList.remove("on"),2200)}
function grantHeroCards(id,qty){
  if(!C[id]||!isSchoolUnlocked(C[id].s))return false;
  let isNew=false,n=qty;
  if(!P.heroes[id]){P.heroes[id]={lv:1,cards:0};updateBestRar(id,C[id].rar);isNew=true;n--;if(P.deck.length<6)P.deck.push(id)}
  if(n>0)P.heroes[id].cards+=n;
  return isNew;
}
function shopState(){
  const d=today();
  if(!P.shop||P.shop.day!==d)P.shop={day:d,ref:0,bought:{}};
  return P.shop;
}
function dailySpecialOffer(){
  const st2=shopState(),R=rng(st2.day*9973+517);
  const avail=unlockedBases();
  const rars=["R","E","L"].filter(k=>DAILY_OFFER_CFG[k]&&avail.some(id=>C[id].rar===k));
  if(!rars.length)return null;
  const totW=rars.reduce((s,k)=>s+DAILY_OFFER_CFG[k].w,0);
  let rv=R()*totW,rar=rars[0];
  for(const k of rars){rv-=DAILY_OFFER_CFG[k].w;if(rv<0){rar=k;break}}
  let pool=avail.filter(id=>C[id].rar===rar&&!(P.heroes[id]&&P.heroes[id].lv>=10));
  if(!pool.length)pool=avail.filter(id=>C[id].rar===rar);
  const id=pool[Math.floor(R()*pool.length)];
  return id?{id,rar,qty:1,price:DAILY_OFFER_CFG[rar].price,cur:"g"}:null;
}
function shopOffers(){
  const st2=shopState(),R=rng(st2.day*31+st2.ref*7919+137);
  const pick=arr=>arr.length?arr[Math.floor(R()*arr.length)]:null;
  const avail=unlockedBases();
  const openOf=rar=>{const a=avail.filter(id=>C[id].rar===rar&&!(P.heroes[id]&&P.heroes[id].lv>=10));return a.length?a:avail.filter(id=>C[id].rar===rar)};
  const commons=openOf("C");
  const c1=pick(commons),c2=pick(commons.filter(id=>id!==c1))||c1;
  const rares=openOf("R"),r1=pick(rares),r2=pick(rares.filter(id=>id!==r1))||r1;
  // Baús não são vendidos (GDD 7): a 4ª oferta, que era um baú com desconto, virou uma 2ª carta rara
  return[
    {kind:"card",id:c1,qty:18,price:150,cur:"c",rar:"C"},
    {kind:"card",id:c2,qty:18,price:150,cur:"c",rar:"C"},
    {kind:"card",id:r1,qty:5,price:350,cur:"c",rar:"R"},
    {kind:"card",id:r2,qty:5,price:350,cur:"c",rar:"R"}
  ];
}
function fmtMidnight(){
  const now=new Date(),nxt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,0);
  const sec=Math.max(0,Math.floor((nxt-now)/1000)),h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;
  return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
}
let shopPop=null;
function renderShop(){
  const st2=shopState(),offers=shopOffers(),spOffer=dailySpecialOffer();
  $("shopTimer").textContent=fmtMidnight();
  const rb=$("bShopRef"),left=3-st2.ref;
  rb.textContent="";
  if(left>0){rb.append("Renovar (",left,"/3) · 20 ",curIco("g"));rb.disabled=P.gems<20}
  else{rb.textContent="Renovado (3/3)";rb.disabled=true}
  rb.onclick=()=>{if(rb.disabled)return;P.gems-=20;st2.ref++;const spB=st2.bought.sp;st2.bought=spB?{sp:1}:{};shopPop="ref";persist();sfx("buy");hToast("Ofertas renovadas!");renderHome()};
  const spBox=$("shopSpecial");
  if(spBox){
    spBox.textContent="";
    if(spOffer&&C[spOffer.id]){
      const c=C[spOffer.id],r=RAR[spOffer.rar],si=SCH[c.s],bought=!!st2.bought.sp,owned=!!P.heroes[spOffer.id];
      const el=document.createElement("div");
      el.className="dailyFeat"+(bought?" bought":"")+(shopPop==="sp"?" popBuy":"");
      el.style.borderColor=r.c;
      const info=document.createElement("div");info.className="dfInfo";
      const tag=document.createElement("div");tag.className="dfTag";tag.style.color=r.c;tag.textContent="Oferta do dia · "+r.n+" · "+si.n;
      const nm=document.createElement("div");nm.className="dfNm";nm.textContent=c.n;if(spOffer.rar==="L")nm.style.color="#ffb83d";
      const mt=document.createElement("div");mt.className="dfMt";mt.textContent="1 carta específica"+(!owned?" · Desbloqueia na coleção":"");
      info.append(tag,nm,mt);
      const btn=document.createElement("button");btn.className="btn go";
      if(bought){btn.textContent="Comprado";btn.disabled=true}
      else{btn.append(curIco("g"),String(spOffer.price));btn.disabled=P.gems<spOffer.price}
      btn.onclick=()=>{
        if(btn.disabled)return;
        P.gems-=spOffer.price;
        const isNew=grantHeroCards(spOffer.id,1);
        st2.bought.sp=1;shopPop="sp";track("shopBuys");persist(true);sfx(isNew?"win":"buy");
        hToast(isNew?c.n+" desbloqueado!":"+1 carta de "+c.n+"!");
        renderHome();
      };
      el.append(icon(c,60),info,btn);
      spBox.appendChild(el);
    }
  }
  const grid=$("shopDaily");grid.textContent="";
  offers.forEach((o,idx)=>{
    const card=document.createElement("div"),bought=!!st2.bought[idx],r=RAR[o.rar];
    card.className="shc"+(bought?" bought":"")+(shopPop==="d"+idx?" popBuy":"");
    card.style.borderColor=r.c;
    if(o.feat){const tg=document.createElement("div");tg.className="tag";tg.textContent="Destaque";tg.style.borderColor=r.c;tg.style.color=r.c;card.appendChild(tg)}
    else if(o.disc){const tg=document.createElement("div");tg.className="tag";tg.textContent="-25%";tg.style.borderColor=r.c;tg.style.color=r.c;card.appendChild(tg)}
    const nm=document.createElement("div"),qt=document.createElement("div"),btn=document.createElement("button");
    nm.className="nm";qt.className="qt";btn.className="btn go";
    if(o.kind==="card"){
      if(!o.id){
        nm.textContent="Cartas completas";qt.textContent="Todas no nível máximo";
        btn.textContent="Completo";btn.disabled=true;card.classList.add("bought");
        card.append(nm,qt,btn);grid.appendChild(card);return;
      }
      const c=C[o.id];
      card.appendChild(icon(c,58));
      nm.textContent=c.n;nm.style.color=o.rar==="L"?"#ffb83d":"";
      const owned=P.heroes[o.id];
      qt.innerHTML="<b>×"+o.qty+" "+(o.qty>1?"cartas":"carta")+"</b>"+(!owned?" · Desbloqueia":"");
      const can=(o.cur==="g"?P.gems:P.coins)>=o.price;
      if(bought){btn.textContent="Comprado";btn.disabled=true}
      else{btn.append(curIco(o.cur),String(o.price));btn.disabled=!can}
      btn.onclick=()=>{
        if(btn.disabled)return;
        if(o.cur==="g")P.gems-=o.price;else P.coins-=o.price;
        const isNew=grantHeroCards(o.id,o.qty);
        st2.bought[idx]=1;shopPop="d"+idx;track("shopBuys");persist(true);sfx(isNew?"win":"buy");
        hToast(isNew?c.n+" desbloqueado!":"+"+o.qty+" cartas de "+c.n+"!");
        renderHome();
      };
    }else{
      const ch=CHESTS[o.t];
      card.appendChild(drawChest(o.t,58));
      nm.textContent=ch.n;
      qt.innerHTML="<b>1 baú</b> · oferta do dia";
      const can=(o.cur==="g"?P.gems:P.coins)>=o.price;
      if(bought){btn.textContent="Comprado";btn.disabled=true}
      else{const old=document.createElement("s");old.textContent=o.orig;btn.append(curIco(o.cur),old,String(o.price));btn.disabled=!can}
      btn.onclick=()=>{
        if(btn.disabled)return;
        if(o.cur==="g")P.gems-=o.price;else P.coins-=o.price;
        P.chests[o.t]++;st2.bought[idx]=1;shopPop="d"+idx;track("shopBuys");persist(true);sfx("buy");
        hToast("+1 "+ch.n+" (abra na aba Baús)!");
        renderHome();
      };
    }
    card.append(nm,qt,btn);grid.appendChild(card);
  });
  const fix=$("shopFixed");fix.textContent="";
  const ex=document.createElement("div");ex.className="shRow"+(shopPop==="ex"?" popBuy":"");
  const exIco=document.createElement("div");exIco.style.cssText="width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;color:var(--gold);background:var(--moss2);border:1px solid var(--gold);border-radius:6px;flex:none";exIco.appendChild(curIco("c"));
  const exTx=document.createElement("div");exTx.className="tx";
  const exNm=document.createElement("div");exNm.className="nm";exNm.textContent="Saco de Moedas (+500)";
  const exMt=document.createElement("div");exMt.className="mt";exMt.textContent="Troque 10 gemas por 500 moedas.";
  exTx.append(exNm,exMt);
  const exBtn=document.createElement("button");exBtn.className="btn go";exBtn.append(curIco("g"),"10");exBtn.disabled=P.gems<10;
  exBtn.onclick=()=>{if(exBtn.disabled)return;P.gems-=10;P.coins+=500;shopPop="ex";track("shopBuys");persist(true);sfx("buy");hToast("+500 moedas!");renderHome()};
  ex.append(exIco,exTx,exBtn);fix.appendChild(ex);
  shopPop=null;
}
// ===== Altar de baús (GDD 7.1) =====
function altarList(){if(!Array.isArray(P.altar))P.altar=[];return P.altar}
function altarSt(c,now){return !c.end?"lock":c.end>now?"open":"ready"}
// Avança o altar: a vaga de espera entra quando há espaço; se nada está abrindo, o mais antigo trancado começa
// (a partir do fim do anterior, então a fila anda mesmo com o jogo fechado)
function altarTick(now){
  now=now||Date.now();const A=altarList();
  for(let g=0;g<12;g++){
    if(P.altarWait&&A.length<ALTAR_SLOTS){A.push({t:P.altarWait,at:now,end:0});P.altarWait=null}
    // relógio voltou no tempo: nenhum baú espera mais que o próprio tempo de abertura
    for(const c of A)if(c.end&&c.end>now+CHEST_TIME[c.t]*60000){c.end=now+CHEST_TIME[c.t]*60000;P.altarLast=c.end}
    if(A.some(c=>c.end&&c.end>now))break;
    const nx=A.find(c=>!c.end);if(!nx)break;
    nx.end=Math.max(Math.min(nx.at||now,now),Math.min(P.altarLast||0,now))+CHEST_TIME[nx.t]*60000;P.altarLast=nx.end;
  }
}
function altarSpeedup(min){altarTick();const op=altarList().find(c=>c.end&&c.end>Date.now());if(op){op.end=Math.max(Date.now(),op.end-min*60000);P.altarLast=op.end;altarTick()}}
// Entrega um baú: Madeira (e o que não tem tempo) fica pronto para abrir; o resto vai para o altar
function grantChest(t){
  if(!CHESTS[t])return{where:"none"};
  if(!CHEST_TIME[t]){P.chests[t]=(P.chests[t]||0)+1;return{where:"stock"}}
  altarTick();const A=altarList();
  if(A.length<ALTAR_SLOTS){A.push({t,at:Date.now(),end:0});altarTick();return{where:"altar"}}
  if((t==="o"||t==="l")&&!P.altarWait){P.altarWait=t;return{where:"wait"}}
  const c=chestConvert(t);P.coins+=c;return{where:"coins",coins:c};
}
function chestToast(t,r){
  const n=CHESTS[t]?CHESTS[t].n:"Baú";
  if(!r)return"";
  if(r.where==="stock")return"+1 "+n+"! Pronto para abrir.";
  if(r.where==="altar")return"+1 "+n+"! Foi para o altar.";
  if(r.where==="wait")return"+1 "+n+"! Altar cheio: ficou na vaga de espera.";
  if(r.where==="coins")return"Altar cheio: "+n+" virou +"+r.coins+" moedas.";
  return"";
}
function bagNext(){
  let b=P.bag;
  if(!b||!Array.isArray(b.seq)||!b.seq.length||b.i>=b.seq.length){
    const seq=[];for(const k in CHEST_BAG)for(let n=0;n<CHEST_BAG[k];n++)seq.push(k);
    for(let i=seq.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[seq[i],seq[j]]=[seq[j],seq[i]]}
    b=P.bag={seq,i:0};
  }
  return b.seq[b.i++];
}
function bagUntil(t){const b=P.bag;if(!b||!Array.isArray(b.seq))return null;for(let k=b.i;k<b.seq.length;k++)if(b.seq[k]===t)return k-b.i+1;return null}
function fmtLeft(ms){
  const sec=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s2=sec%60;
  return h?h+"h "+String(m).padStart(2,"0")+"m":m+":"+String(s2).padStart(2,"0");
}
const fmtDurMin=min=>min>=60?(min/60%1?(min/60).toFixed(1).replace(".",","):min/60)+" h":min+" min";
const skipCost=c=>Math.max(1,Math.ceil((c.end-Date.now())/60000*GEM_PER_MIN));
function altarOpen(i){
  altarTick();const A=altarList(),c=A[i];if(!c||altarSt(c,Date.now())!=="ready")return;
  A.splice(i,1);altarTick();P.chests[c.t]=(P.chests[c.t]||0)+1;openChest(c.t);
}
function altarSkip(i){
  altarTick();const A=altarList(),c=A[i];if(!c||altarSt(c,Date.now())!=="open")return;
  const cost=skipCost(c);
  if(P.gems<cost){sfx("no");hToast("Faltam gemas: abrir agora custa "+cost+".");return}
  P.gems-=cost;c.end=Date.now();P.altarLast=c.end;track("chestSkips");altarOpen(i);
}
function altarTap(i){
  const A=altarList(),c=A[i];
  if(!c){setTab("B");return}
  const st=altarSt(c,Date.now());
  if(st==="ready")altarOpen(i);else setTab("B");
}
let altarSig="";
function renderAltar(){
  altarTick();const now=Date.now(),A=altarList(),box=$("altar");if(!box)return;
  const sig=A.map(c=>c.t+altarSt(c,now)).join(",")+"|"+(P.altarWait||"");
  if(sig!==altarSig){
    altarSig=sig;box.textContent="";
    for(let i=0;i<ALTAR_SLOTS;i++){
      const c=A[i],el=document.createElement("button");el.type="button";
      if(!c){el.className="aSlot empty";el.textContent="vazio";el.onclick=()=>setTab("B")}
      else{const st=altarSt(c,now);el.className="aSlot "+st;el.append(drawChest(c.t,26));const tx=document.createElement("span");tx.className="aTx";tx.dataset.i=i;el.appendChild(tx);el.onclick=()=>altarTap(i);el.setAttribute("aria-label",CHESTS[c.t].n)}
      if(i===ALTAR_SLOTS-1&&P.altarWait){const w=document.createElement("span");w.className="aw";w.textContent="+1";w.title=CHESTS[P.altarWait].n+" na vaga de espera";el.appendChild(w)}
      box.appendChild(el);
    }
    if($("home").dataset.tab==="B")renderChestPanel();
  }
  box.querySelectorAll(".aTx").forEach(tx=>{const c=A[+tx.dataset.i];if(!c)return;const st=altarSt(c,now);tx.textContent=st==="ready"?"ABRIR":st==="open"?fmtLeft(c.end-now):fmtDurMin(CHEST_TIME[c.t])});
  document.querySelectorAll(".aCd").forEach(el=>{const c=A[+el.dataset.i];if(c&&c.end>now)el.textContent=fmtLeft(c.end-now)+" · abrir agora: "+skipCost(c)+" gemas"});
}
function renderChestPanel(){
  const box=$("chests");box.textContent="";box.className="altarPanel";
  const now=Date.now(),A=altarList();
  const hd=document.createElement("div");hd.className="aHead";
  const nO=bagUntil("o");
  hd.textContent="Cada vitória na campanha dá um baú. Madeira abre na hora; Prata ("+fmtDurMin(CHEST_TIME.p)+"), Ouro ("+fmtDurMin(CHEST_TIME.o)+") e Lendário ("+fmtDurMin(CHEST_TIME.l)+") vão para o altar de "+ALTAR_SLOTS+" espaços e abrem um por vez, mesmo com o jogo fechado. Cada vitória tira "+WIN_SPEEDUP_MIN+" min do baú que está abrindo."+(nO?" Próximo Baú de Ouro da campanha em "+nO+(nO===1?" vitória.":" vitórias."):"");
  box.appendChild(hd);
  const secT=(a,b2)=>{const d=document.createElement("div");d.className="secT";const x=document.createElement("span");x.textContent=a;const y=document.createElement("span");y.textContent=b2||"";d.append(x,y);box.appendChild(d)};
  const row=(t,title,meta,btns)=>{const r=document.createElement("div");r.className="ch";const tx=document.createElement("div");tx.className="tx";const nm=document.createElement("div");nm.className="nm";nm.textContent=title;if(t==="l")nm.style.color="#ffb83d";const mt=document.createElement("div");mt.className="mt";if(meta instanceof Node)mt.appendChild(meta);else mt.textContent=meta;tx.append(nm,mt);const bt=document.createElement("div");bt.className="bt";for(const b2 of btns)bt.appendChild(b2);r.append(drawChest(t,56),tx,bt);box.appendChild(r)};
  const mkBtn=(txt,go,fn,dis)=>{const b2=document.createElement("button");b2.className="btn"+(go?" go":"");b2.append(...[].concat(txt));b2.disabled=!!dis;b2.onclick=fn;return b2};
  secT("Altar",A.length+"/"+ALTAR_SLOTS);
  if(!A.length&&!P.altarWait){const e=document.createElement("div");e.className="aHead";e.textContent="Altar vazio. Vença fases para ganhar baús.";box.appendChild(e)}
  A.forEach((c,i)=>{
    const st=altarSt(c,now),ch=CHESTS[c.t];
    if(st==="ready")row(c.t,ch.n,"Pronto!",[mkBtn("Abrir",true,()=>altarOpen(i))]);
    else if(st==="open"){const sp=document.createElement("span");sp.className="aCd";sp.dataset.i=i;sp.textContent=fmtLeft(c.end-now);const cost=skipCost(c);row(c.t,ch.n,sp,[mkBtn([curIco("g"),String(cost)],true,()=>altarSkip(i),P.gems<cost)])}
    else row(c.t,ch.n,"Na fila · "+fmtDurMin(CHEST_TIME[c.t])+" para abrir",[]);
  });
  if(P.altarWait)row(P.altarWait,CHESTS[P.altarWait].n,"Vaga de espera: entra no altar quando abrir espaço.",[]);
  const stock=CHEST_ORD.filter(t=>(P.chests[t]||0)>0);
  if(stock.length){secT("Prontos para abrir","abrem na hora");for(const t of stock)row(t,CHESTS[t].n+" ×"+P.chests[t],"Abre na hora.",[mkBtn("Abrir",true,()=>openChest(t))])}
  secT("O que vem em cada baú","");
  for(const t of CHEST_ORD){
    const ch=CHESTS[t],tw=ch.w.C+ch.w.R+ch.w.E+ch.w.L,pc=k=>{const v=ch.w[k]/tw*100;return(v%1?v.toFixed(1).replace(".",","):v)+"%"};
    const probs=t==="l"?"Épico "+pc("E")+", lendário "+pc("L"):"Comum "+pc("C")+", raro "+pc("R")+", épico "+pc("E")+", lendário "+pc("L");
    const pLeft=Math.max(1,pityCap()-P.pity);
    row(t,ch.n,ch.slots+" sorteios e "+ch.coins[0]+" a "+ch.coins[1]+" moedas. "+probs+(ch.min?". Garante pelo menos 1 "+RAR[ch.min].n.toLowerCase():"")+(t==="o"?". Lendário garantido em "+pLeft+(pLeft===1?" baú":" baús")+" ("+P.pity+"/"+pityCap()+")":"")+". "+(CHEST_TIME[t]?"Abre em "+fmtDurMin(CHEST_TIME[t])+".":"Abre na hora."),[]);
  }
}
function renderChests(){altarSig="";renderAltar();renderChestPanel()}
// Tela de fim de partida: mostra o baú ganho
function renderOverChest(res,campaign){
  const box=$("oChest");box.textContent="";
  const main=(res||[])[0];
  if(!main||!CHESTS[main.t]){box.hidden=true;return}
  box.hidden=false;
  for(const r of res){
    const ch=CHESTS[r.t],wrap=document.createElement("div");wrap.style.cssText="display:flex;flex-direction:column;align-items:center;gap:4px";
    const nm=document.createElement("div");nm.className="ocNm";nm.textContent=ch.n;
    const mt=document.createElement("div");mt.className="ocMt";mt.textContent=ch.slots+" sorteios"+(ch.min?" · mín. "+RAR[ch.min].n.toLowerCase():"");
    const st=document.createElement("div");st.className="ocSt";
    const btns=document.createElement("div");btns.className="ocBtns";
    if(r.where==="stock"){
      st.textContent="Abre na hora!";
      const b=document.createElement("button");b.className="btn go";b.textContent="Abrir baú";
      b.onclick=()=>{if((P.chests[r.t]||0)<1)return;openChest(r.t);b.disabled=true;b.textContent="Aberto";st.textContent="Baú aberto."};
      btns.appendChild(b);
    }else if(r.where==="altar"){
      const A=altarList(),c=A.find(x=>x.t===r.t&&x.at>=Date.now()-60000)||A[A.length-1],stt=c?altarSt(c,Date.now()):"lock";
      st.textContent=stt==="open"?"Foi para o altar · abre em "+fmtLeft(c.end-Date.now()):"Foi para o altar · "+fmtDurMin(CHEST_TIME[r.t])+" quando chegar a vez";
    }else if(r.where==="wait"){
      st.textContent="Altar cheio: ficou na vaga de espera.";
    }else if(r.where==="coins"){
      st.textContent="Altar cheio: virou +"+r.coins+" moedas.";
      // Trocar: o baú novo entra no lugar de um que ainda não começou a abrir; o trocado vira moedas
      altarList().forEach((c,i)=>{
        if(c.end)return;
        const b=document.createElement("button");b.className="btn";b.textContent="Trocar pelo "+CHESTS[c.t].n;
        b.onclick=()=>{const A=altarList();if(A[i]!==c||c.end)return;P.coins+=chestConvert(c.t)-r.coins;A[i]={t:r.t,at:Date.now(),end:0};r.where="altar";altarTick();persist(true);renderOverChest(res,campaign);renderHome()};
        btns.appendChild(b);
      });
    }
    wrap.append(drawChest(r.t,72),nm,mt,st,btns);box.appendChild(wrap);
  }
  if(campaign){const nO=bagUntil("o");if(nO){const cy=document.createElement("div");cy.className="ocCyc";cy.textContent="Próximo Baú de Ouro em "+nO+(nO===1?" vitória":" vitórias");box.appendChild(cy)}}
}
function openChest(t){
  const ch=CHESTS[t];if(!(P.chests[t]>0))return;P.chests[t]--;
  const coins=ch.coins[0]+Math.floor(Math.random()*(ch.coins[1]-ch.coins[0]+1)),got={},rs=[];
  const roll=()=>{let tot=0;for(const k in ch.w)tot+=ch.w[k];let r=Math.random()*tot;for(const k in ch.w){r-=ch.w[k];if(r<0)return k}return"C"};
  for(let i=0;i<ch.slots;i++)rs.push(roll());
  if(ch.min&&!rs.some(r=>"CREL".indexOf(r)>="CREL".indexOf(ch.min)))rs[0]=ch.min;
  if(t==="o"){const pCap=pityCap();P.pity++;if(rs.includes("L"))P.pity=0;else if(P.pity>=pCap){rs[1]="L";P.pity=0}}
  track("chests");
  const allowNewLeg=t==="o"||t==="l";
  const basePool=unlockedBases();
  for(const r of rs){
    let r2=r,pool=basePool.filter(id=>C[id].rar===r2);
    if(r2==="L"&&!allowNewLeg){const ownedL=pool.filter(id=>P.heroes[id]);if(ownedL.length)pool=ownedL;else{r2="E";pool=basePool.filter(id=>C[id].rar==="E")}}
    if(!pool.length){
      for(const fb of["E","R","C","L"]){const fp=basePool.filter(id=>C[id].rar===fb);if(fp.length){r2=fb;pool=fp;break}}
    }
    let nonMax=pool.filter(id=>!(P.heroes[id]&&P.heroes[id].lv>=10));
    if(nonMax.length)pool=nonMax;
    else if(r2==="C"||r2==="R"){
      let nr=r2==="C"?"R":"E",np=basePool.filter(id=>C[id].rar===nr&&!(P.heroes[id]&&P.heroes[id].lv>=10));
      if(!np.length&&nr==="R"){nr="E";np=basePool.filter(id=>C[id].rar==="E"&&!(P.heroes[id]&&P.heroes[id].lv>=10))}
      if(np.length){r2=nr;pool=np}
    }
    // peso anti-duplicata (GDD 7): herói que o jogador ainda não tem pesa CHEST_NEW_W, os outros 1
    let id=pool[pool.length-1];{const ws=pool.map(x=>P.heroes[x]?1:CHEST_NEW_W),tw=ws.reduce((a,b)=>a+b,0);let q=Math.random()*tw;for(let i=0;i<pool.length;i++){q-=ws[i];if(q<0){id=pool[i];break}}}
    if(!id||!isSchoolUnlocked(C[id].s))continue;
    got[id]=(got[id]||0)+(r2==="C"?3+Math.floor(Math.random()*3):r2==="R"?2+Math.floor(Math.random()*3):r2==="E"?2+Math.floor(Math.random()*2):1);
  }
  const rows=[];
  for(const id in got){let n=got[id],isNew=false;if(!P.heroes[id]){P.heroes[id]={lv:1,cards:0};updateBestRar(id,C[id].rar);isNew=true;n--;if(P.deck.length<6)P.deck.push(id)}P.heroes[id].cards+=n;rows.push({id,n,isNew})}
  rows.sort((a,b)=>"CREL".indexOf(C[b.id].rar)-"CREL".indexOf(C[a.id].rar));
  P.coins+=coins;persist(true);sfx(rows.some(r=>r.isNew)?"win":"discover");
  $("lootName").textContent=ch.n;const list=$("lootList");list.textContent="";
  rows.forEach((r,i)=>{const c=C[r.id],el=document.createElement("div");el.className="lt";el.style.borderLeftColor=RAR[c.rar].c;el.style.animationDelay=(i*0.18)+"s";
    const tx=document.createElement("div"),n=document.createElement("div");n.className="n";n.textContent=c.n;const d=document.createElement("div");d.className="d";d.style.color=RAR[c.rar].c;d.textContent=RAR[c.rar].n+(r.n>0?" · +"+r.n+" cartas":"");tx.append(n,d);el.append(icon(c,48),tx);
    if(r.isNew){const nw=document.createElement("div");nw.className="new";nw.textContent="NOVO";el.appendChild(nw)}list.appendChild(el)});
  const cr=document.createElement("div");cr.className="lt";cr.style.borderLeftColor="#e4b548";cr.style.animationDelay=(rows.length*0.18)+"s";const cn=document.createElement("div");cn.className="n";cn.textContent="+"+coins+" moedas";cr.appendChild(cn);list.appendChild(cr);
  $("loot").classList.add("on");renderHome();
}
$("lootOk").onclick=()=>$("loot").classList.remove("on");
const CODES=[
  {hash:"e8b414fd9df746b943521b5c0806aab60875a18974611713ba72a22d5c6e24a6",reward:{coins:500,gems:50},reuse:false},
  {hash:"4a12dd636d33d33ab2a5d1c1e6988bbe0b36ee7bb8e633022afdf77efb28d622",reward:{chests:{o:1}},reuse:false},
  {hash:"c4209537e9b55fd5cb1eb544ac7345d8212b09b439ba19b99890e103b36031f9",reward:{chests:{l:1}},reuse:false},
  {hash:"90e467fbd9f21e5ace8fe1450a8847b2e8200cf4c799cd9a85a656d8e5cfeeec",reward:{coins:1000,gems:1000},reuse:true},
  {hash:"62e0f844e80e8278dc54a64b8cdb1aff82c50a3f5f729bea9fb247593f61efb7",reward:{testGod:"auto"},reuse:true},
  {hash:"47cf3b8de5edbae16dcea6ac28613dce746e87aab0e0a0ee7f4c213406ee9189",reward:{testGod:"drag"},reuse:true}
];
let testGodIdx=0;
const TEST_GOD_PAIRS={
  solD:["serafim","fenixI"],
  infernoD:["dragao","vulcano"],
  invernoD:["glacial","valqC"],
  gaiaD:["vida","arvoreS"],
  trovaoD:["trovao","hidra"],
  abismoD:["abismo","inferno"]
};
window.testGod=function(id,resetFirst){
  const isDrag=id==="drag";
  const gid=(!isDrag&&id&&TEST_GOD_PAIRS[id])?id:GODS[(testGodIdx++)%GODS.length];
  const pair=TEST_GOD_PAIRS[gid];
  if(resetFirst){delete P.found[gid];if(P.foundR)delete P.foundR[gid]}
  $("codes").classList.remove("on");
  $("grim").classList.remove("on");
  startPhase({r:0,s:1,hard:false,endless:false});
  G.units=[];G.traps=[];
  const a=addUnit(pair[0],1,0,"L",1.5);
  const b=addUnit(pair[1],2,0,"L",1.5);
  if(isDrag){toast("Arraste para testar!","Arraste um nível 4 Lendário sobre o outro.");return}
  fuse(a,b);
};
function sha256Fb(str){
  const b=new TextEncoder().encode(str),len=b.length,bitLen=len*8,tot=((len+9+63)&~63);
  const m=new Uint8Array(tot);m.set(b);m[len]=0x80;
  const dv=new DataView(m.buffer);dv.setUint32(tot-4,bitLen>>>0,false);dv.setUint32(tot-8,Math.floor(bitLen/4294967296),false);
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const R=(x,n)=>(x>>>n)|(x<<(32-n)),W=new Uint32Array(64);
  for(let o=0;o<tot;o+=64){
    for(let i=0;i<16;i++)W[i]=dv.getUint32(o+i*4,false);
    for(let i=16;i<64;i++)W[i]=(W[i-16]+(R(W[i-15],7)^R(W[i-15],18)^(W[i-15]>>>3))+W[i-7]+(R(W[i-2],17)^R(W[i-2],19)^(W[i-2]>>>10)))>>>0;
    let[a,b2,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){
      const t1=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+W[i])>>>0;
      const t2=((R(a,2)^R(a,13)^R(a,22))+((a&b2)^(a&c)^(b2&c)))>>>0;
      h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b2;b2=a;a=(t1+t2)>>>0;
    }
    H=[(H[0]+a)>>>0,(H[1]+b2)>>>0,(H[2]+c)>>>0,(H[3]+d)>>>0,(H[4]+e)>>>0,(H[5]+f)>>>0,(H[6]+g)>>>0,(H[7]+h)>>>0];
  }
  return H.map(v=>v.toString(16).padStart(8,"0")).join("");
}
async function sha256Hex(str){
  if(window.crypto&&crypto.subtle){
    try{const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(str));return Array.from(new Uint8Array(buf),x=>x.toString(16).padStart(2,"0")).join("")}catch(e){}
  }
  return sha256Fb(str);
}
async function redeemCode(){
  const inp=$("cIn"),res=$("cRes"),raw=inp.value.trim().toUpperCase();
  res.textContent="";
  if(!raw){const b=document.createElement("div");b.className="cBox err";b.textContent="Código inválido";res.appendChild(b);sfx("no");return}
  const h=await sha256Hex(raw),entry=CODES.find(x=>x.hash===h);
  if(!entry){const b=document.createElement("div");b.className="cBox err";b.textContent="Código inválido";res.appendChild(b);sfx("no");return}
  if(!entry.reuse&&P.codes.includes(h)){const b=document.createElement("div");b.className="cBox err";b.textContent="Código já resgatado";res.appendChild(b);sfx("no");return}
  if(!entry.reuse)P.codes.push(h);
  const rw=entry.reward;
  if(rw.testGod){
    inp.value="";
    if(rw.testGod==="drag")window.testGod("drag",false);
    else window.testGod(null,false);
    return;
  }
  const box=document.createElement("div"),tit=document.createElement("div"),its=document.createElement("div");
  box.className="cBox ok";tit.className="ctit";tit.textContent="Código resgatado!";its.className="citems";
  if(rw.coins){P.coins+=rw.coins;const it=document.createElement("div");it.className="cit";it.style.color="var(--gold)";it.append(curIco("c"),"+"+rw.coins+" moedas");its.appendChild(it)}
  if(rw.gems){P.gems+=rw.gems;const it=document.createElement("div");it.className="cit";it.style.color="#d79bff";it.append(curIco("g"),"+"+rw.gems+" gemas");its.appendChild(it)}
  if(rw.chests)for(const k in rw.chests){const n=rw.chests[k];if(CHESTS[k]&&n>0){P.chests[k]=(P.chests[k]||0)+n;const it=document.createElement("div");it.className="cit";it.append(drawChest(k,22),"+"+n+" "+CHESTS[k].n);its.appendChild(it)}}
  box.append(tit,its);res.appendChild(box);
  inp.value="";persist();sfx("win");renderHome();
}
$("hCodes").onclick=()=>{$("cIn").value="";$("cRes").textContent="";$("codes").classList.add("on");setTimeout(()=>$("cIn").focus(),50)};
$("cClose").onclick=()=>$("codes").classList.remove("on");
$("codes").onclick=e=>{if(e.target===$("codes"))$("codes").classList.remove("on")};
$("cGo").onclick=()=>redeemCode();
$("cIn").addEventListener("keydown",e=>{if(e.key==="Enter")redeemCode()});
let curRealm=0,curHard=false,realmInited=false,preSpec=null,mapSwiped=false;
function initRealm(){
  if(realmInited)return;realmInited=true;
  for(let r=REALMS.length-1;r>=0;r--)if(isStageOpen(r,1,false)){curRealm=r;break}
}
function foeIcon(k,th,size){
  const el=document.createElement("canvas"),S=size*2;el.width=el.height=S;el.style.width=el.style.height=size+"px";el.className="ico";
  const c=el.getContext("2d"),ek=k==="boss"?BOSS[th][0]:EART[k],im=IMG[ek]||IMG[EART[k]];
  if(im){const sc2=Math.min(S*0.92/im.width,S*0.92/im.height),w=im.width*sc2,h=im.height*sc2;c.drawImage(im,(S-w)/2,(S-h)/2,w,h);return el}
  const F=FOES[th],lk=k==="g"?F.g:(k==="r"||k==="m")?F.r:k==="b"?F.b:k==="boss"?F.boss:XL[k],p=lk[0].split(",");
  c.save();c.translate(S/2,S*0.58);c.scale(S*0.76,S*0.76);paintHero(c,{r:p[0],c:p[1],a:p[2],b:false,t:k==="boss"?3:1},lk[1],k==="boss"?45:0,true,0);c.restore();
  return el;
}
function predictedFoes(ph){
  const seen=new Set();
  for(let n=1;n<=ph.waves;n++){for(const k of pool(ph.r,n))seen.add(k);if(n>=3&&n%4===3)seen.add("m")}
  if(ph.affix&&ph.affix.fly)seen.add("f");
  if(ph.affix&&ph.affix.shield)seen.add("a");
  const ord=["g","r","b","a","f","h","l","s","m"].filter(k=>seen.has(k));
  if(ph.type==="boss")ord.push("boss");
  return ord;
}
function drawRealmBg(){
  const stage=$("rStage"),cv2=$("rBg");if(!stage||!cv2)return;
  const rm=REALMS[curRealm],tn=rm.th;
  const url=MAPBG[tn];
  const im=loadBg(url,()=>{if(REALMS[curRealm]&&REALMS[curRealm].th===tn)renderRealmMap()});
  if(curRealm+1<REALMS.length)loadBg(MAPBG[REALMS[curRealm+1].th]);
  if(im){
    stage.classList.add("hasImg");
    stage.style.backgroundImage=`url("${url}")`;
    return;
  }
  stage.classList.remove("hasImg");
  stage.style.backgroundImage="";
  const w=stage.clientWidth,h=stage.clientHeight;if(w<20||h<20)return;
  const dp=Math.min(2,window.devicePixelRatio||1);
  cv2.width=Math.round(w*dp);cv2.height=Math.round(h*dp);
  const b=cv2.getContext("2d");b.setTransform(dp,0,0,dp,0,0);
  const th=TH[tn],R=rng(901+curRealm*37);
  // fundo com gradiente atmosférico
  const g=b.createLinearGradient(0,0,0,h);
  g.addColorStop(0,th.out);g.addColorStop(0.45,th.b2);g.addColorStop(1,th.g);
  b.fillStyle=g;b.fillRect(0,0,w,h);
  // lua / sol / brilho ao fundo
  const gx=w*(0.76-curRealm*0.04),gy=h*0.18;
  const orb=b.createRadialGradient(gx,gy,4,gx,gy,w*0.28);
  const glowCol=tn==="lava"?"#ff6a2b":tn==="abyss"?"#a66bff":tn==="snow"?"#e6f5ff":tn==="sand"?"#ffe29c":tn==="swamp"?"#7dffb3":"#e9f28a";
  orb.addColorStop(0,glowCol+"66");orb.addColorStop(1,glowCol+"00");
  b.fillStyle=orb;b.beginPath();b.arc(gx,gy,w*0.28,0,7);b.fill();
  // silhuetas temáticas do reino
  b.fillStyle=th.out;b.globalAlpha=0.55;
  if(tn==="forest"||tn==="swamp"){
    for(let x=-10;x<w+20;x+=22+R()*18){
      const th2=34+R()*48,by=h*(0.24+R()*0.18);
      b.beginPath();b.moveTo(x-16,by+40);b.lineTo(x,by-th2);b.lineTo(x+16,by+40);b.closePath();b.fill();
    }
  }else if(tn==="sand"){
    b.beginPath();b.moveTo(0,h*0.36);b.quadraticCurveTo(w*0.25,h*0.22,w*0.52,h*0.34);b.quadraticCurveTo(w*0.8,h*0.44,w,h*0.28);b.lineTo(w,h);b.lineTo(0,h);b.closePath();b.fill();
    b.fillStyle=th.b1;b.globalAlpha=0.35;
    b.beginPath();b.moveTo(w*0.12,h*0.32);b.lineTo(w*0.24,h*0.15);b.lineTo(w*0.36,h*0.32);b.closePath();b.fill();
    b.beginPath();b.moveTo(w*0.64,h*0.34);b.lineTo(w*0.75,h*0.18);b.lineTo(w*0.86,h*0.34);b.closePath();b.fill();
  }else if(tn==="snow"){
    b.beginPath();b.moveTo(0,h*0.36);
    for(let i=1;i<=6;i++)b.lineTo(w*(i/6),h*(i%2?0.14+R()*0.08:0.32+R()*0.06));
    b.lineTo(w,h);b.lineTo(0,h);b.closePath();b.fill();
  }else if(tn==="lava"){
    b.beginPath();b.moveTo(w*0.15,h*0.42);b.lineTo(w*0.42,h*0.14);b.lineTo(w*0.58,h*0.14);b.lineTo(w*0.85,h*0.42);b.closePath();b.fill();
    b.strokeStyle="#ff6a2b66";b.lineWidth=3;
    for(let i=0;i<5;i++){b.beginPath();b.moveTo(w*(0.44+i*0.03),h*0.15);b.quadraticCurveTo(w*(0.3+R()*0.4),h*0.45,w*(0.15+R()*0.7),h);b.stroke()}
  }else{
    for(let i=0;i<7;i++){const sx=w*(0.06+i*0.145),sh=40+R()*55;b.beginPath();b.moveTo(sx-10,h*0.38);b.lineTo(sx,h*0.38-sh);b.lineTo(sx+10,h*0.38);b.closePath();b.fill()}
  }
  // manchas de terreno e partículas do tema
  b.globalAlpha=0.22;
  for(let i=0;i<24;i++){b.fillStyle=R()<0.5?th.b1:th.b2;b.beginPath();b.ellipse(R()*w,h*0.2+R()*h*0.8,18+R()*34,8+R()*14,0,0,7);b.fill()}
  b.globalAlpha=0.55;b.fillStyle=th.amb[0];
  for(let i=0;i<26;i++){b.beginPath();b.arc(R()*w,R()*h,1.2+R()*2,0,7);b.fill()}
  // marca d'água sutil do chefe no topo
  const bim=IMG[BOSS[tn][0]];
  if(bim){b.globalAlpha=0.2;const bh=h*0.34,bw=bim.width*(bh/bim.height);b.drawImage(bim,w*0.5-bw/2,h*0.01,bw,bh)}
  b.globalAlpha=1;
  if(curHard){const hg=b.createRadialGradient(w/2,h/2,h*0.15,w/2,h/2,w*0.75);hg.addColorStop(0,"#0000");hg.addColorStop(1,"#7a0e1d77");b.fillStyle=hg;b.fillRect(0,0,w,h)}
  const vg=b.createLinearGradient(0,0,0,h);vg.addColorStop(0,"#0005");vg.addColorStop(0.5,"#0000");vg.addColorStop(1,"#0007");b.fillStyle=vg;b.fillRect(0,0,w,h);
}
function switchRealm(next,dir){
  if(next<0||next>=REALMS.length||next===curRealm)return;
  curRealm=next;if(curHard&&!realmDone(curRealm))curHard=false;
  const map=$("rMap");map.classList.remove("slideL","slideR");void map.offsetWidth;
  if(dir)map.classList.add(dir>0?"slideL":"slideR");
  sfx("summon");renderRealmMap();
}
function renderRealmMap(){
  initRealm();
  if(curHard&&!realmDone(curRealm))curHard=false;
  const rm=REALMS[curRealm],done=realmDone(curRealm);
  $("rTitle").textContent=(curRealm+1)+". "+rm.n;
  $("rPrev").disabled=curRealm<=0;$("rNext").disabled=curRealm>=REALMS.length-1;
  const hb=$("rHard");hb.disabled=!done;hb.classList.toggle("on",curHard);hb.setAttribute("aria-pressed",curHard);
  hb.textContent=curHard?"Difícil":done?"Normal":"Difícil 🔒";
  const dots=$("rDots");dots.textContent="";
  REALMS.forEach((r2,i)=>{
    const d=document.createElement("button");
    d.className=(i===curRealm?"on":"")+(isStageOpen(i,1,false)?"":" lk");
    d.setAttribute("aria-label",r2.n);
    d.onclick=()=>switchRealm(i,i>curRealm?1:-1);
    dots.appendChild(d);
  });
  const map=$("rMap");map.classList.toggle("hard",curHard);
  const tag=$("rTag");tag.className="rTag"+(curHard?" hard":"");
  const rOpen=isStageOpen(curRealm,1,false);
  tag.textContent=curHard?"Modo Difícil · Vida ×1,8 · Recomp. ×2 · +1 gema":rOpen?("Reino "+(curRealm+1)+"/6 · deslize para trocar"):"Conclua o reino anterior";
  drawRealmBg();
  const stage=$("rStage"),useMapImg=stage&&stage.classList.contains("hasImg");
  const pts=useMapImg?(MAPNODES[rm.th]||MAPNODES.forest).map(([x,y])=>[x*100,y*100]):NODES;
  // caminho sinuoso SVG ligando os 10 medalhões
  const svg=$("rPath");svg.textContent="";
  let dPath="M "+pts[0][0]+" "+pts[0][1];
  for(let i=0;i<pts.length-1;i++){
    const a=pts[i],c=pts[i+1],mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;
    const cx1=(a[0]+mx)/2,cy1=a[1],cx2=(mx+c[0])/2,cy2=c[1];
    dPath+=` C ${cx1} ${cy1}, ${cx2} ${cy2}, ${c[0]} ${c[1]}`;
  }
  const ns="http://www.w3.org/2000/svg";
  const pOut=document.createElementNS(ns,"path");pOut.setAttribute("d",dPath);pOut.setAttribute("fill","none");pOut.setAttribute("stroke","#000000aa");pOut.setAttribute("stroke-width","6");pOut.setAttribute("vector-effect","non-scaling-stroke");pOut.setAttribute("stroke-linecap","round");
  const pIn=document.createElementNS(ns,"path");pIn.setAttribute("d",dPath);pIn.setAttribute("fill","none");pIn.setAttribute("stroke",curHard?"#ff7a5cbb":"#e4b548bb");pIn.setAttribute("stroke-width","3");pIn.setAttribute("vector-effect","non-scaling-stroke");pIn.setAttribute("stroke-dasharray","8 7");pIn.setAttribute("stroke-linecap","round");
  svg.append(pOut,pIn);
  // 10 medalhões
  const nodes=$("rNodes");nodes.textContent="";
  let nextS=0;for(let s=1;s<=10;s++)if(isStageOpen(curRealm,s,curHard)&&stageStars(curRealm,s,curHard)===0){nextS=s;break}
  for(let s=1;s<=10;s++){
    const open=isStageOpen(curRealm,s,curHard),st2=stageStars(curRealm,s,curHard),tp=stageType(s),info=ST_INFO[tp],[nx,ny]=pts[s-1];
    const btn=document.createElement("button");
    btn.className="mnode "+tp+(st2>0?" done":"")+(open?"":" lock")+(s===nextS?" next":"");
    btn.style.left=nx+"%";btn.style.top=ny+"%";
    btn.setAttribute("aria-label",rm.n+" fase "+s+" ("+info.n+")");
    const med=document.createElement("div");med.className="med";
    if(tp==="boss"){med.innerHTML="<span>☠</span><small>10</small>"}
    else if(info.ico){med.innerHTML="<span>"+s+"</span><small>"+info.ico+"</small>"}
    else med.textContent=String(s);
    const ms=document.createElement("div");ms.className="ms";
    for(let k=0;k<3;k++){const sp=document.createElement(k<st2?"span":"s");sp.textContent="★";ms.appendChild(sp)}
    btn.append(med,ms);
    btn.onclick=()=>{if(mapSwiped)return;if(!open){sfx("no");hToast("Conclua a fase anterior primeiro");return}openPre(curRealm,s,curHard)};
    nodes.appendChild(btn);
  }
  // rola suavemente para centralizar o próximo nó no mapa rolável
  if(useMapImg&&!DEBUG_NODES){
    const focusS=nextS||1,fy=pts[focusS-1][1]/100;
    requestAnimationFrame(()=>{const sh=stage.clientHeight,vh=map.clientHeight;if(sh>vh)map.scrollTop=Math.max(0,Math.min(sh-vh,fy*sh-vh*0.55))});
  }
  if(DEBUG_NODES){const dbg=$("rDbg");dbg.classList.add("on");if(!dbg.textContent)dbg.textContent="DEBUG ?nodes=1 ("+rm.th+"): toque no mapa para ver [x, y]"}
  // barra de estrelas do reino e baús 10/20/30
  const tot=realmStars(curRealm);
  $("rStars").textContent="★ "+tot+"/30";
  $("rProg").style.width=Math.min(100,Math.round(tot/30*100))+"%";
  const rc=$("rChests");rc.textContent="";
  for(const[needSt,ct]of REALM_CHESTS){
    const ck=curRealm+"_"+needSt,got=!!P.rChests[ck],ready=!got&&tot>=needSt;
    const b=document.createElement("button");
    b.className="rCh"+(ready?" ready":got?" got":"");
    b.append(drawChest(ct,18),got?"✓":needSt+"★");
    b.title=CHESTS[ct].n+" ("+needSt+" estrelas)";
    b.onclick=()=>{
      if(got){hToast("Baú já resgatado");return}
      if(!ready){sfx("no");hToast("Alcance "+needSt+" estrelas neste reino ("+tot+"/"+needSt+")");return}
      P.rChests[ck]=1;const rr=grantChest(ct);persist();sfx("discover");
      hToast(chestToast(ct,rr));renderHome();
    };
    rc.appendChild(b);
  }
  // Fenda Sem Fim
  const endOpen=realmDone(5),eb=$("rEnd");
  eb.classList.toggle("lock",!endOpen);
  $("rEndMt").textContent=endOpen?("Ondas sem fim"+(P.best?" · recorde: onda "+P.best:" · toque para jogar")):"Conclua a fase 10 de Portões do Abismo para liberar";
  eb.onclick=()=>{if(!endOpen){sfx("no");hToast("Conclua o Reino 6 para liberar a Fenda Sem Fim");return}startPhase({endless:true})};
}
function openPre(r,s,hard){
  preSpec={r,s,hard:!!hard,endless:false};
  const ph=makeStage(r,s,hard),info=ST_INFO[ph.type],prevSt=stageStars(r,s,hard);
  $("preTitle").textContent=ph.rn+" · Fase "+s;
  const tg=$("preTags");tg.textContent="";
  const addChip=(txt,col)=>{const sp=document.createElement("span");sp.className="chip";sp.textContent=txt;if(col)sp.style.borderColor=col;tg.appendChild(sp)};
  addChip((info.ico?info.ico+" ":"")+info.n,info.c);
  if(hard)addChip("Modo Difícil (vida ×1,8)","#ff7a5c");
  addChip("Dificuldade ×"+ph.hpFactor.toFixed(2));
  const pm=$("preMod");
  if(ph.affix){pm.hidden=false;pm.innerHTML="<b>Elite · "+ph.affix.n+":</b> "+ph.affix.desc+". Recompensas em moedas e XP dobradas (×2)."}
  else if(ph.chal){pm.hidden=false;pm.innerHTML="<b>Desafio · "+ph.chal.n+":</b> "+ph.chal.d}
  else if(ph.type==="treasure"){pm.hidden=false;pm.innerHTML="<b>Tesouro:</b> ondas curtas com inimigos valiosos e o <b>triplo de moedas (×3)</b>."}
  else if(ph.type==="boss"){pm.hidden=false;pm.innerHTML="<b>Chefe do Reino:</b> "+BOSS[ph.th][1]+" aparece na onda 10"+(!P.bosses[ph.th]?" · +15 gemas na 1ª vitória!":".")}
  else if(hard){pm.hidden=false;pm.innerHTML="<b>Modo Difícil:</b> inimigos com vida ×1,8 · recompensas ×2 e +1 gema por vitória."}
  else pm.hidden=true;
  $("preWaves").textContent=ph.waves+" ondas";
  const pf=$("preFoes");pf.textContent="";
  for(const k of predictedFoes(ph)){
    const el=document.createElement("div");el.className="pFoe"+(k==="boss"?" boss":"");
    const nm=k==="boss"?BOSS[ph.th][1]:ET[k].n.charAt(0).toUpperCase()+ET[k].n.slice(1);
    el.append(foeIcon(k,ph.th,24),nm);pf.appendChild(el);
  }
  const po=$("preObjs");po.textContent="";
  const objs=["Vencer a fase","Manter a muralha acima de 70%",ph.star3.t];
  objs.forEach((txt,idx)=>{
    const row=document.createElement("div");const doneObj=prevSt>idx;
    row.className="pObj"+(doneObj?" ok":"");
    const ic=document.createElement("span");ic.className="stI"+(doneObj?"":" off");ic.textContent=doneObj?"★":"☆";
    row.append(ic,txt);po.appendChild(row);
  });
  const pr=$("preRew");pr.textContent="";
  const eMult=ph.type==="elite"?2:1,hMult=hard?2:1,cMult=ph.type==="treasure"?3:eMult,first=!prevSt;
  const estCoins=Math.round((10*ph.waves+90)*cMult*hMult);
  const estXp=Math.round(((5+2*r)*ph.waves+(40+20*r+30)*(first?1:0.5))*eMult*hMult);
  const addRew=(txt,col)=>{const sp=document.createElement("span");sp.className="chip";sp.textContent=txt;if(col)sp.style.borderColor=col;pr.appendChild(sp)};
  addRew("Até "+estCoins+" moedas","#e4b548");
  addRew("~"+estXp+" XP");
  {const nO=bagUntil("o");addRew(first&&ph.type==="boss"?(r>=5?"Baú Lendário garantido":"Baú de Ouro garantido"):"1 baú"+(nO===1?" (próximo é Ouro!)":""),"#e4b548");
   altarTick();if(altarList().length>=ALTAR_SLOTS)addRew("Altar cheio","#d0604a")}
  if(prevSt<3)addRew("3★: +5 gemas","#c07bff");
  if(ph.type==="boss"&&!P.bosses[ph.th])addRew("1ª vez chefe: +15 gemas","#c07bff");
  if(hard)addRew("Vitória Difícil: +1 gema","#ff7a5c");
  const renderPreDeck=()=>{
    syncActiveDeck();
    const tabs=$("preDeckTabs");tabs.textContent="";
    for(let i=0;i<3;i++){
      const d=P.decks[i],b=document.createElement("button");b.className="dkTab";
      b.setAttribute("aria-selected",i===P.activeDeck);
      const sp=document.createElement("span");sp.textContent=d.name;
      const sm=document.createElement("small");sm.textContent=d.cards.length+"/6";
      b.append(sp,sm);
      b.onclick=()=>{if(P.activeDeck===i)return;setActiveDeck(i);persist();sfx("summon");renderPreDeck();renderHeroes()};
      tabs.appendChild(b);
    }
    const dk=$("preDeck");dk.textContent="";
    for(let i=0;i<6;i++){
      const id=P.deck[i],sl=document.createElement("div");sl.className="pSlot";
      if(id){sl.style.borderColor=SCH[C[id].s].c;sl.appendChild(icon(C[id],36))}
      dk.appendChild(sl);
    }
    const nSch=deckSchools();
    $("preSch").textContent=P.deck.length+"/6 · "+nSch+(nSch===1?" escola":" escolas");
    const emptyDeck=!P.deck.length;
    const badDeck=!!(ph.chal&&ph.chal.k==="twoSch"&&nSch>2);
    const warn=$("preWarn");
    if(emptyDeck){warn.hidden=false;warn.textContent="Este deck está vazio. Selecione outro deck acima ou toque em Editar deck."}
    else if(badDeck){warn.hidden=false;warn.textContent="Seu deck tem "+nSch+" escolas. Reduza para no máximo 2 escolas ou troque de deck para jogar."}
    else warn.hidden=true;
    $("prePlay").disabled=emptyDeck||badDeck;
  };
  renderPreDeck();
  const pb=$("prePlay");
  pb.onclick=()=>{if(pb.disabled)return;$("pre").classList.remove("on");startPhase(preSpec)};
  $("pre").classList.add("on");
}
$("preClose").onclick=()=>$("pre").classList.remove("on");
$("pre").onclick=e=>{if(e.target===$("pre"))$("pre").classList.remove("on")};
$("preEdit").onclick=()=>{$("pre").classList.remove("on");setTab("H")};
$("rPrev").onclick=()=>switchRealm(curRealm-1,-1);
$("rNext").onclick=()=>switchRealm(curRealm+1,1);
$("rHard").onclick=()=>{if(!realmDone(curRealm))return;curHard=!curHard;sfx("summon");renderRealmMap()};
(()=>{
  const map=$("rMap"),stage=$("rStage");let sx=0,sy=0,down=false;
  map.addEventListener("pointerdown",e=>{sx=e.clientX;sy=e.clientY;down=true;mapSwiped=false});
  map.addEventListener("pointermove",e=>{if(!down)return;if(Math.abs(e.clientX-sx)>18&&Math.abs(e.clientX-sx)>Math.abs(e.clientY-sy))mapSwiped=true});
  map.addEventListener("pointerup",e=>{
    if(!down)return;down=false;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4){
      mapSwiped=true;
      if(dx<0)switchRealm(curRealm+1,1);else switchRealm(curRealm-1,-1);
      setTimeout(()=>{mapSwiped=false},80);
    }else setTimeout(()=>{mapSwiped=false},20);
  });
  map.addEventListener("pointercancel",()=>{down=false;mapSwiped=false});
  if(DEBUG_NODES&&stage){
    stage.addEventListener("click",e=>{
      if(mapSwiped)return;
      const r=stage.getBoundingClientRect();
      const rx=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
      const ry=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
      const txt=`[${rx.toFixed(3)}, ${ry.toFixed(3)}]`;
      const dbg=$("rDbg");dbg.classList.add("on");dbg.textContent=REALMS[curRealm].th+" → "+txt;
      const old=stage.querySelector(".dbgPin");if(old)old.remove();
      const pin=document.createElement("div");pin.className="dbgPin";pin.style.left=(rx*100)+"%";pin.style.top=(ry*100)+"%";stage.appendChild(pin);
      console.log("MAPNODES."+REALMS[curRealm].th,txt);
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).catch(()=>{});
      hToast("Coordenada copiada: "+txt);
    });
  }
})();
window.addEventListener("resize",()=>{if(document.body.classList.contains("home")&&$("home").dataset.tab==="F")drawRealmBg()});
document.addEventListener("keydown",e=>{
  if(!document.body.classList.contains("home")||$("home").dataset.tab!=="F")return;
  if(document.querySelector(".sheet.on"))return;
  if(e.key==="ArrowLeft")switchRealm(curRealm-1,-1);
  else if(e.key==="ArrowRight")switchRealm(curRealm+1,1);
});
let curChal=0,selPuz=1,selBoss="forest",escShowLg=false;
// Lista das 15 ligas (aparece mesmo com a Escalada bloqueada)
function escLeagueList(curLg){
  const box=document.createElement("div");box.style.cssText="display:flex;flex-direction:column;gap:3px;margin:6px 0;font-size:12px";
  ESC_BANDS.forEach((B,f)=>{
    const mods=B.aff.map(k=>AFF[k]&&AFF[k].n).filter(Boolean);
    const h=document.createElement("div");h.style.cssText="margin-top:4px;font-weight:700;color:"+B.c;h.textContent=B.ico+" "+B.n+(mods.length?" · "+mods.join(", "):" · sem modificadores");
    box.appendChild(h);
    ESC_LEAGUES.forEach((L,i)=>{
      if(L.f!==f)return;
      const on=curLg===i+1,row=document.createElement("div");
      row.style.cssText="display:flex;justify-content:space-between;gap:6px;padding:3px 8px;border-radius:8px;white-space:nowrap;border:1px solid "+(on?B.c:"#ffffff1a")+";background:"+(on?B.c+"33":"#0003");
      const a=document.createElement("span");a.textContent=L.n+(on?" ← você":"");if(on)a.style.fontWeight="700";
      const z=document.createElement("span");z.style.opacity=".85";z.textContent=L.e+" Brasões · "+L.w+" ondas";
      row.append(a,z);box.appendChild(row);
    });
  });
  return box;
}
const CHAL_N=8; // cartões no carrossel de Desafios (Escalada + 7)
function goChalCard(idx){
  curChal=Math.max(0,Math.min(CHAL_N-1,idx));
  const car=$("dCar");
  if(car&&car.children[curChal])car.scrollTo({left:car.children[curChal].offsetLeft,behavior:"smooth"});
  updateChalNav();
}
function updateChalNav(){
  $("dCount").textContent=(curChal+1)+" / "+CHAL_N;
  $("dPrev").disabled=curChal<=0;$("dNext").disabled=curChal>=CHAL_N-1;
  const dots=$("dDots");
  if(dots)Array.from(dots.children).forEach((b,i)=>b.classList.toggle("on",i===curChal));
}
function updateChalTimers(){
  document.querySelectorAll("[data-cd]").forEach(el=>{
    const k=el.dataset.cd;
    el.textContent=k==="day"?"Renova em "+fmtMidnight():k==="wk"?"Renova em "+fmtNextMonday():"";
  });
}
function medalBox(mode){
  const lv=(ensureChalState().medals[mode]||0),m=MEDALS[lv];
  const el=document.createElement("div");el.className="dMed "+m.c;
  const b=document.createElement("b");b.textContent=m.ico;
  el.append(b,m.n);return el;
}
function miniDeck(ids){
  const wrap=document.createElement("div");wrap.className="dDeck";
  for(const id of ids){
    if(!C[id])continue;
    const sl=document.createElement("div");sl.className="pSlot";sl.style.borderColor=SCH[C[id].s].c;sl.title=C[id].n;
    sl.appendChild(icon(C[id],36));wrap.appendChild(sl);
  }
  return wrap;
}
function renderChallenges(){
  const open=realmDone(0),tb=$("tDes");
  if(tb){tb.classList.toggle("lock",!open);tb.textContent=open?"Desafios":"Desafios 🔒"}
  $("dLocked").hidden=open;$("dWrap").hidden=!open;
  if(!open)return;
  const ch=ensureChalState(),car=$("dCar");car.textContent="";
  const dots=$("dDots");dots.textContent="";
  const names=["Escalada","Diário","Semanal","Quebra-cabeça","Caça ao Chefe","Deck Emprestado","Sem Margem","Contra o Tempo"];
  names.forEach((nm,i)=>{const b=document.createElement("button");b.className=i===curChal?"on":"";b.setAttribute("aria-label",nm);b.onclick=()=>goChalCard(i);dots.appendChild(b)});

  const makeCard=(mode,ico,title,sub,grad,border)=>{
    const card=document.createElement("div");card.className="dCard";card.style.borderColor=border;
    const top=document.createElement("div");top.className="dTop";top.style.background=grad;
    const ic=document.createElement("div");ic.className="dIco";ic.textContent=ico;
    const tx=document.createElement("div");tx.className="dTit";
    const h3=document.createElement("h3");h3.textContent=title;
    const sb=document.createElement("div");sb.className="dSub";sb.textContent=sub;
    tx.append(h3,sb);top.append(ic,tx,medalBox(mode));
    const body=document.createElement("div");body.className="dBody";
    card.append(top,body);car.appendChild(card);
    return body;
  };
  const addChip=(box,txt,col,cd)=>{const sp=document.createElement("span");sp.className="chip";sp.textContent=txt;if(col)sp.style.borderColor=col;if(cd)sp.dataset.cd=cd;box.appendChild(sp);return sp};

  // 0. Escalada (ligas) — GDD §6.1
  {
    const unl=escUnlocked(),rw=unl?escSeasonTick():null;
    if(rw){persist(true);hToast("Temporada da Escalada encerrada: melhor liga "+ESC_LEAGUES[rw.lg-1].n+(rw.gems?" · +"+rw.gems+" gemas":"")+".")}
    const e=escState(),lg=escLgOf(e.pts),L=ESC_LEAGUES[lg-1],B=ESC_BANDS[L.f],nx=ESC_LEAGUES[lg];
    const b=makeCard("esc",B.ico,"Escalada",unl?L.n+" · "+e.pts+" Brasões":"Vença o chefe do Reino 2","linear-gradient(135deg,"+B.c+"55,#151a22)",B.c);
    const top=b.parentNode.querySelector(".dTop"),old=top&&top.querySelector(".dMed");
    if(old){const bd=document.createElement("div");bd.className="dMed";bd.style.borderColor=B.c;const bb=document.createElement("b");bb.textContent=B.ico;bd.append(bb,unl?B.n:"🔒");old.replaceWith(bd)}
    const rl=document.createElement("div");rl.className="dRule";
    if(!unl){
      rl.innerHTML="<b>Ligas:</b> 15 ligas, de Ferro a Astral. Cada vitória dá <b>Brasões</b> e cada liga deixa a horda mais forte. <b>Libera ao vencer o chefe do Reino 2 (fase 2-10 da campanha).</b>";
      const ft=document.createElement("div");ft.className="dFoot";
      const vl=document.createElement("button");vl.className="btn";vl.textContent=escShowLg?"Ocultar ligas":"Ver as 15 ligas";vl.onclick=()=>{escShowLg=!escShowLg;renderChallenges()};
      const btn=document.createElement("button");btn.className="btn go";btn.disabled=true;btn.textContent="Bloqueado";ft.append(vl,btn);
      b.append(rl);if(escShowLg)b.append(escLeagueList(0));b.append(ft);
    }else{
      const mods=B.aff.map(i=>AFF[i]).filter(Boolean);
      rl.innerHTML="<b>"+L.w+" ondas</b> com chefe no fim. Vitória <b>+"+ESC_WIN+"</b> (+até "+ESC_WALL_BONUS+" pela muralha) · derrota <b>−"+ESC_LOSS+"</b>."+(lg<=ESC_FLOOR_MAX?" Nas ligas de Ferro você não cai de liga.":"")+"<br><b>Modificadores:</b> "+(mods.length?mods.map(a=>a.n+" ("+a.desc.toLowerCase()+")").join(", "):"nenhum")+".";
      const pr=document.createElement("div");pr.style.cssText="margin:8px 0 2px;font-size:12px;opacity:.9";
      const pct=nx?Math.round((e.pts-L.e)/(nx.e-L.e)*100):100;
      pr.textContent=nx?("Próxima: "+nx.n+" em "+(nx.e-e.pts)+" Brasões"+(e.first[lg+1]?"":" · 1ª vez +"+(ESC_FIRST_GEMS[lg]||0)+" gemas")):"Liga máxima: os Brasões continuam somando.";
      const bar=document.createElement("div");bar.style.cssText="height:8px;border-radius:6px;background:#0006;overflow:hidden;margin-bottom:6px";
      const fill=document.createElement("div");fill.style.cssText="height:100%;width:"+Math.max(0,Math.min(100,pct))+"%;background:"+B.c;bar.appendChild(fill);
      const mt=document.createElement("div");mt.className="dMeta";
      const left=escSeasonLeftMs(),dd=Math.floor(left/864e5),hh=Math.floor(left%864e5/36e5);
      addChip(mt,"Temporada "+escSeasonNum()+" · termina em "+dd+"d "+hh+"h","#a9b3a0");
      addChip(mt,"Vitória: baú da bolsa + "+ESC_COINS+" moedas","#e4b548");
      addChip(mt,"Fim da temporada: +"+ESC_SEASON_GEMS[ESC_LEAGUES[Math.max(e.seasonMax,lg)-1].f]+" gemas (liga máx. "+ESC_LEAGUES[Math.max(e.seasonMax,lg)-1].n+")","#d79bff");
      if(e.maxLg>1)addChip(mt,"Recorde: "+ESC_LEAGUES[e.maxLg-1].n);
      const tt=escBestTitle();if(tt)addChip(mt,"Título: "+tt,B.c);
      if(e.w+e.l)addChip(mt,e.w+"V · "+e.l+"D");
      const ft=document.createElement("div");ft.className="dFoot";
      const vl=document.createElement("button");vl.className="btn";vl.textContent=escShowLg?"Ocultar ligas":"Ver ligas";vl.onclick=()=>{escShowLg=!escShowLg;renderChallenges()};
      const btn=document.createElement("button");btn.className="btn go";btn.textContent="SUBIR · "+L.n.toUpperCase();
      btn.onclick=()=>startPhase({mode:"esc"});
      ft.append(vl,btn);b.append(rl,pr,bar,mt);if(escShowLg)b.append(escLeagueList(lg));b.append(ft);
    }
  }

  // 1. Desafio Diário
  {
    const dc=dailyConfig(),got=ch.dailyDay===today();
    const b=makeCard("daily","☀","Desafio Diário",dc.rn+" · 8 ondas","linear-gradient(135deg,#6b4e12,#1c2a22)","#e4b548");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra de hoje:</b> "+dc.chal.n+" — "+dc.chal.d+" Deck sorteado com 6 heróis da sua coleção.";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,got?"Recompensa resgatada hoje":"300 moedas + 10 gemas (1×/dia)",got?"#7bd957":"#e4b548");
    addChip(mt,"Renova em "+fmtMidnight(),"#a9b3a0","day");
    const sec=document.createElement("div");sec.className="secT";sec.innerHTML="<span>Deck de hoje</span><span>"+dc.deck.length+" heróis</span>";
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent=got?"Jogar novamente":"JOGAR";
    btn.onclick=()=>startPhase({mode:"daily"});
    ft.appendChild(btn);b.append(rl,mt,sec,miniDeck(dc.deck),ft);
  }

  // 2. Desafio Semanal
  {
    const wc=weeklyConfig(),got=ch.weeklyDone===weekId(),step=ch.weeklyStep||0,hp=ch.weeklyHp||100;
    const b=makeCard("weekly","⚔","Desafio Semanal","3 etapas seguidas · renova às segundas","linear-gradient(135deg,#521d94,#181c2e)","#c07bff");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> vença 3 etapas crescentes em sequência. <b>A muralha não recupera</b> entre etapas (atual: <b>"+hp+"%</b>).";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,got?"Recompensa semanal resgatada":"Baú de Ouro + 40 gemas",got?"#7bd957":"#c07bff");
    addChip(mt,"Renova em "+fmtNextMonday(),"#a9b3a0","wk");
    const stBox=document.createElement("div");stBox.className="dSteps";
    wc.steps.forEach((s,i)=>{
      const d=document.createElement("div");d.className="dStep"+(i<step?" done":i===step?" on":"");
      d.innerHTML="<b>Etapa "+(i+1)+"</b>"+s.rn.split(" ")[0]+(s.boss?" · ☠":"");
      stBox.appendChild(d);
    });
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent=step>0?"Continuar Etapa "+(step+1)+"/3":"JOGAR ETAPA 1/3";
    btn.onclick=()=>startPhase({mode:"weekly",step});
    ft.appendChild(btn);b.append(rl,mt,stBox,ft);
  }

  // 3. Quebra-cabeça (20 fases)
  {
    const doneN=Object.keys(ch.puzzles).length;
    const pz=PUZZLES.find(x=>x.id===selPuz)||PUZZLES[0];
    const b=makeCard("puzzle","♟","Quebra-cabeça",doneN+"/20 concluídos","linear-gradient(135deg,#1d5c55,#122224)","#6be0cf");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>#"+pz.id+" "+pz.n+":</b> "+pz.hint+" (Invocação desativada: só mova, troque e funda.)";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,ch.puzzles[pz.id]?"Fase já concluída":"+5 gemas (1ª vez)",ch.puzzles[pz.id]?"#7bd957":"#d79bff");
    addChip(mt,"Permanente · "+pz.waves+" ondas");
    const pg=document.createElement("div");pg.className="dPuzG";
    for(const p of PUZZLES){
      const pb=document.createElement("button");pb.className="dPuzB"+(ch.puzzles[p.id]?" done":"")+(p.id===selPuz?" sel":"");
      pb.textContent=ch.puzzles[p.id]?(p.id+"✓"):String(p.id);
      pb.onclick=()=>{selPuz=p.id;renderChallenges()};
      pg.appendChild(pb);
    }
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent="JOGAR #"+pz.id;
    btn.onclick=()=>startPhase({mode:"puzzle",pid:pz.id});
    ft.appendChild(btn);b.append(rl,mt,pg,ft);
  }

  // 4. Caça ao Chefe
  {
    const unl=unlockedBosses();
    if(!unl.includes(selBoss))selBoss=unl[0]||"forest";
    const b=makeCard("boss","☠","Caça ao Chefe","Chefes 3× mais fortes · melhor tempo","linear-gradient(135deg,#7a1d1d,#1f1215)","#ff6b57");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> enfrente qualquer chefe já vencido em versão <b>3× mais forte</b> e marque seu melhor tempo.";
    const mt=document.createElement("div");mt.className="dMeta";
    const gotSel=!!ch.bossWkGot[selBoss];
    addChip(mt,gotSel?"20 gemas já resgatadas nesta semana":"20 gemas por chefe (1ª vitória/semana)",gotSel?"#7bd957":"#ff6b57");
    addChip(mt,"Renova em "+fmtNextMonday(),"#a9b3a0","wk");
    const bg=document.createElement("div");bg.className="dBossG";
    for(const th of BOSS_ORDER){
      const ok=unl.includes(th),best=ch.bossBest[th],wkG=!!ch.bossWkGot[th];
      const bb=document.createElement("button");bb.className="dBossB"+(ok?"":" lock")+(th===selBoss?" sel":"");
      const bt=document.createElement("div");bt.className="bt";
      const bn=document.createElement("div");bn.className="bn";bn.textContent=BOSS[th][1];
      const bm=document.createElement("div");bm.className="bm";
      bm.textContent=!ok?"Vença o reino":(best?fmtTime(best):"Sem tempo")+(wkG?" · ✓":" · +20💎");
      bt.append(bn,bm);bb.append(foeIcon("boss",th,26),bt);
      bb.onclick=()=>{if(!ok){sfx("no");hToast("Vença "+BOSS[th][1]+" na campanha primeiro!");return}selBoss=th;renderChallenges()};
      bg.appendChild(bb);
    }
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.disabled=!unl.length;
    btn.textContent=unl.length?"CAÇAR "+BOSS[selBoss][1].toUpperCase():"Nenhum chefe vencido";
    btn.onclick=()=>{if(btn.disabled)return;startPhase({mode:"boss",th:selBoss})};
    ft.appendChild(btn);b.append(rl,mt,bg,ft);
  }

  // 5. Deck Emprestado
  {
    const dk=loanDeck(loanSeed);
    const b=makeCard("loan","🎲","Deck Emprestado","6 heróis aleatórios no Nível 5","linear-gradient(135deg,#254d78,#14202e)","#5aa9ff");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> jogue 7 ondas com 6 heróis sorteados de toda a coleção (mesmo bloqueados), todos no <b>Nível 5</b>.";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,"+150 moedas por vitória","#e4b548");
    addChip(mt,"Sem limite");
    const sec=document.createElement("div");sec.className="secT";sec.innerHTML="<span>Deck sorteado (Nv 5)</span><span>6 heróis</span>";
    const ft=document.createElement("div");ft.className="dFoot";
    const roll=document.createElement("button");roll.className="btn";roll.textContent="Sortear deck";
    roll.onclick=()=>{loanSeed=Math.floor(Math.random()*1e6);sfx("summon");renderChallenges()};
    const btn=document.createElement("button");btn.className="btn go";btn.textContent="JOGAR";
    btn.onclick=()=>startPhase({mode:"loan",seed:loanSeed});
    ft.append(roll,btn);b.append(rl,mt,sec,miniDeck(dk),ft);
  }

  // 6. Sem Margem
  {
    const oc=oneHpConfig(),got=ch.oneHpDay===today();
    const b=makeCard("onehp","💀","Sem Margem",oc.rn+" · 7 ondas · 1 PV","linear-gradient(135deg,#6e1c36,#1e1018)","#ff5c7a");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> a muralha tem apenas <b>1 ponto de vida</b>. Nenhum inimigo pode passar!";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,got?"15 gemas já resgatadas hoje":"15 gemas (1× por dia)",got?"#7bd957":"#d79bff");
    addChip(mt,"Renova em "+fmtMidnight(),"#a9b3a0","day");
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent=got?"Jogar novamente":"JOGAR";
    btn.onclick=()=>startPhase({mode:"onehp"});
    ft.appendChild(btn);b.append(rl,mt,ft);
  }

  // 7. Contra o Tempo
  {
    const b=makeCard("speed","⏱","Contra o Tempo","10 ondas no menor tempo","linear-gradient(135deg,#7a4510,#221912)","#ff9a3c");
    const rl=document.createElement("div");rl.className="dRule";rl.innerHTML="<b>Regra:</b> vença 10 ondas o mais rápido possível. Chamar ondas antes economiza segundos no cronômetro!";
    const mt=document.createElement("div");mt.className="dMeta";
    addChip(mt,"+120 moedas + Top 10 local","#e4b548");
    addChip(mt,"Ouro ≤ 02:00 · Prata ≤ 03:00");
    const rk=document.createElement("div");rk.className="dRank";
    if(!ch.speedTop.length){rk.textContent="Nenhuma marca registrada ainda. Faça sua primeira corrida!"}
    else ch.speedTop.forEach((it,i)=>{
      const row=document.createElement("div");row.className="dRankRow";
      const med=it.t<=120?"🥇":it.t<=180?"🥈":"🥉";
      row.innerHTML="<span>#"+(i+1)+" "+med+"</span><b class='num'>"+fmtTime(it.t)+"</b>";
      rk.appendChild(row);
    });
    const ft=document.createElement("div");ft.className="dFoot";
    const btn=document.createElement("button");btn.className="btn go";btn.textContent="INICIAR CORRIDA";
    btn.onclick=()=>startPhase({mode:"speed"});
    ft.appendChild(btn);b.append(rl,mt,rk,ft);
  }

  if(car.children[curChal])car.scrollLeft=car.children[curChal].offsetLeft;
  updateChalNav();
}
$("dPrev").onclick=()=>goChalCard(curChal-1);
$("dNext").onclick=()=>goChalCard(curChal+1);
$("dCar").addEventListener("scroll",()=>{
  const car=$("dCar"),w=car.clientWidth;if(w<40)return;
  const idx=Math.round(car.scrollLeft/(w+12));
  if(idx!==curChal&&idx>=0&&idx<CHAL_N){curChal=idx;updateChalNav()}
});
function renderHome(){
  const lv=plvl(),a=need(lv),b=need(lv+1);
  $("hLvl").textContent=lv;$("hXp").style.width=Math.round((P.xp-a)/(b-a)*100)+"%";
  $("hXpT").textContent="";const xb=document.createElement("b");xb.textContent=(P.xp-a)+"/"+(b-a)+" XP";$("hXpT").append(xb," · bônus de dano +"+Math.round(dmgBonus()*100)+"%");
  let nx="";for(let l=lv+1;l<=12&&!nx;l++){const u=unlocksAt(l);if(u.length)nx="Nível "+l+" libera: "+u.join(", ")+"."}
  $("hNext").textContent=nx||"Todas as fusões liberadas. Cada nível ainda soma +4% de dano.";
  {const ce=$("hCoins"),ge=$("hGems");
    if(ce.textContent!==""&&ce.textContent!==String(P.coins)){const p=ce.parentElement;if(p){p.classList.remove("val-pop");void p.offsetWidth;p.classList.add("val-pop")}}
    if(ge.textContent!==""&&ge.textContent!==String(P.gems)){const p=ge.parentElement;if(p){p.classList.remove("val-pop");void p.offsetWidth;p.classList.add("val-pop")}}
    ce.textContent=P.coins;ge.textContent=P.gems;
  }
  $("hGrim").textContent="Grimório de fusões · Versões descobertas: "+foundVerCount()+"/"+(FUSED.length*RAR_ORD.length);renderHeroes();renderChests();renderShop();renderQuests();
  {const nx=nextOpenStage(),ps=$("tPlayS");if(ps)ps.textContent=nx?(nx.r+1)+"-"+nx.s:""}
  renderRealmMap();renderChallenges();
}
const mBgCv=$("menuBgFx"),mBgCtx=mBgCv.getContext("2d");
const mRedMQ=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null;
let mBgW=0,mBgH=0,mBgDp=1,mEmbers=[],mFlies=[],mBgTime=0,mBgShown=false;
function mReduced(){return !!(mRedMQ&&mRedMQ.matches)}
function forgePos(){
  const iw=1080,ih=1920,sc2=Math.max(mBgW/iw,mBgH/ih),dw=iw*sc2,dh=ih*sc2;
  const ox=(mBgW-dw)/2,oy=(mBgH-dh)/2;
  return[ox+dw*0.415,oy+dh*0.515,Math.min(dw,dh)];
}
function spawnEmber(init){
  const[fx,fy,sc2]=forgePos();
  const spread=Math.max(18,sc2*0.045);
  return{
    x:fx+(Math.random()-.5)*spread,
    y:init?fy-Math.random()*mBgH*0.42:fy+(Math.random()-.5)*12,
    vx:(Math.random()-.5)*14,
    vy:-(22+Math.random()*36)*(mReduced()?0.45:1),
    life:init?Math.random()*3.5:2.2+Math.random()*2.6,
    max:4.2,
    r:1.3+Math.random()*2.3,
    ph:Math.random()*6.283,
    hot:Math.random()
  };
}
function spawnFly(){
  const side=Math.random();
  let x,y;
  if(side<0.38){x=Math.random()*mBgW*0.24;y=mBgH*(0.15+Math.random()*0.78)}
  else if(side<0.76){x=mBgW*(0.76+Math.random()*0.24);y=mBgH*(0.15+Math.random()*0.78)}
  else{x=mBgW*(0.1+Math.random()*0.8);y=mBgH*(0.74+Math.random()*0.22)}
  return{x,y,vx:(Math.random()-.5)*10,vy:(Math.random()-.5)*8,r:1.5+Math.random()*2.2,ph:Math.random()*6.283,sp:1.2+Math.random()*1.8};
}
function initMenuBgFx(){
  const w=window.innerWidth||360,h=window.innerHeight||640;
  mBgDp=Math.min(2,window.devicePixelRatio||1);
  mBgW=w;mBgH=h;
  mBgCv.width=Math.round(w*mBgDp);mBgCv.height=Math.round(h*mBgDp);
  const nE=mReduced()?7:28,nF=mReduced()?5:18;
  mEmbers=[];for(let i=0;i<nE;i++)mEmbers.push(spawnEmber(true));
  mFlies=[];for(let i=0;i<nF;i++)mFlies.push(spawnFly());
}
function showMenuBg(fade){
  const el=$("menuBg");if(!el)return;
  if(!mBgW)initMenuBgFx();
  if(fade){el.classList.remove("in");void el.offsetWidth;requestAnimationFrame(()=>el.classList.add("in"))}
  else el.classList.add("in");
  mBgShown=true;
}
function stepMenuBg(dt){
  if(!document.body.classList.contains("home")||$("menuTabBg").classList.contains("on"))return;
  if(!mBgW)initMenuBgFx();
  const c=mBgCtx,red=mReduced();
  mBgTime+=dt;
  c.setTransform(mBgDp,0,0,mBgDp,0,0);
  c.clearRect(0,0,mBgW,mBgH);
  c.globalCompositeOperation="lighter";
  // brilho pulsante na forja central
  const[fx,fy,sc2]=forgePos();
  const pulse=red?0.78:(0.72+0.2*Math.sin(mBgTime*2.1)+0.08*Math.sin(mBgTime*5.7));
  const rad=Math.max(70,sc2*0.18)*(0.94+0.08*pulse);
  const gr=c.createRadialGradient(fx,fy,2,fx,fy,rad);
  gr.addColorStop(0,`rgba(255,235,165,${0.44*pulse})`);
  gr.addColorStop(0.35,`rgba(255,148,48,${0.26*pulse})`);
  gr.addColorStop(0.7,`rgba(220,76,20,${0.09*pulse})`);
  gr.addColorStop(1,"rgba(220,76,20,0)");
  c.fillStyle=gr;c.beginPath();c.arc(fx,fy,rad,0,6.283);c.fill();
  // brasas subindo da forja
  for(let i=0;i<mEmbers.length;i++){
    const p=mEmbers[i];
    p.life-=dt;
    if(p.life<=0||p.y<-20){mEmbers[i]=spawnEmber(false);continue}
    p.x+=(p.vx+Math.sin(mBgTime*2.4+p.ph)*12)*dt;
    p.y+=p.vy*dt;
    const al=Math.min(1,p.life/0.9,Math.max(0,(p.max-p.life)/0.35))*0.9;
    const col=p.hot>0.45?"255,212,110":"255,126,42";
    const eg=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3.4);
    eg.addColorStop(0,`rgba(255,248,210,${al})`);
    eg.addColorStop(0.35,`rgba(${col},${al*0.75})`);
    eg.addColorStop(1,`rgba(${col},0)`);
    c.fillStyle=eg;c.beginPath();c.arc(p.x,p.y,p.r*3.4,0,6.283);c.fill();
  }
  // vaga-lumes suaves nas bordas
  const spd=red?0.35:1;
  for(const f of mFlies){
    f.x+=(f.vx+Math.sin(mBgTime*0.9+f.ph)*7)*dt*spd;
    f.y+=(f.vy+Math.cos(mBgTime*0.7+f.ph)*6)*dt*spd;
    if(f.x<-16)f.x=mBgW+14;else if(f.x>mBgW+16)f.x=-14;
    if(f.y<mBgH*0.08)f.y=mBgH*0.92;else if(f.y>mBgH*0.96)f.y=mBgH*0.14;
    const glow=0.22+0.55*(0.5+0.5*Math.sin(mBgTime*f.sp+f.ph));
    const fg=c.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r*4.2);
    fg.addColorStop(0,`rgba(255,252,210,${glow})`);
    fg.addColorStop(0.35,`rgba(220,242,132,${glow*0.6})`);
    fg.addColorStop(1,"rgba(180,230,110,0)");
    c.fillStyle=fg;c.beginPath();c.arc(f.x,f.y,f.r*4.2,0,6.283);c.fill();
  }
  c.globalCompositeOperation="source-over";
}
window.addEventListener("resize",()=>{if(document.body.className!=="game")initMenuBgFx()});
if(mRedMQ&&mRedMQ.addEventListener)mRedMQ.addEventListener("change",initMenuBgFx);
function goHome(){G=null;sel=null;openLinTip=null;if($("linTip"))$("linTip").classList.remove("on");$("over").classList.remove("on");$("pause").classList.remove("on");$("tipc").classList.remove("on");$("pre").classList.remove("on");document.body.className="home";renderHome();applyMenuTabBg($("home").dataset.tab);showMenuBg(true);startMenuMusic()}
function startPhase(spec,snap){
  const sp=normSpec(spec);
  syncActiveDeck();
  if(!snap){
    const chk=sp.mode?makeChallengeStage(sp):sp.endless?makeEndless():makeStage(sp.r,sp.s,sp.hard);
    if(!chk.deck&&!chk.presetUnits&&!P.deck.length){sfx("no");hToast("Seu deck ativo está vazio! Escolha ou monte um deck.");goHome();setTab("H");return}
  }
  if(!sp.endless&&!sp.mode){
    const chk=makeStage(sp.r,sp.s,sp.hard);
    if(chk.chal&&chk.chal.k==="twoSch"&&deckSchools()>2&&!snap){curRealm=sp.r;curHard=sp.hard;goHome();openPre(sp.r,sp.s,sp.hard);return}
    curRealm=sp.r;curHard=sp.hard;
  }
  stopMenuMusic();
  G=fresh(sp);sel=null;drag=null;SPR.clear();
  if(window.AUDIO)window.AUDIO.playMusic(battleMusicId(),1.2);
  $("menuBg").classList.remove("in");
  document.body.className="game";
  if(snap){G.gold=Number(snap.gold)||0;G.lives=Number(snap.lives)||G.maxLives;G.wave=Number(snap.wave)||1;G.summons=Number(snap.summons)||0;G.xp=Number(snap.xp)||0;G.seed=Number(snap.seed)||G.seed;for(const u of snap.units||[])if(C[u.c]&&u.col>=0&&u.col<LANES&&u.r>=0&&u.r<FROWS&&!unitAt(u.col,u.r)){const r2=(u.rar&&RAR[u.rar])?u.rar:"C",lf2=u.rar?(Number(u.lvf)||1):1;addUnit(u.c,u.col,u.r,r2,lf2)}}
  else if(G.ph.presetUnits){
    for(const[cls,col,r]of G.ph.presetUnits)if(C[cls]&&!unitAt(col,r))addUnit(cls,col,r);
    if(G.ph.puzzle&&G.ph.puzzle.hint)toast("Quebra-cabeça #"+G.ph.puzzle.id,G.ph.puzzle.hint);
  }
  else{const d=G.deck;addUnit(d[0],1,0);if(d[1])addUnit(d[1],3,1)}
  G.maxUnits=G.units.length;
  for(const u of G.units)u.pop=0;
  G.next=genWave(G.wave);
  G.nextT=prepDurationFor(G.wave);
  resize();buildBg();ui();
}
function openGrim(){
  const list=$("gList");list.textContent="";
  syncBestRar();
  const nf=ORDER.filter(id=>C[id].tier===1?P.heroes[id]:P.found[id]).length,nv=foundVerCount(),totV=FUSED.length*RAR_ORD.length;
  const sub=$("gSub");sub.textContent="Versões descobertas: "+nv+"/"+totV+" · "+nf+" de "+ORDER.length+" guerreiros. Completar todos os fundidos de uma escola em Lendário+ dá +5% de dano à escola.";
  const pityUsed=Math.max(0,Math.floor(Number(P.pityL)||0)),pityLeft=Math.max(0,FUSION_PITY_MAX-pityUsed);
  const gp=document.createElement("div");gp.className="gPity";
  const gpt=document.createElement("div");gpt.className="gPityTop";
  const gpl=document.createElement("span");
  gpl.innerHTML=pityLeft>0?("Lendário garantido em <b>"+pityLeft+"</b> "+(pityLeft===1?"fusão":"fusões")):"<b>Lendário garantido na próxima fusão!</b>";
  const gpr=document.createElement("span");gpr.className="num";gpr.textContent=Math.min(pityUsed,FUSION_PITY_MAX)+"/"+FUSION_PITY_MAX;
  const gpb=document.createElement("div");gpb.className="pb";const gpi=document.createElement("i");gpi.style.width=Math.min(100,pityUsed/FUSION_PITY_MAX*100)+"%";gpb.appendChild(gpi);
  gpt.append(gpl,gpr);gp.append(gpt,gpb);sub.appendChild(gp);
  const sb=document.createElement("div");sb.className="sbon";
  for(const s in SCH){const arr=FUSED_BY_SCH[s],got=arr.filter(id=>P.foundR[id]&&(P.foundR[id].L||P.foundR[id].S)).length,done=got===arr.length;const ch=document.createElement("span");ch.className="chip"+(done?" on":"");ch.style.borderColor=done?"#ffb83d":SCH[s].c;ch.textContent=SCH[s].n+" ★ "+got+"/"+arr.length+(done?" (+5%)":"");sb.appendChild(ch)}
  sub.appendChild(sb);
  for(let t=1;t<=4;t++){
    const h=document.createElement("h3");h.textContent=t===1?"Nível 1 · heróis dos baús, invocados com ouro":"Nível "+t+" · fusão de dois guerreiros de nível "+(t-1)+(plvl()<FUSE_LV[t]?" (abre no nível "+FUSE_LV[t]+" de jogador)":"");list.appendChild(h);
    for(const id of ORDER){const c=C[id];if(c.tier!==t)continue;
      const fr=P.foundR[id]||{},known=t===1?!!P.heroes[id]:(!!P.found[id]||RAR_ORD.some(r=>fr[r]));
      const unl=isFusionUnlocked(c);
      if(!known&&!unl){
        const reqR=t===1?schoolRealm(c.s):fusionUnlockRealm(c);
        const row=document.createElement("div");row.className="row divLock";
        const g=document.createElement("div");g.className="g";g.appendChild(icon(c,52,true));
        const body=document.createElement("div");body.style.flex="1";body.style.minWidth="0";
        const nh=document.createElement("div");nh.className="nh";
        const n=document.createElement("div");n.className="n";n.textContent="🔒 ???";nh.appendChild(n);
        body.appendChild(nh);
        const hint=document.createElement("div");hint.className="p";hint.textContent="Libera no Reino "+reqR+(t===1?" (escola bloqueada)":" (depende de escola bloqueada)");
        body.appendChild(hint);
        row.append(g,body);list.appendChild(row);continue;
      }
      const bestR=P.bestRar[id],hasSup=t>1&&bestR==="S";
      const row=document.createElement("div");row.className="row"+(hasSup?" sup":"");row.style.borderLeftColor=SCH[c.s].c;
      const body=document.createElement("div");body.style.flex="1";body.style.minWidth="0";
      const nh=document.createElement("div");nh.className="nh";
      const n=document.createElement("div");n.className="n"+(hasSup?" supName":"");n.textContent=known?c.n:t===1?"Herói "+RAR[c.rar].n.toLowerCase()+" ainda não encontrado":"Ainda não descoberto";nh.appendChild(n);
      if(t>1&&known&&bestR&&RAR[bestR]){
        if(hasSup){const sb2=document.createElement("span");sb2.className="supBadge";sb2.textContent="✦ SUPREMO";nh.appendChild(sb2)}
        else{const br=document.createElement("span");br.className="br";br.style.borderColor=RAR[bestR].c;br.style.color=RAR[bestR].c;br.textContent="Melhor: "+RAR[bestR].n;nh.appendChild(br)}
      }
      body.appendChild(nh);
      if(known){const d=document.createElement("div");d.className="d";d.textContent=c.desc;body.appendChild(d)}
      if(t>1){const p=document.createElement("div");p.className="p";p.textContent="Receita: "+c.rec.split(" ").map(k=>SCH[k[0]].n+" + "+SCH[k[1]].n).join("  ou  ");body.appendChild(p)}
      if(known){
        const f=document.createElement("div");f.className="fx";chips(f,c);
        const tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});{const sp=document.createElement("span");sp.className="chip";sp.style.borderColor=tr.c;sp.style.color=tr.c;sp.textContent=tr.n;f.appendChild(sp)}
        for(const ltg of heroTags(id)){const m=safeEntry(LINEAGE_META,ltg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff",d:""}),sp=document.createElement("span");sp.className="chip";sp.style.borderColor=m.c;sp.style.color=m.c;sp.textContent=m.ico+" "+m.n;sp.title=m.d;f.appendChild(sp)}
        body.appendChild(f);
        const ab=ABIL[id];
        if(ab){
          const abEl=document.createElement("div");abEl.className="abBox";abEl.title=ab.trigs.map(k=>{const ti=safeEntry(TRIG,k,"TRIG",{n:"?",d:""});return ti.n+" — "+ti.d}).join(" | ");
          for(const tk of ab.trigs){const ti=safeEntry(TRIG,tk,"TRIG",{ico:"?",n:"?",c:"#fff",d:""}),sp=document.createElement("span");sp.className="abTg";sp.style.borderColor=ti.c;sp.style.color=ti.c;sp.textContent=ti.ico+" "+ti.n;sp.title=ti.d;abEl.appendChild(sp)}
          abEl.append(document.createTextNode(ab.desc));
          body.appendChild(abEl);
        }
      }else{const f=document.createElement("div");f.className="fx";const si=safeEntry(SCH,c.s,"SCH",{n:"?",c:"#fff"}),s=document.createElement("span");s.className="chip";s.style.borderColor=si.c;s.textContent="Escola: "+si.n;f.appendChild(s);for(const ltg of heroTags(id)){const m=safeEntry(LINEAGE_META,ltg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff"}),sp=document.createElement("span");sp.className="chip";sp.style.borderColor=m.c;sp.textContent=m.ico+" "+m.n;f.appendChild(sp)}body.appendChild(f)}
      if(t===1){const g=document.createElement("div");g.className="g";g.appendChild(icon(c,52,!known));row.append(g,body)}
      else{
        const rs=document.createElement("div");rs.className="rslots";
        for(const r of RAR_ORD){const got=!!fr[r],isS=r==="S",sl=document.createElement("div");sl.className="rslot"+(got?(isS?" sup":""):" off");sl.style.borderColor=got?RAR[r].c:"var(--line)";sl.appendChild(icon(c,40,!got,r));const lb=document.createElement("span");lb.textContent=isS?"Supremo":RAR[r].n;lb.style.color=got?RAR[r].c:"var(--dim)";if(got&&isS)lb.className="supName";sl.appendChild(lb);rs.appendChild(sl)}
        body.appendChild(rs);row.appendChild(body);
      }
      list.appendChild(row)}
  }
  // Seção Panteão — Nível 5 (Deuses): surpresa total para não descobertos
  const godsGot=GODS.filter(id=>!!P.found[id]).length,godsOpen=areGodsUnlocked();
  const hp=document.createElement("h3");hp.textContent="✦ Panteão · Deuses (Nível 5) · "+godsGot+"/"+GODS.length+(godsOpen?"":" · 🔒 Libera no Reino 6");list.appendChild(hp);
  for(const id of GODS){
    const c=C[id],known=!!P.found[id];
    const row=document.createElement("div");row.className="row "+(known?"divine":"divLock");
    if(known)row.style.borderLeftColor=SCH[c.s].c;
    const g=document.createElement("div");g.className="g";g.appendChild(icon(c,56,!known,"D"));
    const body=document.createElement("div");body.style.flex="1";body.style.minWidth="0";
    const nh=document.createElement("div");nh.className="nh";
    const n=document.createElement("div");n.className="n"+(known?" supName":"");n.textContent=known?c.n:(godsOpen?"???":"🔒 ???");nh.appendChild(n);
    if(known){
      const db=document.createElement("span");db.className="divBadge";db.textContent="✦ DIVINO";nh.appendChild(db);
      const rb=document.createElement("button");rb.type="button";rb.className="revBtn";rb.textContent="▶ Rever cena";
      rb.onclick=e=>{e.stopPropagation();playGodVideo(c,{isFirst:false,isReplay:true})};
      nh.appendChild(rb);
    }
    body.appendChild(nh);
    if(known){
      const d=document.createElement("div");d.className="d";d.textContent=c.desc;body.appendChild(d);
      const f=document.createElement("div");f.className="fx";chips(f,c);
      const tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});{const sp=document.createElement("span");sp.className="chip";sp.style.borderColor=tr.c;sp.style.color=tr.c;sp.textContent=tr.n;f.appendChild(sp)}
      for(const ltg of heroTags(id)){const m=safeEntry(LINEAGE_META,ltg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff",d:""}),sp=document.createElement("span");sp.className="chip";sp.style.borderColor=m.c;sp.style.color=m.c;sp.textContent=m.ico+" "+m.n;sp.title=m.d;f.appendChild(sp)}
      body.appendChild(f);
      const ab=ABIL[id];
      if(ab){
        const abEl=document.createElement("div");abEl.className="abBox";
        for(const tk of ab.trigs){const ti=safeEntry(TRIG,tk,"TRIG",{ico:"?",n:"?",c:"#fff",d:""}),sp=document.createElement("span");sp.className="abTg";sp.style.borderColor=ti.c;sp.style.color=ti.c;sp.textContent=ti.ico+" "+ti.n;sp.title=ti.d;abEl.appendChild(sp)}
        abEl.append(document.createTextNode(ab.desc));
        body.appendChild(abEl);
      }
    }else{
      const hint=document.createElement("div");hint.className="p";hint.style.color="#bba87a";hint.textContent=godsOpen?"Funda dois níveis 4 Lendários...":"🔒 Libera no Reino 6 (vença o chefe do Reino 5).";body.appendChild(hint);
    }
    row.append(g,body);list.appendChild(row);
  }
  const lg=document.createElement("div");lg.className="legend";
  for(const k in FX){const b=document.createElement("b");b.textContent=FX[k].n+": ";lg.append(b,FX[k].d+". ")}
  lg.appendChild(document.createElement("br"));
  const bt=document.createElement("b");bt.textContent="Gatilhos: ";lg.append(bt,Object.values(TRIG).map(x=>x.ico+" "+x.n+" ("+x.d+")").join(" · "));
  lg.appendChild(document.createElement("br"));
  const br2=document.createElement("b");br2.textContent="Reações (cd 1s): ";lg.append(br2,"VAPOR (fogo+gelo: 150% área) · PRAGA (veneno+fogo: espalha) · ESTILHAÇAR (gelo+stun raio: crítico ×2) · ECLIPSE (Lumen+Umbra: -30% armadura 4s) · PRISÃO (gelo+stun: 1,5s).");
  lg.appendChild(document.createElement("br"));
  const bl=document.createElement("b");bl.textContent="Linhagens (2/3/4 diferentes): ";lg.append(bl,LINEAGE_ORD.map(k=>LINEAGE_META[k].ico+" "+LINEAGE_META[k].n+": "+LINEAGE_META[k].d).join(" · "));
  list.appendChild(lg);$("grim").classList.add("on");
}
$("bGrim").onclick=()=>{$("pause").classList.remove("on");openGrim()};$("hGrim").onclick=openGrim;
$("bClose").onclick=()=>$("grim").classList.remove("on");
$("grim").onclick=e=>{if(e.target===$("grim"))$("grim").classList.remove("on")};
let godRevTimers=[],godRevPrevPause=false;
function showGodReveal(c,opts){
  const ov=$("godReveal");if(!ov||!c)return;
  opts=opts||{};
  for(const tm of godRevTimers)clearTimeout(tm);godRevTimers=[];
  godRevPrevPause=!!(opts.replay&&G&&G.paused);
  if(G&&!opts.replay)G.paused=true;
  duckMusic(true);
  ov.classList.remove("burst","show");
  ov.classList.add("on","sil");
  $("grTitle").textContent=opts.replay?"✦ REVER DESPERTAR ✦":"NOVO DEUS DESPERTOU!";
  $("grName").textContent=c.n;
  const ab=ABIL[c.id];
  $("grDesc").textContent="✦ DIVINO · "+SCH[c.s].n+(ab?" — "+ab.desc:"");
  const artBox=$("grArt");artBox.textContent="";
  const im=IMG[c.id];
  if(im){const el=document.createElement("img");el.src=im.src;el.alt=c.n;el.style.maxWidth="210px";el.style.maxHeight="210px";el.style.objectFit="contain";artBox.appendChild(el)}
  else{artBox.appendChild(icon(c,180,false,"D"))}
  godRevTimers.push(setTimeout(()=>{ov.classList.add("burst")},820));
  godRevTimers.push(setTimeout(()=>{ov.classList.remove("sil");ov.classList.add("show")},1020));
}
$("grOk").onclick=()=>{
  for(const tm of godRevTimers)clearTimeout(tm);godRevTimers=[];
  $("godReveal").classList.remove("on","sil","burst","show");
  duckMusic(false);
  if(G&&!G.over&&!godRevPrevPause)G.paused=false;
};
function showRealmUnlock(entry,freeCards){
  const ov=$("schUnlock");if(!ov||!entry)return;
  const rm=REALMS[entry.realm-1];
  const hasSch=entry.schools&&entry.schools.length>0;
  const firstSch=hasSch?SCH[entry.schools[0]]:null;
  const accent=firstSch?firstSch.c:"#ffb83d";
  $("suCard").style.borderColor=accent;
  $("suBanner").style.borderColor=accent;
  $("suEyebrow").textContent=hasSch?"NOVA ESCOLA LIBERADA!":"REINO "+entry.realm+" LIBERADO!";
  const schEl=$("suSch");
  schEl.style.color=accent;
  schEl.textContent=hasSch?entry.schools.map(s=>SCH[s].n).join(" + "):"Portões do Abismo";
  $("suRealm").textContent=hasSch
    ?("Reino "+entry.realm+" · "+(rm?rm.n:"")+" aberto! Cartas desta escola agora aparecem em baús e ofertas.")
    :"Deuses (Nível 5) despertáveis no Panteão + Baú Lendário disponível na Loja!";
  const gifts=$("suGifts");gifts.textContent="";
  for(const fc of (freeCards||[])){
    const c=C[fc.id];if(!c)continue;
    const row=document.createElement("div");row.className="suGift";row.style.borderColor=SCH[c.s].c+"88";
    const tx=document.createElement("div");
    const bd=document.createElement("div");bd.className="sgBadge";bd.textContent=fc.isNew?"Carta grátis · Novo herói":"Carta grátis · +1 carta";
    const nm=document.createElement("div");nm.className="sgNm";nm.textContent=c.n;
    const mt=document.createElement("div");mt.className="sgMt";mt.textContent=RAR[c.rar].n+" · Escola "+SCH[c.s].n;
    tx.append(bd,nm,mt);
    row.append(icon(c,60,false),tx);
    gifts.appendChild(row);
  }
  sfx("discover");
  duckMusic(true);
  ov.classList.add("on");
}
$("suOk").onclick=()=>{$("schUnlock").classList.remove("on");duckMusic(false)};
$("schUnlock").onclick=e=>{if(e.target===$("schUnlock")){$("schUnlock").classList.remove("on");duckMusic(false)}};
$("bWave").onclick=()=>startWave(true);
$("prepStart").onclick=()=>startWave(true);
$("bSpeed").onclick=e=>{if(!G)return;G.speed=G.speed===1?2:1;e.currentTarget.textContent="Velocidade "+G.speed+"×";e.currentTarget.setAttribute("aria-pressed",G.speed===2)};
$("bMap").onclick=()=>{if(!G||G.over)return;G.paused=true;$("pause").classList.add("on")};
$("bResume").onclick=()=>{$("pause").classList.remove("on");if(G)G.paused=false};
$("bQuit").onclick=()=>{if(window.TUT&&window.TUT.isActive())window.TUT.stop();goHome()};
$("oMap").onclick=goHome;

/* ================= toque e arrasto ================= */
function ptr(e){const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
cv.addEventListener("pointerdown",e=>{
  if(!G||G.over||G.paused)return;
  if(openLinTip)showLinTip(null);
  const[px,py]=ptr(e);
  if(G.aim){const y=unSY(py),x=(px-W/2)/(cw*sc(y))+2;cast(x,y);ui();return}
  const cc=cellOf(px,py),u=cc&&unitAt(cc[0],cc[1]);
  if(!u){sel=null;selAutoHide=0;ui();return}
  sel=u;selAutoHide=0;ui();
  if(u.minion)return; // Lacaios não podem ser movidos nem fundidos
  drag={u,px,py,sx:e.clientX,sy:e.clientY,moved:false};
  try{cv.setPointerCapture(e.pointerId)}catch(err){}
});
cv.addEventListener("pointermove",e=>{if(!drag)return;const[px,py]=ptr(e);drag.px=px;drag.py=py;if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>8){drag.moved=true;placeTip()}});
cv.addEventListener("pointerup",()=>{
  if(!drag)return;const d=drag;drag=null;
  if(!G||!d.moved||!G.units.includes(d.u)){placeTip();return}
  const cc=cellOf(d.px,d.py);if(!cc){placeTip();return}
  if(G.blocked&&G.blocked.has(cc[0])){d.u.shakeT=0.28;sfx("no");toast("Coluna bloqueada","As colunas 1 e 5 estão bloqueadas neste desafio.",2000);placeTip();return}
  const t=unitAt(cc[0],cc[1]);
  if(!t){
    if(G.inWave){
      d.u.shakeT=0.28;sfx("no");toast("Reorganize na preparação","",2000);placeTip();return;
    }
    place(d.u,cc[0],cc[1]);recalc();
    if(window.TUT&&window.TUT.isActive())window.TUT.onAction("move",{u:d.u,col:cc[0],r:cc[1]});
    ui();
  }else if(t!==d.u){
    if(t.minion){d.u.shakeT=0.28;sfx("no");toast("Lacaio fixo","Lacaios não podem ser movidos nem fundidos.",2000);placeTip();return}
    const fz=fusionOf(d.u,t);
    if(!fz.err){
      fuse(d.u,t);
    }else if(fz.errKind==="level"){
      d.u.shakeT=0.28;sfx("no");toast(fz.why,"",2000);
    }else if(fz.errKind==="realm"||fz.errKind==="rar"||fz.errKind==="school"||fz.errKind==="pantheon"||fz.errKind==="max"){
      d.u.shakeT=0.28;sfx("no");toast(fz.err,fz.why,2000);
    }else if(G.inWave){
      d.u.shakeT=0.28;sfx("no");toast("Reorganize na preparação","",2000);
    }else{
      swap(d.u,t);
      if(window.TUT&&window.TUT.isActive())window.TUT.onAction("move",{u:d.u,col:cc[0],r:cc[1]});
    }
  }
  placeTip();
});
cv.addEventListener("pointercancel",()=>{drag=null});

/* ================= laço ================= */
let last=0,uiT=0;
function frame(t){
  try{
    const dt=Math.min(0.05,(t-last)/1000||0);last=t;
    if(G){
      for(let i=0;i<G.speed&&G;i++){
        try{step(dt)}catch(err){warnOnce("step:"+(err&&err.message||err),"Erro em step: "+err)}
      }
      if(G){
        try{draw()}catch(err){warnOnce("draw:"+(err&&err.message||err),"Erro em draw: "+err)}
        uiT+=dt;
        if(uiT>0.15){uiT=0;try{tick()}catch(err){warnOnce("tick:"+(err&&err.message||err),"Erro em tick: "+err)}}
      }
    }else{
      try{stepMenuBg(dt)}catch(err){warnOnce("menuBg:"+(err&&err.message||err),"Erro em stepMenuBg: "+err)}
    }
  }catch(err){
    warnOnce("frame:"+(err&&err.message||err),"Erro em frame: "+err);
  }finally{
    requestAnimationFrame(frame);
  }
}
setInterval(()=>{if(!document.body.classList.contains("home"))return;const el=$("shopTimer");if(el)el.textContent=fmtMidnight();updateChalTimers();if(P.shop&&P.shop.day!==today())renderHome()},1000);
/* ================= fluxo inicial, intro, login e conta ================= */
function waitCloudReady(timeoutMs){
  return new Promise(res=>{
    let done=false;
    const finish=val=>{if(done)return;done=true;res(val)};
    const tm=setTimeout(()=>finish(null),timeoutMs||3500);
    const attach=cl=>{
      if(!cl||!cl.ready){clearTimeout(tm);finish(null);return}
      cl.ready.then(v=>{clearTimeout(tm);finish(v)}).catch(()=>{clearTimeout(tm);finish(null)});
    };
    if(window.CLOUD)attach(window.CLOUD);
    else window.addEventListener("forja-cloud-ready",e=>attach(e.detail),{once:true});
  });
}
function renderAvatar(el,user){
  if(!el)return;
  el.textContent="";
  if(user&&user.photoURL){
    const img=document.createElement("img");img.src=user.photoURL;img.alt="";img.referrerPolicy="no-referrer";
    img.onerror=()=>{el.textContent="⚔"};
    el.appendChild(img);
  }else{
    el.textContent=user&&!user.isAnonymous?(user.displayName||"J").charAt(0).toUpperCase():"⚔";
  }
}
function updateTitleUserUI(){
  const u=window.CLOUD?window.CLOUD.getUser():null;
  const nm=u?(u.displayName||(u.isAnonymous?"Convidado":"Jogador")):"Convidado (offline)";
  const elNm=$("tmName");if(elNm)elNm.textContent=nm;
  const elSub=$("tmSub");if(elSub)elSub.textContent="Nível "+plvl()+" · ★ "+totalStarsOf(P);
  renderAvatar($("tmAvatar"),u);
  const aNm=$("acctName");if(aNm)aNm.textContent=nm;
  renderAvatar($("acctAv"),u);
  const aSt=$("acctStatus");
  if(aSt){
    if(!u)aSt.textContent="Modo offline local (sem sessão na nuvem)";
    else if(u.isAnonymous)aSt.textContent="Convidado (anônimo) · uid "+u.uid.slice(0,8)+"…";
    else aSt.textContent="Conta Google conectada · uid "+u.uid.slice(0,8)+"…";
  }
  const gw=$("acctGuestWarn"),bl=$("bLinkGoogle");
  const isGuest=!u||u.isAnonymous;
  if(gw)gw.hidden=!isGuest;
  if(bl)bl.hidden=!isGuest;
}
function openTitleMenu(){
  G=null;sel=null;
  document.body.className="title";
  applyMenuTabBg("");
  showMenuBg(true);
  updateTitleUserUI();
  setCloudBadge(cloudState);
  if(window.AUDIO)window.AUDIO.playMusic("m_titulo",1.2);
  if(typeof maybeShowDlSuggest==="function")maybeShowDlSuggest();
}
function openLoginScreen(msg){
  G=null;sel=null;
  document.body.className="login";
  applyMenuTabBg("");
  showMenuBg(true);
  if(window.AUDIO)window.AUDIO.playMusic("m_titulo",1.2);
  if($("loginMsg"))$("loginMsg").textContent=msg||"";
}
function openSaveConflict(localObj,localMs,cloudObj,cloudMs){
  return new Promise(resolve=>{
    const ls=saveSummary(localObj,localMs),cs=saveSummary(cloudObj,cloudMs);
    $("cfLocalStats").textContent="Nível "+ls.lv+" · ★ "+ls.st+" estrelas · "+ls.hs+" heróis";
    $("cfLocalDate").textContent="Atualizado em: "+ls.date;
    $("cfCloudStats").textContent="Nível "+cs.lv+" · ★ "+cs.st+" estrelas · "+cs.hs+" heróis";
    $("cfCloudDate").textContent="Atualizado em: "+cs.date;
    const ov=$("saveConflict");
    const choose=pick=>{
      ov.classList.remove("on");
      $("cfPickLocal").onclick=null;$("cfPickCloud").onclick=null;
      resolve(pick);
    };
    $("cfPickLocal").onclick=()=>choose("local");
    $("cfPickCloud").onclick=()=>choose("cloud");
    ov.classList.add("on");
  });
}
function hasRealProgress(sv){
  if(!sv)return false;
  return (Number(sv.xp)||0)>0||totalStarsOf(sv)>0||(sv.st&&(sv.st.wins||0)>0)||Object.keys(sv.heroes||{}).length>4;
}
async function syncAfterAuth(user,askConflict){
  if(!user||!window.CLOUD||!navigator.onLine){setCloudBadge("off");updateTitleUserUI();return}
  setCloudBadge("sync");
  try{
    const remote=await window.CLOUD.loadSave(user.uid);
    if(remote&&remote.exists&&remote.data){
      if(askConflict&&hasRealProgress(P)){
        const choice=await openSaveConflict(P,localUpdatedAtMs,remote.data,remote.updatedAtMs);
        if(choice==="cloud"){
          replaceLocalSave(remote.data,remote.updatedAtMs,"conflito-google");
          lastCloudSyncMs=Date.now();cloudDirty=false;setCloudBadge("ok");
        }else{
          saveBackup(remote.data,"conflito-google-nuvem");
          cloudDirty=true;await syncCloudNow(true);
        }
      }else if(remote.updatedAtMs>(localUpdatedAtMs||0)+1500||(!hasRealProgress(P)&&hasRealProgress(remote.data))){
        replaceLocalSave(remote.data,remote.updatedAtMs,"sync-nuvem-mais-nova");
        lastCloudSyncMs=Date.now();cloudDirty=false;setCloudBadge("ok");
      }else{
        if(remote.data&&JSON.stringify(remote.data)!==JSON.stringify(P))saveBackup(remote.data,"sync-local-mais-novo");
        cloudDirty=true;await syncCloudNow(true);
      }
    }else{
      if(askConflict&&hasExistingDeviceSave()){
        const choice=await openGuestChoice();
        if(choice==="reset")resetToFreshSave("google-novo-comecar-do-zero");
      }
      cloudDirty=true;await syncCloudNow(true);
    }
  }catch(e){
    setCloudBadge("off");
  }
  updateTitleUserUI();
}
function shouldPlayIntro(){
  const mode=getCfg().introVid||"first";
  if(mode==="off")return false;
  if(mode==="always")return true;
  try{return !localStorage.getItem(LS_INTRO)}catch(e){return true}
}
function playIntroVideo(onDone){
  if(!shouldPlayIntro()){onDone();return}
  const ov=$("introVidOv"),ve=$("introVidEl"),skip=$("introVidSkip");
  if(!ov||!ve){onDone();return}
  let finished=false,skipT=0,loadT=0,started=false;
  const done=()=>{
    if(finished)return;
    finished=true;
    clearTimeout(skipT);clearTimeout(loadT);
    ve.onended=null;ve.onerror=null;ve.onplaying=null;skip.onclick=null;
    try{ve.pause();ve.removeAttribute("src");ve.load()}catch(e){}
    skip.classList.remove("show");ov.classList.remove("on");
    try{localStorage.setItem(LS_INTRO,"1")}catch(e){}
    onDone();
  };
  skip.classList.remove("show");
  ov.classList.add("on");
  ve.muted=!!muted;
  ve.volume=muted?0:Math.max(0,Math.min(1,getCfg().sfxVol));
  ve.currentTime=0;
  ve.src="videos/intro.mp4";
  ve.onplaying=()=>{started=true;clearTimeout(loadT)};
  ve.onended=done;
  ve.onerror=done;
  skip.onclick=e=>{e.stopPropagation();done()};
  skipT=setTimeout(()=>{if(!finished)skip.classList.add("show")},1000);
  loadT=setTimeout(()=>{if(!finished&&!started)done()},3500);
  try{
    const pr=ve.play();
    if(pr&&typeof pr.catch==="function")pr.catch(done);
  }catch(e){done()}
}
async function proceedAfterIntro(){
  const res=await waitCloudReady(3500);
  const cl=window.CLOUD;
  const redir=cl&&cl.consumeRedirectEvent?cl.consumeRedirectEvent():null;
  let user=cl?cl.getUser():null;
  if(redir&&redir.type==="credential-in-use"&&redir.user){
    await syncAfterAuth(redir.user,true);
    openTitleMenu();return;
  }
  if(redir&&redir.type==="redirect-ok"&&redir.user){
    await syncAfterAuth(redir.user,true);
    openTitleMenu();return;
  }
  if(user){
    try{localStorage.removeItem(LS_LOGOUT)}catch(e){}
    await syncAfterAuth(user,false);
    openTitleMenu();return;
  }
  // Migração: quem já joga (save local existente) entra automaticamente como convidado sem perder nada
  let explicitLogout=false;
  try{explicitLogout=!!localStorage.getItem(LS_LOGOUT)}catch(e){}
  if(hadExistingLocalSave&&!explicitLogout){
    if(cl&&navigator.onLine){
      try{
        user=await cl.signInGuest();
        await syncAfterAuth(user,false);
      }catch(e){setCloudBadge("off")}
    }else{
      setCloudBadge("off");
    }
    openTitleMenu();return;
  }
  openLoginScreen("");
}
let splashTriggered=false;
function onSplashTap(){
  if(splashTriggered||!document.body.classList.contains("splash"))return;
  splashTriggered=true;
  audioOn();
  sfx("summon");
  playIntroVideo(()=>{
    ensureEssentialAssets().then(()=>proceedAfterIntro());
  });
}
$("splashScr").addEventListener("click",onSplashTap);
$("splashScr").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSplashTap()}});

$("bLoginGoogle").onclick=async()=>{
  const btn=$("bLoginGoogle"),msg=$("loginMsg");
  if(!window.CLOUD){msg.textContent="Serviço de login indisponível offline. Entre como convidado.";return}
  btn.disabled=true;msg.textContent="Conectando com o Google...";
  try{
    const out=await window.CLOUD.signInGoogle();
    if(out.redirected)return;
    try{localStorage.removeItem(LS_LOGOUT)}catch(e){}
    await syncAfterAuth(out.user,true);
    openTitleMenu();
  }catch(err){
    const code=err&&err.code?err.code:"";
    msg.textContent=code==="auth/popup-closed-by-user"?"Login cancelado.":("Falha ao entrar com Google ("+(code||"erro")+").");
  }finally{btn.disabled=false}
};
function openGuestChoice(){
  return new Promise(resolve=>{
    const sm=saveSummary(P,localUpdatedAtMs);
    const schs=[...unlockedSchools()].map(s=>SCH[s]?SCH[s].n:s).join(", ");
    $("gcStats").textContent="Nível "+sm.lv+" · ★ "+sm.st+" estrelas · "+sm.hs+" heróis · Escolas: "+schs;
    $("gcDate").textContent="Salvo neste aparelho em: "+sm.date;
    const ov=$("guestChoice");
    const done=val=>{
      ov.classList.remove("on");
      $("gcKeep").onclick=null;$("gcReset").onclick=null;$("gcClose").onclick=null;
      resolve(val);
    };
    $("gcKeep").onclick=()=>done("keep");
    $("gcReset").onclick=()=>{
      if(!confirm("Tem certeza que deseja começar do zero no Reino 1 (escolas Natureza + Luz)? O progresso atual será guardado no backup local."))return;
      done("reset");
    };
    $("gcClose").onclick=()=>done("cancel");
    ov.classList.add("on");
  });
}
function hasExistingDeviceSave(){
  try{if(!localStorage.getItem(LS))return false}catch(e){return false}
  return hasRealProgress(P)||(Array.isArray(P.legacySchools)&&P.legacySchools.length>0)||Object.keys(P.heroes||{}).some(id=>C[id]&&!((REALM_UNLOCK[0]&&REALM_UNLOCK[0].schools)||["N","L"]).includes(C[id].s));
}
$("bLoginGuest").onclick=async()=>{
  const btn=$("bLoginGuest"),msg=$("loginMsg");
  if(hasExistingDeviceSave()){
    const choice=await openGuestChoice();
    if(choice==="cancel")return;
    if(choice==="reset")resetToFreshSave("guest-comecar-do-zero");
  }else{
    resetToFreshSave(null);
  }
  btn.disabled=true;msg.textContent="Entrando como convidado...";
  try{
    try{localStorage.removeItem(LS_LOGOUT)}catch(e){}
    if(window.CLOUD&&navigator.onLine){
      const u=await window.CLOUD.signInGuest();
      await syncAfterAuth(u,false);
    }else{
      setCloudBadge("off");
    }
    openTitleMenu();
  }catch(err){
    setCloudBadge("off");
    openTitleMenu();
  }finally{btn.disabled=false}
};

function openAccount(){
  updateTitleUserUI();
  setCloudBadge(cloudState);
  if($("acctMsg"))$("acctMsg").textContent="";
  $("acct").classList.add("on");
}
$("tmPlay").onclick=()=>{
  sfx("summon");
  if(!P.tut&&!hasRealProgress(P)&&window.TUT){startTutorial();return}
  goHome();
};
$("cfgReplayTut").onclick=()=>{$("cfg").classList.remove("on");sfx("summon");startTutorial()};
$("tutNext").onclick=()=>{if(window.TUT)window.TUT.onAck()};
$("tutSkip").onclick=()=>{if(window.TUT)window.TUT.skip()};
$("tutEndOk").onclick=()=>{$("tutEnd").classList.remove("on");goHome()};

function startTutorial(){
  if(!window.TUT){goHome();return}
  $("tutSkip").classList.add("on");
  startPhase({mode:"tutorial"});
  G.units=[];G.traps=[];G.enemies=[];G.gold=100;G.inWave=false;
  addUnit("druida",1,1,"C");
  addUnit("cleriga",3,1,"C");
  G.next={pat:"linha",hot:2,list:[{k:"g",col:1,t:0.5},{k:"g",col:2,t:1.1},{k:"g",col:3,t:1.7}]};
  G.nextT=999;
  recalc();ui();

  const cellRect=(col,r)=>{
    const cr=cv.getBoundingClientRect(),[cx,cy]=cellC(col,r);
    return{left:cr.left+cx-cw*0.5,top:cr.top+cy-fh*0.5,width:cw,height:fh};
  };
  const bridge={
    getRect(kind){
      const cr=cv.getBoundingClientRect();
      if(kind==="lanes")return{left:cr.left+W*0.12,top:cr.top+eH*0.12,width:W*0.76,height:eH*0.52};
      if(kind==="board")return{left:cr.left+W*0.08,top:cr.top+eH,width:W*0.84,height:FROWS*fh};
      if(kind==="moveFront"){
        const u=G.units.find(x=>!x.minion&&x.r===2)||G.units.find(x=>!x.minion);
        return u?cellRect(u.col,0):cellRect(2,0);
      }
      if(kind==="fusePair2"){
        const u=G.units.find(x=>!x.minion&&C[x.cls].tier===1);
        return u?cellRect(u.col,u.r):cellRect(1,1);
      }
      if(kind==="fusedUnit"){
        const u=G.units.find(x=>!x.minion&&C[x.cls].tier>=2);
        return u?cellRect(u.col,u.r):cellRect(2,1);
      }
      if(kind==="fuseHigh"){
        const u=G.units.find(x=>!x.minion&&(C[x.cls].tier===2||C[x.cls].tier===3));
        return u?cellRect(u.col,u.r):cellRect(1,1);
      }
      if(kind==="fuseGod"){
        const u=G.units.find(x=>!x.minion&&C[x.cls].tier===4);
        return u?cellRect(u.col,u.r):cellRect(1,1);
      }
      return null;
    },
    prepareStep(stepId){
      if(!G)return;
      if(stepId===2){G.gold=Math.max(G.gold,cost()+20);ui()}
      else if(stepId===3){
        // Seleciona o herói da linha de trás para mostrar alcance no tabuleiro
        const u=G.units.find(x=>!x.minion&&x.r===2)||G.units[G.units.length-1];
        if(u){sel=u;selAutoHide=0;placeTip()}
      }else if(stepId===5){
        G.inWave=false;G.enemies=[];G.queue=[];
        if(G.units.filter(x=>!x.minion&&C[x.cls].tier===1).length<2){
          if(!unitAt(1,1))addUnit("druida",1,1,"C");
          if(!unitAt(2,1))addUnit("cleriga",2,1,"C");
        }
        recalc();ui();
      }else if(stepId===7){
        // Garante linhagem Celestial (2/4) acesa na faixa de linhagens
        if(!G.units.some(x=>x.cls==="novica")&&!unitAt(3,2))addUnit("novica",3,2,"C");
        if(!G.units.some(x=>x.cls==="paladino")&&!unitAt(4,2))addUnit("paladino",4,2,"E");
        recalc();ui();
      }else if(stepId===8){
        // Força reação VAPOR visível no campo
        G.enemies=[];
        spawn("g",2,2.2);
        const e=G.enemies[0];
        if(e){e.burnT=3;e.burnD=5;status(e,{slow:3},40,"G",G.units[0])}
      }else if(stepId===9){
        // Mostra aura de suporte + armadilha no caminho
        G.enemies=[];
        if(!G.units.some(x=>x.cls==="cogumelos")&&!unitAt(0,1))addUnit("cogumelos",0,1,"R");
        const arm=G.units.find(x=>x.cls==="cogumelos");
        if(arm)plantTrap(arm);
        const sup=G.units.find(x=>x.cls==="cleriga"||x.cls==="novica"||x.cls==="ent");
        if(sup){sel=sup;selAutoHide=0;placeTip()}
      }else if(stepId===10){
        G.mana=100;G.enemies=[];
        spawn("g",1,2.5);spawn("g",2,2.3);spawn("g",3,2.6);
        ui();
      }else if(stepId===11){
        G.inWave=false;G.enemies=[];G.units=[];G.traps=[];
        addUnit("bosque",1,1,"R");
        addUnit("altacleriga",2,1,"R");
        recalc();ui();
      }else if(stepId===12){
        G.inWave=false;G.enemies=[];G.units=[];G.traps=[];
        // Dois Nível 4 Lendários de L + N (LN -> Deus do Sol solD!)
        addUnit("serafim",1,1,"L",1.5);
        addUnit("arvoreS",3,1,"L",1.5);
        // Onda final que o Deus do Sol vai limpar ao despertar!
        spawn("g",0,1.6);spawn("g",1,1.9);spawn("g",2,1.5);spawn("g",3,1.8);spawn("g",4,1.6);
        recalc();ui();
      }else if(stepId===13){
        // O Deus do Sol limpa os inimigos restantes com brilho dourado
        for(const e of[...G.enemies])if(!e.dead)hurt(e,e.hp+999);
      }
    },
    giveSecondT3(){
      if(!G)return;
      const t3=G.units.find(x=>!x.minion&&C[x.cls].tier===3);
      const col=t3&&t3.col===2?3:2;
      if(!unitAt(col,1))addUnit("hierofante",col,1,"E");
      recalc();ui();
    },
    onComplete(skipped){
      $("tutSkip").classList.remove("on");
      const firstTime=!P.tut;
      P.tut=1;
      if(firstTime){P.chests.m=(P.chests.m||0)+1;persist(true)}
      else persist();
      if(skipped){goHome();return}
      $("tutEndRew").textContent=firstTime?"Recompensa inicial: +1 Baú de Madeira (abra na aba Baús)!":"Tutorial revisado com sucesso!";
      $("tutEnd").classList.add("on");
    }
  };
  window.TUT.start(bridge);
}
$("tmAcct").onclick=()=>{sfx("summon");openAccount()};
$("tmUserBtn").onclick=()=>{sfx("summon");openAccount()};
$("tmCloud").onclick=()=>{sfx("summon");openAccount()};
$("hCloud").onclick=()=>{sfx("summon");openAccount()};
$("hMenuBtn").onclick=()=>{sfx("summon");openTitleMenu()};
$("tmCfg").onclick=()=>{sfx("summon");openCfg()};
$("tmCred").onclick=()=>{sfx("summon");$("credits").classList.add("on")};
$("acctClose").onclick=()=>$("acct").classList.remove("on");
$("acct").onclick=e=>{if(e.target===$("acct"))$("acct").classList.remove("on")};
$("credClose").onclick=()=>$("credits").classList.remove("on");
$("credits").onclick=e=>{if(e.target===$("credits"))$("credits").classList.remove("on")};
$("bSyncNow").onclick=async()=>{
  const msg=$("acctMsg");
  msg.textContent="Sincronizando...";
  const ok=await syncCloudNow(true);
  msg.textContent=ok?"Salvo na nuvem com sucesso!":"Sem conexão ou sem sessão ativa.";
};
$("bLinkGoogle").onclick=async()=>{
  const btn=$("bLinkGoogle"),msg=$("acctMsg");
  if(!window.CLOUD){msg.textContent="Indisponível offline.";return}
  btn.disabled=true;msg.textContent="Vinculando conta Google...";
  try{
    const out=await window.CLOUD.linkGoogle();
    if(out.redirected)return;
    if(out.alreadyInUse){
      await syncAfterAuth(out.user,true);
      msg.textContent="Conta Google conectada!";
    }else{
      cloudDirty=true;
      await syncCloudNow(true);
      updateTitleUserUI();
      msg.textContent="Conta Google vinculada mantendo seu progresso!";
      sfx("win");
    }
  }catch(err){
    const code=err&&err.code?err.code:"";
    msg.textContent=code==="auth/popup-closed-by-user"?"Operação cancelada.":("Não foi possível vincular ("+(code||"erro")+").");
  }finally{btn.disabled=false}
};
$("bLogout").onclick=async()=>{
  const u=window.CLOUD?window.CLOUD.getUser():null;
  const isGuest=!u||u.isAnonymous;
  const txt=isGuest
    ?"Atenção: você está jogando como convidado não vinculado. Ao sair, perderá o acesso ao save na nuvem desta sessão! Deseja realmente sair?"
    :"Deseja sair da sua conta Google? Seu progresso continuará salvo na nuvem.";
  if(!confirm(txt))return;
  if(window.CLOUD){try{await window.CLOUD.logout()}catch(e){}}
  try{localStorage.setItem(LS_LOGOUT,"1")}catch(e){}
  setCloudBadge("off");
  $("acct").classList.remove("on");
  openLoginScreen("Sessão encerrada.");
};

/* ================= download de pacotes de recursos (Essencial / Completo) ================= */
function currentRealmTheme(){
  let idx=0;
  for(let r=REALMS.length-1;r>=0;r--)if(isStageOpen(r,1,false)){idx=r;break}
  return (REALMS[idx]&&REALMS[idx].th)||"forest";
}
async function ensureEssentialAssets(){
  const A=window.ASSETS;
  if(!A||!navigator.onLine)return;
  const chk=A.canDownloadNow();
  if(!chk.ok)return; // Em dados móveis sem permissão ou offline, não trava a abertura
  const st=await A.inspectStatus(currentRealmTheme());
  if(!st.ready||!st.essMissing.length)return;
  const ov=$("essLoadOv"),bar=$("essLoadBar"),mb=$("essLoadMb"),pct=$("essLoadPct"),skip=$("essLoadSkip"),sub=$("essLoadSub");
  if(!ov)return;
  ov.classList.add("on");
  sub.textContent="Baixando "+st.essMissing.length+" arquivos essenciais ("+A.fmtMB(st.essTotal-st.essDone)+")...";
  let skipped=false;
  skip.onclick=()=>{
    skipped=true;
    const j=A.getActiveJob();if(j)j.cancel();
    ov.classList.remove("on");
  };
  await A.downloadPack("essential",{
    currentRealmTheme:currentRealmTheme(),
    onProgress:p=>{
      if(skipped)return;
      if(bar)bar.style.width=p.pct+"%";
      if(mb)mb.textContent=A.fmtMB(p.doneBytes)+" / "+A.fmtMB(p.totalBytes);
      if(pct)pct.textContent=p.pct+"%";
    }
  });
  ov.classList.remove("on");
}
async function refreshCfgAssetsInfo(){
  const A=window.ASSETS;if(!A)return;
  const verEl=$("cfgAssetVer"),infEl=$("cfgAssetInfo");
  const[st,stor]=await Promise.all([A.inspectStatus(currentRealmTheme()),A.getStorageInfo()]);
  if(verEl)verEl.textContent="v"+st.version;
  if(infEl){
    const pct=st.allTotal>0?Math.round(st.allDone/st.allTotal*100):0;
    const used=stor.usage?A.fmtMB(stor.usage):A.fmtMB(st.allDone);
    infEl.textContent="Baixado: "+A.fmtMB(st.allDone)+" / "+A.fmtMB(st.allTotal)+" ("+pct+"%) · Espaço usado: "+used+(stor.persisted?" · Protegido ✓":"");
  }
}
async function maybeShowDlSuggest(){
  const A=window.ASSETS,box=$("tmDlSuggest");
  if(!A||!box)return;
  let seen=false;try{seen=!!localStorage.getItem(A.LS_SUGGEST_SEEN)}catch(e){}
  if(seen){box.hidden=true;return}
  const st=await A.inspectStatus(currentRealmTheme());
  if(!st.ready||!st.allMissing.length){box.hidden=true;return}
  const rem=st.allTotal-st.allDone;
  $("tmDlSugTxt").textContent="Baixe o pacote completo (~"+A.fmtMB(rem)+") no Wi-Fi para vídeos e artes sem espera.";
  box.hidden=false;
}
async function refreshDlModal(){
  const A=window.ASSETS;if(!A)return;
  const[st,stor]=await Promise.all([A.inspectStatus(currentRealmTheme()),A.getStorageInfo()]);
  $("dlAllowMobile").checked=A.getAllowMobile();
  const pct=st.allTotal>0?Math.round(st.allDone/st.allTotal*100):0;
  $("dlSummary").textContent="Baixado: "+A.fmtMB(st.allDone)+" de "+A.fmtMB(st.allTotal)+" ("+pct+"%) · Essencial: "+A.fmtMB(st.essDone)+"/"+A.fmtMB(st.essTotal);
  const qTxt=stor.quota?(" de "+A.fmtMB(stor.quota)):"";
  $("dlStorage").textContent="Espaço usado no aparelho: "+A.fmtMB(stor.usage||st.allDone)+qTxt+(stor.persisted?" · Armazenamento persistente ✓":"");
  $("dlVersion").textContent="Versão dos recursos: v"+st.version;
  $("dlProgBar").style.width=pct+"%";
  $("dlProgMb").textContent=A.fmtMB(st.allDone)+" / "+A.fmtMB(st.allTotal);
  $("dlProgPct").textContent=pct+"%";
  const rem=Math.max(0,st.allTotal-st.allDone);
  const startBtn=$("dlStartAll");
  if(rem<=0){startBtn.textContent="Tudo baixado ✓";startBtn.disabled=true}
  else{startBtn.textContent="Baixar tudo (~"+A.fmtMB(rem)+")";startBtn.disabled=false}
}
function openDlModal(){
  if($("dlMsg"))$("dlMsg").textContent="";
  $("dlModal").classList.add("on");
  refreshDlModal();
}
$("cfgOpenDl").onclick=()=>{$("cfg").classList.remove("on");openDlModal()};
$("tmDlSugGo").onclick=()=>{
  try{localStorage.setItem(window.ASSETS.LS_SUGGEST_SEEN,"1")}catch(e){}
  $("tmDlSuggest").hidden=true;openDlModal();
};
$("tmDlSugNo").onclick=()=>{
  try{localStorage.setItem(window.ASSETS.LS_SUGGEST_SEEN,"1")}catch(e){}
  $("tmDlSuggest").hidden=true;
};
$("dlClose").onclick=()=>$("dlModal").classList.remove("on");
$("dlModal").onclick=e=>{if(e.target===$("dlModal"))$("dlModal").classList.remove("on")};
$("dlAllowMobile").onchange=e=>{if(window.ASSETS)window.ASSETS.setAllowMobile(!!e.target.checked)};
$("dlStartAll").onclick=async()=>{
  const A=window.ASSETS;if(!A)return;
  const msg=$("dlMsg"),startBtn=$("dlStartAll"),pauseBtn=$("dlPause"),cancelBtn=$("dlCancel");
  const chk=A.canDownloadNow();
  if(!chk.ok){
    msg.textContent=chk.reason==="cellular"?"Você está em dados móveis. Conecte ao Wi-Fi ou marque 'Permitir download em dados móveis'.":"Sem conexão com a internet.";
    sfx("no");return;
  }
  msg.textContent="Baixando recursos em lotes de 4...";
  startBtn.disabled=true;pauseBtn.hidden=false;pauseBtn.textContent="Pausar";cancelBtn.hidden=false;
  const res=await A.downloadPack("all",{
    forceManifest:true,
    currentRealmTheme:currentRealmTheme(),
    onProgress:p=>{
      $("dlProgBar").style.width=p.pct+"%";
      $("dlProgMb").textContent=A.fmtMB(p.doneBytes)+" / "+A.fmtMB(p.totalBytes);
      $("dlProgPct").textContent=p.pct+"%";
      if(p.status==="paused")msg.textContent="Download pausado.";
      else if(p.status==="running")msg.textContent="Baixando ("+p.doneFiles+"/"+p.totalFiles+")...";
    }
  });
  pauseBtn.hidden=true;cancelBtn.hidden=true;
  if(res.ok){msg.textContent="Todos os recursos foram baixados! Pronto para jogar offline.";sfx("win")}
  else if(res.reason==="cancelled"){msg.textContent="Download cancelado."}
  else if(res.reason==="partial"){msg.textContent="Concluído com "+res.failed+" falha(s). Toque em Baixar tudo para tentar novamente."}
  else{msg.textContent="Não foi possível concluir o download."}
  await refreshDlModal();
  refreshCfgAssetsInfo();
};
$("dlPause").onclick=()=>{
  const j=window.ASSETS&&window.ASSETS.getActiveJob();if(!j)return;
  if(j.isPaused()){j.resume();$("dlPause").textContent="Pausar"}
  else{j.pause();$("dlPause").textContent="Retomar"}
};
$("dlCancel").onclick=()=>{
  const j=window.ASSETS&&window.ASSETS.getActiveJob();if(j)j.cancel();
};
async function doClearAssets(){
  if(!window.ASSETS)return;
  if(!confirm("Limpar todos os recursos baixados (imagens em cache e vídeos)? Seu progresso (save) será mantido intacto."))return;
  await window.ASSETS.clearDownloadedAssets();
  sfx("no");
  if($("dlMsg"))$("dlMsg").textContent="Recursos baixados removidos. Seu save foi mantido.";
  hToast("Recursos baixados limpos (save mantido).");
  await refreshDlModal();
  refreshCfgAssetsInfo();
}
$("dlClear").onclick=doClearAssets;
$("cfgClearAssets").onclick=doClearAssets;

function start(data){
  // Contas existentes não são forçadas ao tutorial (mas mantêm "Rever tutorial" em Configurações)
  if((hadExistingLocalSave&&hasRealProgress(P))&&!P.tut){P.tut=1;try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}}
  const qs=new URLSearchParams(location.search);
  const qGod=qs.get("god"),qTut=qs.get("tutorial");
  if(qTut==="1"){
    requestAnimationFrame(frame);
    startTutorial();
  }else if(qGod){
    requestAnimationFrame(frame);
    const gid=TEST_GOD_PAIRS[qGod]?qGod:(qGod==="drag"?"drag":GODS[0]);
    window.testGod(gid,false);
  }else if(data&&data.v===3&&Array.isArray(data.units)&&(data.spec||PHASES[data.idx])){
    startPhase(data.spec||data.idx,data);
    requestAnimationFrame(frame);
  }else{
    document.body.className="splash";
    applyMenuTabBg("");
    showMenuBg(true);
    requestAnimationFrame(frame);
  }
  const hot=window.claude&&window.claude.hot;
  if(hot&&hot.snapshot)hot.snapshot(()=>G&&!G.over?{v:3,idx:G.idx,spec:G.spec,gold:G.gold,lives:G.lives,wave:G.wave,summons:G.summons,xp:G.xp,seed:G.seed,units:G.units.map(u=>({c:u.cls,col:u.col,r:u.r,p:u.pw,rar:u.rar,lvf:u.lvf}))}:{});
}
const hot=window.claude&&window.claude.hot;
if(hot&&hot.ready)hot.ready(start);else start((hot&&hot.data)||{});
if("serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")){navigator.serviceWorker.register("service-worker.js").then(reg=>{reg.update().catch(()=>{})}).catch(()=>{})}
