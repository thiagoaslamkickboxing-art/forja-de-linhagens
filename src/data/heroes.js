/* ================= dados ================= */
const FX={
  burn:{n:"Queimadura",d:"dano contínuo de fogo que se alastra para inimigos próximos"},
  slow:{n:"Lentidão",d:"gelo que reduz a velocidade do alvo"},
  stun:{n:"Paralisia",d:"chance de choque que paralisa por um instante"},
  poison:{n:"Veneno",d:"dano contínuo que acumula a cada acerto"},
  splash:{n:"Explosão",d:"dano em área ao redor do alvo"},
  chain:{n:"Corrente",d:"o ataque salta para outros inimigos"},
  crit:{n:"Crítico",d:"chance de causar dano triplo"},
  gold:{n:"Saque",d:"Essência extra ao abater"},
  weaken:{n:"Maldição",d:"o alvo passa a sofrer mais dano de todos"},
  knock:{n:"Empurrão",d:"chance de jogar o alvo para trás no caminho"},
  buff:{n:"Bênção",d:"aliados vizinhos atacam mais rápido"},
  exec:{n:"Execução",d:"dano extra contra inimigos com pouca vida"},
  frost:{n:"Caça ao lento",d:"dano extra contra inimigos lentos"},
  lift:{n:"Levitar",d:"ergue o inimigo: fica parado 1 s e recebe +25% de dano de Atiradores"},
  fract:{n:"Fratura",d:"racha a armadura: o alvo recebe +20% de dano por 4 s"}
};
const SCH={F:{n:"Fogo",c:"#ff8a3c"},G:{n:"Gelo",c:"#8fd3ff"},L:{n:"Luz",c:"#ffe27a"},N:{n:"Natureza",c:"#86d957"},R:{n:"Raio",c:"#b9a3ff"},S:{n:"Sombra",c:"#c06bd9"},
  // Fase B: Ar (W) e Terra (T). Não usar "A" (código do papel Atirador). Chave de receita: letras em ordem alfabética (F<G<L<N<R<S<T<W)
  T:{n:"Terra",c:"#c48a4a"},W:{n:"Ar",c:"#bff6ea"}};
// Nível efetivo por raridade (30/11/2026): no cálculo de poder, a carta-base conta como nível + RAR_LV_OFF.
// Sem isso um Comum nv 8 (1,12^7 = 2,21) superava um Lendário nv 2 (1,4 × 1,12 = 1,57) por meses (econ-sim).
// O nível mostrado na carta não muda; vale para heroLvf (src/meta/progress.js) e é herdado nas fusões.
const RAR_LV_OFF={C:0,R:1,E:2,L:3};
const RAR={C:{n:"Comum",c:"#b8c0b8",m:1,k:1},R:{n:"Raro",c:"#5aa9ff",m:1.12,k:0.55},E:{n:"Épico",c:"#c07bff",m:1.25,k:0.3},L:{n:"Lendário",c:"#ffb83d",m:1.4,k:0.15},S:{n:"Supremo",c:"#fff3b0",m:1.89,k:0.15},D:{n:"Divino",c:"#fff0a6",m:1.20,k:0.1}};
// [id, nível de fusão, escola, nome, "raça,cabeça,arma,barba", matiz, matiz2, dano, cadência, alcance, efeitos, descrição, raridade (nível 1) ou receitas]
const ROSTER=[
 ["piro",1,"F","Piromante","humano,chapeu,cajado,0",14,42,3,2,3,[["burn",2]],"As chamas pulam de um inimigo para o outro.","C"],
 ["crio",1,"G","Criomante","humano,capuz,orbe,0",205,190,2,3,3,[["slow",2]],"Cada acerto deixa o alvo lento.","C"],
 ["xama",1,"R","Xamã da Tempestade","goblin,bandana,cajado,0",255,55,2,3,3,[["chain",1],["stun",1]],"O choque salta e às vezes paralisa.","C"],
 ["druida",1,"N","Druida","humano,folhas,cajado,1",120,90,2,3,3,[["poison",2]],"Espinhos venenosos que acumulam.","C"],
 ["ladino",1,"S","Ladino Halfling","halfling,capuz,adaga,0",285,45,2,5,1,[["gold",1]],"Ataques rápidos. Abates rendem essência extra.","C"],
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
 ["arqueiraF",1,"F","Arqueira Fênix","elfo,nenhum,arco,0",20,45,4,3,4,[["burn",3],["crit",3],["splash",1]],"Flechas incendiárias que acendem a fila inimiga.","L"],
 ["yeti",1,"G","Caçador de Yetis","humano,nenhum,arco,1",200,195,3,2,5,[["frost",2],["knock",1]],"Arpão de gelo: dano dobrado em inimigos lentos.","C"],
 ["bardo",1,"G","Bardo da Geada","humano,chapeu,livro,0",205,190,1,3,3,[["buff",3],["slow",1]],"Canções geladas que curam e apressam os vizinhos.","R"],
 ["sentinela",1,"G","Sentinela de Cristal","anao,nenhum,punhos,0",195,190,3,2,1,[["slow",3],["knock",1]],"Golem de gelo que segura a frente e deixa lento quem enfrenta.","E"],
 ["golemante",1,"G","Senhor dos Golens de Gelo","humano,capuz,cajado,1",200,210,2,3,3,[["slow",3],["buff",2]],"Ergue golens de gelo que seguram a linha.","L"],
 ["novica",1,"L","Noviça do Sino","humano,capuz,maca,0",48,50,1,3,2,[["buff",3]],"O sino sagrado cura e apressa os vizinhos.","C"],
 ["cacadora",1,"L","Caçadora de Bruxas","humano,chapeu,arco,0",30,50,3,2,4,[["crit",2],["exec",1],["weaken",1]],"Virotes de prata que marcam e executam.","R"],
 ["arcanjo",1,"L","Arcanjo Caído","humano,nenhum,lanca,0",45,55,4,2,2,[["splash",2],["crit",2]],"Uma vez por onda, destrói o primeiro inimigo que alcança a muralha.","E"],
 ["serafina",1,"L","Serafina da Aurora","humano,nenhum,livro,0",50,45,4,2,4,[["weaken",3],["splash",3],["crit",1]],"Raio da aurora que enfraquece a fila.","L"],
 ["domadora",1,"N","Domadora de Lobos","humano,capuz,punhos,0",30,95,3,3,1,[["crit",1],["knock",2]],"Seu lobo morde e derruba quem chega perto.","C"],
 ["cogumelos",1,"N","Xamã dos Cogumelos","goblin,folhas,cajado,0",10,110,2,3,3,[["poison",3]],"Inimigos envenenados soltam esporos nos vizinhos ao morrer.","R"],
 ["urso",1,"N","Guardião Urso","humano,elmo,martelo,0",30,100,3,2,1,[["knock",2],["stun",1]],"Muralha viva de pelo e casca.","E"],
 ["ent",1,"N","Rei Ent Ancestral","elfo,folhas,cajado,0",90,60,2,3,3,[["buff",4],["stun",2],["poison",1]],"Raízes que prendem inimigos e curam muito os vizinhos.","L"],
 ["gnoma",1,"R","Engenhoqueira Gnoma","halfling,bandana,arco,0",30,200,2,4,4,[["chain",1]],"Torreta elétrica: a cada 4 ataques, dispara duas vezes.","C"],
 ["grifo",1,"R","Cavaleiro-Grifo","humano,nenhum,lanca,0",30,210,4,2,2,[["stun",2],["splash",1]],"Mergulho com lança de raio que atordoa a fila.","R"],
 ["tempestade",1,"R","Tempestade Viva","morto,nenhum,orbe,0",220,200,3,3,3,[["chain",3],["stun",1]],"Ao ser invocada, lança um raio em todos os inimigos.","E"],
 ["mercador",1,"S","Mercador Sombrio","humano,capuz,adaga,0",270,45,2,4,1,[["gold",2],["crit",1]],"Lâminas e lábia: cada abate rende essência extra.","C"],
 ["corvos",1,"S","Lorde dos Corvos","morto,capuz,arco,0",260,300,3,2,5,[["weaken",3],["crit",1]],"Seus corvos marcam o inimigo mais forte da tela.","E"],
 ["runas",1,"R","Mestre das Runas","anao,chapeu,livro,1",240,55,3,3,4,[["chain",3],["crit",2],["stun",1]],"Cada runa lida é um relâmpago em cadeia.","L"],
 ["sombra",1,"S","Conde Vampiro","morto,capuz,espada,0",300,350,4,4,1,[["crit",3],["exec",2],["gold",1]],"Florete veloz e sede de sangue: termina quem está fraco.","L"],
 ["lanterna",1,"S","Bruxa da Lanterna","humano,chapeu,orbe,0",275,30,3,3,3,[["weaken",2],["burn",1]],"A chama da lanterna amaldiçoa e queima quem chega perto.","E"],
 // 11 heróis-base que completam os papéis por escola (30/11/2026)
 ["fornalha",1,"F","Sacerdotisa da Fornalha","humano,capuz,cajado,0",16,45,1,3,2,[["buff",2],["burn",1]],"Brasas sagradas: os vizinhos atacam mais rápido e às vezes incendeiam.","R"],
 ["salamandras",1,"F","Domadora de Salamandras","humano,bandana,punhos,0",22,30,2,3,3,[["burn",2]],"Solta uma salamandra de lava que segura a coluna e queima.","E"],
 ["besteira",1,"G","Besteira do Granizo","elfo,capuz,arco,0",200,210,3,2,4,[["slow",1],["crit",2]],"Virotes de gelo que marcam o alvo para todos.","R"],
 ["exorcista",1,"L","Exorcista dos Selos","humano,coroa,livro,0",48,40,3,2,3,[["weaken",1]],"Grava selos sagrados que amaldiçoam quem pisa.","R"],
 ["querubins",1,"L","Pastora de Querubins","humano,nenhum,cajado,0",52,48,2,3,3,[["crit",1]],"Um querubim atira flechas de luz ao lado dela.","R"],
 ["relicario",1,"L","Guardião do Relicário","anao,capuz,maca,1",46,40,2,3,2,[["knock",1]],"Catalisador: a relíquia fortalece a fusão e cura os vizinhos.","C"],
 ["esporeira",1,"N","Semeadora de Esporos","halfling,folhas,cajado,0",100,280,2,3,3,[["poison",2]],"Catalisador: a fusão sobe de nível e espalha esporos na coluna.","E"],
 ["mosqueteira",1,"R","Mosqueteira da Tormenta","humano,chapeu,arco,0",250,45,3,2,4,[["chain",1],["crit",1]],"Tiros carregados que ricocheteiam em outro alvo.","R"],
 ["tamboreiro",1,"R","Tamboreiro do Trovão","orc,bandana,martelo,0",245,50,1,4,2,[["buff",3],["stun",1]],"O tambor de guerra acelera e fortalece os vizinhos.","E"],
 ["contrabandista",1,"R","Contrabandista de Faíscas","goblin,capuz,adaga,0",255,280,2,3,3,[["chain",1]],"Catalisador: a fusão sobe de nível e paralisa a coluna.","C"],
 ["feiticeira",1,"S","Feiticeira do Vazio","humano,capuz,orbe,0",280,300,3,3,3,[["weaken",2],["poison",1]],"Ao chegar, rajada do vazio amaldiçoa os inimigos à frente.","R"],
 // Fase B: 14 heróis-base de Ar (W) e Terra (T). Stats = média dos nível 1 do mesmo papel e raridade (V Comum: média dos V)
 ["mongeV",1,"W","Monge do Vento","humano,capuz,punhos,0",170,190,3.4,2.7,1.3,[["lift",1],["crit",1]],"Golpes leves como o vento; desvia de alguns ataques.","C"],
 ["aprendizV",1,"W","Aprendiz do Vento","halfling,capuz,orbe,0",172,188,2.2,3,2.4,[["lift",1]],"Catalisador: o vento apressa quem nasce da fusão.","C"],
 ["arqueiraC",1,"W","Arqueira dos Céus","elfo,nenhum,arco,0",168,192,3,2,4.3,[["lift",2],["crit",1]],"Flechas de vento que atravessam a fila.","R"],
 ["aeronauta",1,"W","Gnomo Aeronauta","halfling,elmo,martelo,0",175,190,2.5,2.5,3,[["knock",2],["lift",1]],"Espalha minas de vento que arremessam os inimigos.","R"],
 ["sacerdV",1,"W","Sacerdotisa do Vento","humano,capuz,cajado,0",170,186,2.7,3,2.3,[["buff",3],["lift",1]],"Brisa sagrada: vizinhos mais rápidos e esquivos.","E"],
 ["falcoeira",1,"W","Falcoeira","humano,capuz,arco,0",165,190,2,3,3,[["crit",2]],"Seu falcão mergulha em qualquer coluna.","E"],
 ["djinn",1,"W","Djinn da Tempestade","morto,coroa,orbe,0",178,195,4,2,4,[["lift",3],["splash",2],["chain",1]],"Tornados que varrem a coluna inteira.","L"],
 ["guardiaoP",1,"T","Guardião de Pedra","anao,elmo,martelo,1",30,40,3.4,2.7,1.3,[["fract",1],["knock",1]],"Muralha de pedra que atrai os golpes da coluna.","C"],
 ["aprendizT",1,"T","Aprendiz Geomante","humano,capuz,orbe,0",32,42,2.2,3,2.4,[["fract",1]],"Catalisador: a fusão nasce protegida por pedra.","C"],
 ["fundeiro",1,"T","Fundibulário","goblin,bandana,punhos,0",28,38,3,2,4.3,[["fract",2],["splash",1]],"Pedras de funda que racham armaduras.","R"],
 ["sapadora",1,"T","Sapadora","anao,elmo,machado,0",34,40,2.5,2.5,3,[["slow",2],["fract",1]],"Cava areia movediça no caminho inimigo.","R"],
 ["geomante",1,"T","Geomante","humano,chapeu,cajado,1",30,44,3.3,2.7,3,[["stun",2],["splash",2],["fract",1]],"A terra treme a cada poucos feitiços.","E"],
 ["xamaP",1,"T","Xamã das Pedras","orc,chifres,cajado,0",26,40,2,3,3,[["fract",1],["stun",1]],"Ergue um totem que levanta muralhas de pedra.","E"],
 ["montanha",1,"T","Matriarca da Montanha","humano,coroa,cajado,0",36,45,2,3,3,[["buff",3],["fract",2]],"A montanha protege os seus com pedra viva.","L"],

 ["forja",2,"F","Forjador Rúnico","anao,bandana,martelo,1",24,48,4,2,2,[["splash",3],["burn",2]],"Marteladas que espalham fagulhas em área.","FF"],
 ["artilheira",2,"F","Artilheira Rúnica","anao,bandana,arco,0",24,48,3,2.5,4.5,[["splash",2],["burn",2]],"Virotes rúnicos que explodem em fagulhas.","FF"], // par: forja (di)
 ["vapor",2,"G","Mago do Vapor","humano,chapeu,orbe,0",190,20,3,3,3,[["splash",2],["slow",3]],"Nuvens escaldantes que atrasam grupos.","FG"],
 ["caldeireiro",2,"G","Guerreiro do Vapor","anao,elmo,martelo,0",190,20,3.5,2.9,1.9,[["slow",2],["splash",2]],"Armadura-caldeira que ferve a cada golpe.","FG"], // par: vapor (fr)
 ["solar",2,"L","Cavaleiro Solar","humano,elmo,espada,0",42,15,4,2,2,[["burn",2],["crit",3]],"Lâmina em brasa abençoada pelo sol.","FL"],
 ["magoSolar",2,"L","Mago Solar","humano,coroa,livro,0",42,15,2.8,3,3.2,[["burn",2],["weaken",1]],"Lê o sol como um livro e queima a fila.","FL"], // par: solar (di)
 ["cinzas",2,"N","Druida das Cinzas","humano,folhas,cajado,1",40,20,3,3,3,[["burn",3],["poison",3]],"Queimada controlada: fogo e toxina juntos.","FN"],
 ["lenhador",2,"N","Lenhador das Cinzas","orc,folhas,machado,0",40,20,3.5,2.9,1.9,[["burn",2],["poison",2]],"Machado em brasa que deixa veneno no corte.","FN"], // par: cinzas (fr)
 ["plasma",2,"R","Arauto do Plasma","goblin,chapeu,cajado,0",255,30,3,3,3,[["burn",2],["chain",3]],"Raios incandescentes que saltam e incendeiam.","FR"],
 ["punhoPlasma",2,"R","Punho de Plasma","goblin,bandana,punhos,0",255,30,3.5,2.9,1.9,[["burn",2],["chain",2]],"Luvas que soltam plasma no impacto.","FR"], // par: plasma (fr)
 ["magma",2,"F","Berserker de Magma","orc,bandana,punhos,0",6,35,5,2,1,[["burn",3],["knock",2]],"Punhos de lava que jogam o inimigo para trás.","FS"],
 ["xamaMagma",2,"F","Xamã de Magma","orc,chifres,cajado,0",6,35,2.8,3,3.2,[["burn",3],["weaken",1]],"Chama a lava do chão para cima dos inimigos.","FS"], // par: magma (di)
 ["nevasca",2,"G","Bruxa da Nevasca","humano,capuz,orbe,0",215,195,2,4,3,[["slow",3],["stun",2]],"Granizo que quase não deixa ninguém andar.","GG"],
 ["guardaNevasca",2,"G","Guarda da Nevasca","humano,elmo,lanca,0",215,195,3.5,2.9,1.9,[["slow",3],["knock",1]],"Escolta da Bruxa da Nevasca.","GG"], // par: nevasca (fr)
 ["oraculo",2,"L","Oráculo de Cristal","elfo,coroa,livro,0",185,50,2,3,3,[["slow",2],["buff",3]],"Lê o futuro no gelo e apressa os aliados.","GL"],
 ["laminaCristal",2,"L","Lâmina de Cristal","elfo,elmo,espada,0",185,50,3.5,2.9,1.9,[["slow",2],["crit",2]],"Vê o golpe no cristal antes de ele chegar.","GL"], // par: oraculo (fr)
 ["boreal",2,"N","Caçadora Boreal","elfo,chifres,arco,0",175,200,3,2,5,[["slow",2],["crit",3]],"Flechas de gelo com mira impecável.","GN"],
 ["ursoBoreal",2,"N","Montador de Urso Boreal","humano,chifres,lanca,0",175,200,3.5,2.9,1.9,[["slow",2],["knock",2]],"Urso branco e lança de gelo na linha de frente.","GN"], // par: boreal (fr)
 ["lanceiroT",2,"R","Lanceiro da Tormenta","goblin,capuz,lanca,0",225,55,3,3,2,[["slow",2],["chain",3]],"Granizo e faísca na ponta da lança.","GR"],
 ["besteiraT",2,"R","Besteira da Tormenta","goblin,capuz,arco,0",225,55,3,2.5,4.5,[["slow",2],["chain",2]],"Virotes de granizo carregados de faísca.","GR"], // par: lanceiroT (di)
 ["espectro",2,"S","Espectro Gélido","morto,capuz,adaga,0",250,190,3,4,1,[["slow",3],["weaken",2]],"O toque dele gela e fragiliza.","GS"],
 ["carpideira",2,"S","Carpideira Gélida","morto,capuz,orbe,0",250,190,2.8,3,3.2,[["slow",3],["weaken",2]],"O choro dela congela a alma de quem ouve.","GS"], // par: espectro (di)
 ["altacleriga",2,"L","Alta Clériga","humano,coroa,maca,0",52,45,2,3,2,[["buff",4],["stun",1]],"A bênção mais forte do nível 2.","LL"],
 ["cruzada",2,"L","Cruzada da Aurora","humano,elmo,maca,0",52,45,3.5,2.9,1.9,[["stun",1],["buff",2]],"A maça da Alta Clériga na linha de frente.","LL"], // par: altacleriga (fr)
 ["bosque",2,"N","Guardiã do Bosque","elfo,coroa,cajado,0",105,50,2,3,3,[["buff",3],["poison",2]],"Abençoa todos os aliados em volta.","LN"],
 ["sentinelaB",2,"N","Sentinela do Bosque","elfo,folhas,lanca,0",105,50,3.5,2.9,1.9,[["poison",2],["buff",1]],"O bosque não deixa ninguém passar.","LN"], // par: bosque (fr)
 ["juiz",2,"L","Juiz do Trovão","anao,elmo,martelo,1",55,235,4,2,2,[["stun",3],["splash",2]],"A sentença cai como um raio sobre o grupo.","LR"],
 ["arautoJ",2,"L","Arauto do Veredito","humano,coroa,arco,0",55,235,3,2.5,4.5,[["stun",2],["crit",2]],"Besta sagrada que lê a sentença em voz alta.","LR"], // par: juiz (di)
 ["inquisidor",2,"S","Inquisidor Cinzento","humano,capuz,livro,0",265,45,3,2,4,[["weaken",3],["crit",2]],"Marca os condenados de longe.","LS"],
 ["carrasco",2,"S","Carrasco Cinzento","humano,capuz,machado,0",265,45,3.5,2.9,1.9,[["weaken",2],["exec",2]],"Cumpre a sentença do Inquisidor.","LS"], // par: inquisidor (fr)
 ["feras",2,"N","Senhor das Feras","orc,folhas,lanca,0",95,30,4,2,2,[["poison",3],["knock",2]],"Lança envenenada com força de javali.","NN"],
 ["cacadoraF",2,"N","Caçadora da Matilha","elfo,folhas,arco,0",95,30,3,2.5,4.5,[["poison",2],["crit",2]],"Caça com a matilha e aponta a presa.","NN"], // par: feras (di)
 ["atirador",2,"R","Atirador Relâmpago","elfo,elmo,arco,0",60,250,3,3,4,[["chain",3],["crit",2]],"Uma flecha, vários alvos.","NR"],
 ["lanceiroR",2,"R","Lanceiro Relâmpago","elfo,elmo,lanca,0",60,250,3.5,2.9,1.9,[["chain",2],["crit",2]],"Uma estocada, vários alvos.","NR"], // par: atirador (fr)
 ["podre",2,"S","Senhor da Podridão","morto,folhas,foice,0",290,100,2,3,4,[["poison",3],["weaken",3]],"Esporos que apodrecem e fragilizam.","NS"],
 ["pestilente",2,"S","Alquimista da Peste","goblin,capuz,orbe,0",290,100,2.8,3,3.2,[["poison",3],["splash",1]],"Frascos de peste que estouram na fila.","NS"], // par: podre (di)
 ["mongeT",2,"R","Monge da Tempestade","humano,bandana,punhos,1",235,55,3,5,1,[["stun",3],["chain",2]],"Cada soco descarrega um trovão.","RR"],
 ["arqueiroT",2,"R","Arqueiro do Trovão","humano,bandana,arco,0",235,55,3,2.5,4.5,[["stun",2],["chain",2]],"O arco do mosteiro do trovão.","RR"], // par: mongeT (di)
 ["lamina",2,"S","Lâmina Relâmpago","halfling,bandana,adaga,0",262,55,3,5,1,[["chain",2],["crit",3]],"Cortes tão rápidos que faíscam entre os alvos.","RS"],
 ["facaS",2,"S","Atiradora de Facas","halfling,bandana,arco,0",262,55,3,2.5,4.5,[["chain",2],["crit",3]],"Facas relâmpago arremessadas sem errar.","RS"], // par: lamina (di)
 ["ceifador",2,"S","Ceifador do Crepúsculo","morto,coroa,foice,0",255,350,4,2,3,[["weaken",3],["crit",3],["gold",2]],"Marca, executa e recolhe o espólio.","SS"],
 ["bruxaCrep",2,"S","Bruxa do Crepúsculo","morto,coroa,livro,0",255,350,2.8,3,3.2,[["weaken",3],["exec",2]],"Lê o nome dos condenados no livro do crepúsculo.","SS"], // par: ceifador (di)
 // Fase B — nível 2 (15, uma por dupla nova). Stats = média dos nível 2 atuais do mesmo papel (pela arma)
 ["ventania",2,"W","Dançarino da Ventania","elfo,capuz,espada,0",170,190,3.5,2.9,1.9,[["lift",2],["crit",2]],"Lâminas que giram num redemoinho.","WW"],
 ["arqueiraV",2,"W","Arqueira da Ventania","elfo,capuz,arco,0",170,190,3,2.5,4.5,[["lift",2],["crit",2]],"Dança com o arco no meio do redemoinho.","WW"], // par: ventania (di)
 ["rochedo",2,"T","Guardião Rochedo","anao,elmo,martelo,1",30,40,3.5,2.9,1.9,[["fract",2],["knock",2]],"Metade homem, metade pedra.","TT"],
 ["fundibularia",2,"T","Fundibulária de Granito","anao,bandana,arco,0",30,40,3,2.5,4.5,[["fract",2],["knock",1]],"Pedras de granito que racham qualquer armadura.","TT"], // par: rochedo (di)
 ["areia",2,"W","Andarilho das Areias","humano,capuz,lanca,0",170,35,3.5,2.9,1.9,[["lift",1],["fract",1],["slow",1]],"Vento e areia que cegam a fila.","TW"],
 ["miragem",2,"W","Mago da Miragem","humano,capuz,orbe,0",170,35,2.8,3,3.2,[["lift",1],["fract",1],["slow",1]],"Ninguém acerta o que vê pela miragem.","TW"], // par: areia (di)
 ["siroco",2,"F","Arauto do Siroco","humano,chapeu,cajado,0",18,175,2.8,3,3.2,[["burn",2],["lift",1],["splash",1]],"Vento quente que ergue e queima.","FW"],
 ["dervixe",2,"F","Dervixe do Siroco","humano,bandana,espada,0",18,175,3.5,2.9,1.9,[["burn",2],["lift",1]],"Gira como o vento quente do deserto.","FW"], // par: siroco (fr)
 ["gelido",2,"W","Espírito do Vento Gélido","morto,capuz,orbe,0",195,175,2.8,3,3.2,[["slow",2],["lift",1],["chain",1]],"Névoa gelada que levanta e congela.","GW"],
 ["cavaleiroG",2,"W","Cavaleiro do Vento Gélido","humano,elmo,espada,0",195,175,3.5,2.9,1.9,[["slow",2],["lift",1]],"Asas de gelo e espada contra o céu.","GW"], // par: gelido (fr)
 ["alado",2,"L","Cavaleiro Alado","humano,elmo,lanca,0",48,175,3.5,2.9,1.9,[["buff",2],["crit",2]],"Asas de prata, terror dos voadores.","LW"],
 ["arqueiraAlada",2,"L","Arqueira Alada","elfo,elmo,arco,0",48,175,3,2.5,4.5,[["crit",2],["buff",1]],"Asas de prata e flechas para o céu.","LW"], // par: alado (di)
 ["druidaV",2,"N","Druida dos Ventos","elfo,folhas,cajado,1",115,175,2.8,3,3.2,[["poison",2],["splash",2]],"O vento espalha o veneno para os vizinhos.","NW"],
 ["guardaVento",2,"N","Guardiã dos Ventos","elfo,folhas,lanca,0",115,175,3.5,2.9,1.9,[["poison",2],["knock",1]],"Some num sopro e volta pelas costas.","NW"], // par: druidaV (fr)
 ["cacadorT",2,"R","Caçador de Tempestades","humano,bandana,arco,0",240,175,3,2.5,4.5,[["chain",2],["knock",1],["lift",1]],"Flechas de raio que erguem o último alvo.","RW"],
 ["cavaleiroT",2,"R","Cavaleiro da Tempestade","humano,elmo,lanca,0",240,175,3.5,2.9,1.9,[["chain",2],["stun",1]],"Cavalga o grifo da tempestade.","RW"], // par: cacadorT (fr)
 ["sussurro",2,"W","Assassino Sussurrante","goblin,capuz,adaga,0",168,280,3.5,2.9,1.9,[["crit",3],["exec",2]],"Some numa rajada e reaparece pelas costas.","SW"],
 ["zarabatana",2,"W","Caçador da Zarabatana","goblin,capuz,arco,0",168,280,3,2.5,4.5,[["crit",3],["exec",1]],"Dardos que chegam com o vento, sem som.","SW"], // par: sussurro (di)
 ["obsidiana",2,"T","Forjador de Obsidiana","anao,bandana,martelo,1",20,35,3.5,2.9,1.9,[["burn",2],["fract",2]],"Martelo de lava que racha armaduras.","FT"],
 ["vidreira",2,"T","Vidreira de Obsidiana","humano,bandana,orbe,0",20,35,2.8,3,3.2,[["burn",2],["fract",2]],"Sopra vidro vulcânico em lâminas.","FT"], // par: obsidiana (di)
 ["permafrost",2,"G","Sentinela do Permafrost","orc,elmo,machado,0",205,35,3.5,2.9,1.9,[["slow",2],["knock",1],["fract",1]],"Terra congelada que não cede.","GT"],
 ["arpoadora",2,"G","Arpoadora do Permafrost","orc,elmo,arco,0",205,35,3,2.5,4.5,[["slow",2],["fract",1]],"Arpões de gelo eterno que prendem a presa.","GT"], // par: permafrost (di)
 ["templario",2,"L","Templário de Granito","humano,elmo,espada,1",46,35,3.5,2.9,1.9,[["buff",2],["fract",1],["weaken",1]],"Armadura de granito que protege os vizinhos.","LT"],
 ["capelao",2,"L","Capelão de Granito","humano,coroa,maca,0",46,35,2,3,2.7,[["buff",3],["fract",1]],"Abençoa a pedra que protege os irmãos.","LT"], // par: templario (di)
 ["raizes",2,"T","Guardião das Raízes","elfo,folhas,maca,0",35,110,3.5,2.9,1.9,[["poison",2],["slow",1],["fract",1]],"Raízes que agarram quem passa.","NT"],
 ["musgo",2,"T","Guardiã do Musgo","elfo,folhas,cajado,0",35,110,2,3,2.7,[["buff",3],["poison",1]],"O musgo das pedras fecha as feridas.","NT"], // par: raizes (di)
 ["sismico",2,"T","Martelo Sísmico","anao,elmo,martelo,0",32,240,3.5,2.9,1.9,[["stun",2],["splash",2]],"Cada martelada faz o chão tremer.","RT"],
 ["ressoadora",2,"T","Ressoadora Sísmica","anao,chapeu,cajado,0",32,240,2.8,3,3.2,[["stun",2],["chain",1]],"Faz a terra vibrar como um sino.","RT"], // par: sismico (di)
 ["cripta",2,"S","Cavaleiro da Cripta","morto,elmo,espada,0",280,35,3.5,2.9,1.9,[["weaken",2],["exec",2]],"Ao cair, sua armadura de pedra explode.","ST"],
 ["necrolatra",2,"S","Necrólatra de Ossos","morto,capuz,cajado,0",280,35,2.8,3,3.2,[["weaken",2],["fract",1]],"Levanta os mortos da cripta para lutar.","ST"], // par: cripta (di)

 ["tita",3,"F","Titã de Magma","orc,chifres,martelo,0",8,40,5,2,2,[["splash",4],["burn",4],["knock",3]],"Cada impacto é uma erupção.","FF FS"],
 ["canhoneira",3,"F","Canhoneira de Magma","anao,bandana,arco,0",8,40,3.5,2.8,4.5,[["splash",3],["burn",3],["knock",2]],"Canhão de mão que dispara pedras de magma.","FF FS"], // par: tita (di)
 ["fenix",3,"F","Invocador da Fênix","draconato,chapeu,cajado,0",20,50,4,3,3,[["burn",4],["crit",3],["splash",3]],"Chamas sagradas que renascem a cada golpe.","FL"],
 ["cavaleiroFenix",3,"F","Cavaleiro da Fênix","humano,elmo,espada,0",20,50,4.2,3.2,1.7,[["burn",3],["crit",3],["splash",2]],"Asas de fogo que não aceitam a derrota.","FL"], // par: fenix (fr)
 ["arquimago",3,"R","Arquimago da Tempestade","humano,chapeu,cajado,1",225,55,3,3,4,[["chain",4],["stun",3],["burn",2]],"Comanda raio e fogo ao mesmo tempo.","FR RR"],
 ["guardiaoArc",3,"R","Guardião Arcano da Tempestade","anao,elmo,martelo,1",225,55,4.2,3.2,1.7,[["chain",3],["stun",2],["burn",2]],"Protege a torre do Arquimago.","FR RR"], // par: arquimago (fr)
 ["rainhaE",3,"G","Rainha do Gelo Eterno","elfo,coroa,orbe,0",200,185,3,3,4,[["slow",4],["splash",3],["stun",2]],"Onde ela olha, o caminho congela.","FG GG"],
 ["cavaleiroE",3,"G","Cavaleiro do Gelo Eterno","elfo,elmo,lanca,0",200,185,4.2,3.2,1.7,[["slow",4],["splash",2],["stun",1]],"O campeão da Rainha do Gelo Eterno.","FG GG"], // par: rainhaE (fr)
 ["valquiria",3,"G","Valquíria Boreal","humano,elmo,espada,0",198,48,4,3,2,[["crit",4],["slow",3],["splash",2]],"Lâmina de gelo que varre a linha de frente.","GL GN"],
 ["escudeiraB",3,"G","Escudeira Boreal","humano,elmo,espada,0",198,48,4.2,3.2,1.7,[["crit",3],["slow",3],["splash",2]],"Irmã da Valquíria, de espada e escudo.","GL GN"], // par: valquiria (fr)
 ["furacao",3,"R","Senhor dos Furacões","goblin,chifres,lanca,0",245,60,3,4,2,[["chain",4],["slow",3],["crit",3]],"Vento, granizo e faísca num só golpe.","GR NR"],
 ["atiradorF",3,"R","Atirador dos Furacões","goblin,chifres,arco,0",245,60,3.5,2.8,4.5,[["chain",3],["slow",2],["crit",2]],"Flechas que viram três no meio do vento.","GR NR"], // par: furacao (di)
 ["anciao",3,"N","Arquidruida Ancião","elfo,folhas,cajado,1",115,60,2,4,3,[["poison",4],["buff",4],["knock",2]],"A floresta inteira luta ao lado dele.","LN NN"],
 ["entGuerreiro",3,"N","Ent Guerreiro","elfo,folhas,martelo,1",115,60,4.2,3.2,1.7,[["poison",3],["knock",3],["buff",1]],"A floresta antiga aprendeu a lutar.","LN NN"], // par: anciao (fr)
 ["colosso",3,"N","Colosso de Espinhos","orc,folhas,punhos,0",80,20,5,2,1,[["poison",4],["burn",3],["splash",3]],"Punhos de sarça ardente.","FN"],
 ["espinheira",3,"N","Arqueira de Espinhos","elfo,folhas,arco,0",80,20,3.5,2.8,4.5,[["poison",3],["burn",2],["crit",2]],"Espinhos em brasa que perfuram a fila.","FN"], // par: colosso (di)
 ["hierofante",3,"L","Hierofante Dourado","humano,coroa,livro,1",48,200,2,3,3,[["buff",5],["stun",3],["splash",2]],"A maior bênção do jogo.","LL LR"],
 ["campeaoD",3,"L","Campeão Dourado","humano,coroa,espada,0",48,200,4.2,3.2,1.7,[["stun",2],["splash",3],["buff",2]],"A espada do Hierofante.","LL LR"], // par: hierofante (fr)
 ["eclipse",3,"L","Arcanista do Eclipse","elfo,capuz,espada,0",280,48,4,3,2,[["weaken",4],["crit",4],["burn",2]],"Luz e sombra na mesma lâmina.","LS"],
 ["arqueiraEcl",3,"L","Arqueira do Eclipse","elfo,capuz,arco,0",280,48,3.5,2.8,4.5,[["weaken",3],["crit",3],["burn",1]],"Metade da flecha é luz, metade é sombra.","LS"], // par: eclipse (di)
 ["lich",3,"S","Rei Lich","morto,coroa,orbe,0",275,120,3,3,3,[["weaken",4],["poison",3],["gold",3]],"Tudo que ele toca definha e vira essência.","NS SS"],
 ["cavaleiroLich",3,"S","Cavaleiro do Rei Lich","morto,coroa,espada,0",275,120,4.2,3.2,1.7,[["weaken",3],["poison",3],["exec",1]],"Jurou servir o Rei Lich para sempre.","NS SS"], // par: lich (fr)
 ["fantasma",3,"S","Assassino Fantasma","halfling,capuz,adaga,0",255,190,4,5,1,[["crit",5],["exec",3],["slow",2]],"Aparece só para terminar o serviço.","GS RS"],
 ["espadachimF",3,"S","Espadachim Fantasma","halfling,capuz,adaga,0",255,190,4.2,3.2,1.7,[["crit",4],["exec",3],["slow",1]],"Fica na frente, mas ninguém consegue tocá-lo.","GS RS"], // par: fantasma (fr)
 // Fase B — nível 3 (4, cobrem as 15 duplas novas). Stats = média dos nível 3 atuais do mesmo papel
 ["tufao",3,"W","Senhor do Tufão","humano,coroa,cajado,0",172,190,3.3,3,3.5,[["lift",3],["chain",2],["splash",2]],"Segura um tufão na palma da mão.","NW RW SW WW"],
 ["guerreiroTufao",3,"W","Guerreiro do Tufão","humano,coroa,espada,0",172,190,4.2,3.2,1.7,[["lift",3],["crit",2],["splash",2]],"Gira no olho do tufão.","NW RW SW WW"], // par: tufao (fr)
 ["arcanjoV",3,"L","Arcanjo dos Ventos","humano,elmo,espada,0",48,178,2,3.5,3,[["buff",3],["crit",2],["lift",2]],"Asas brancas que comandam o vento.","FW GW LW"],
 ["profetisaV",3,"L","Profetisa dos Ventos","humano,coroa,cajado,0",48,178,2,3.5,3,[["buff",3],["lift",2],["crit",1]],"Ouve o vento e cura quem ele toca.","FW GW LW"], // par: arcanjoV (di)
 ["guardiaoM",3,"T","Guardião da Montanha","anao,coroa,martelo,1",30,42,4.2,3.2,1.7,[["fract",3],["knock",3],["stun",1]],"Ergue muralhas de pedra na sua coluna.","NT RT ST TT"],
 ["balestreira",3,"T","Balestreira da Montanha","anao,elmo,arco,0",30,42,3.5,2.8,4.5,[["fract",3],["knock",2],["stun",1]],"Balestra pesada montada na muralha de pedra.","NT RT ST TT"], // par: guardiaoM (di)
 ["sultao",3,"T","Sultão das Areias","humano,coroa,foice,1",38,172,4.2,3.2,1.7,[["fract",2],["lift",2],["slow",2]],"Areia e magma sob o seu comando.","FT GT LT TW"],
 ["vizir",3,"T","Vizir das Areias","humano,coroa,cajado,0",38,172,3.3,3,3.5,[["fract",2],["lift",2],["slow",2]],"O conselheiro que sussurra para a areia.","FT GT LT TW"], // par: sultao (di)

 ["avatar",4,"R","Avatar dos Elementos","elfo,coroa,orbe,0",48,190,3,3,4,[["burn",2],["chain",2],["slow",2]],"Fogo, gelo e raio numa só entidade.","FG"],
 ["campeaoElem",4,"R","Campeão dos Elementos","elfo,coroa,espada,0",48,190,4.2,3,1.7,[["burn",2],["chain",2],["slow",2]],"A espada que o Avatar forjou.","FG"], // par: avatar (fr)
 ["dragao",4,"F","Imperador Dragão","draconato,coroa,lanca,0",5,45,4,2,3,[["burn",4],["splash",3],["knock",4]],"O campo inteiro vira brasa.","FF"],
 ["dragoaArq",4,"F","Arqueira-Dragão Imperial","draconato,coroa,arco,0",5,45,3.2,2.6,4.2,[["burn",4],["splash",3],["crit",2]],"Flechas com o fogo do Imperador.","FF"], // par: dragao (di)
 ["glacial",4,"G","Titã Glacial","humano,chifres,martelo,1",205,185,5,2,2,[["slow",5],["splash",4],["stun",3]],"Cada martelada é uma avalanche.","GG"],
 ["xamaGlacial",4,"G","Xamã Glacial","humano,chifres,cajado,0",205,185,3,3,3.7,[["slow",5],["splash",3],["stun",2]],"Fala com a geleira, e a geleira desce.","GG"], // par: glacial (di)
 ["trovao",4,"R","Senhor do Trovão","anao,coroa,livro,1",235,55,2,3,4,[["chain",2],["stun",2],["crit",3]],"O céu obedece a cada palavra.","RR"],
 ["marteloTrov",4,"R","Martelo do Trovão","anao,coroa,martelo,1",235,55,4.2,3,1.7,[["chain",3],["stun",3],["crit",2]],"O braço do Senhor do Trovão.","RR"], // par: trovao (fr)
 ["vida",4,"N","Mãe da Floresta","elfo,folhas,cajado,0",100,48,4,4,1,[["buff",5],["poison",5],["crit",4]],"Tudo em volta dela cresce e ataca mais rápido.","NN"],
 ["paiFloresta",4,"N","Pai da Floresta","elfo,folhas,martelo,1",100,48,4.2,3,1.7,[["poison",4],["knock",3],["buff",2]],"Companheiro da Mãe da Floresta.","NN"], // par: vida (fr)
 ["abismo",4,"S","Soberano do Abismo","morto,chifres,foice,0",300,350,5,3,1,[["weaken",5],["crit",5],["exec",4],["splash",3]],"Onde ele aponta, nada sobrevive.","SS"],
 ["arautoAbismo",4,"S","Arauto do Abismo","morto,chifres,orbe,0",300,350,3,3,3.7,[["weaken",5],["crit",3],["splash",3]],"Anuncia o Soberano com a voz do vazio.","SS"], // par: abismo (di)
 ["serafim",4,"L","Serafim da Aurora","humano,coroa,espada,0",46,56,5,4,0,[["buff",4],["splash",5],["crit",4]],"Asas de ouro que curam aliados e purificam a linha.","LL"],
 ["campeaoAurora",4,"L","Campeão da Aurora","humano,coroa,espada,0",46,56,4.2,3,1.7,[["splash",4],["crit",4],["buff",2]],"Leva a espada que o Serafim abençoou.","LL"], // par: serafim (fr)
 ["fenixI",4,"F","Fênix Imperial","draconato,coroa,cajado,0",18,52,3,3,3,[["burn",2],["crit",2],["splash",2]],"Chamas imperiais que renascem das próprias cinzas.","FL"],
 ["guardaFenix",4,"F","Guarda da Fênix Imperial","draconato,elmo,lanca,0",18,52,4.2,3,1.7,[["burn",3],["crit",3],["splash",2]],"Guarda imperial com asas de fênix.","FL"], // par: fenixI (fr)
 ["vulcano",4,"F","Colosso Vulcânico","orc,chifres,martelo,0",10,32,3,2,3,[["burn",3],["poison",2],["splash",2]],"Abre fissuras de lava e cinza tóxica sob os inimigos.","FN"],
 ["artilheiroV",4,"F","Artilheiro Vulcânico","orc,chifres,arco,0",10,32,3.2,2.6,4.2,[["burn",3],["poison",2],["splash",3]],"Canhão de lava nos ombros.","FN"], // par: vulcano (di)
 ["supernova",4,"R","Arauto da Supernova","humano,chapeu,orbe,0",28,255,3,3,4,[["burn",3],["chain",2],["stun",2]],"Libera descargas estelares de fogo e relâmpago.","FR"],
 ["cometa",4,"R","Cometa Vivo","humano,elmo,punhos,0",28,255,4.2,3,1.7,[["burn",3],["chain",3],["stun",2]],"Cai do céu como uma estrela e não para de bater.","FR"], // par: supernova (fr)
 ["inferno",4,"F","Senhor do Inferno","morto,chifres,espada,0",2,330,5,3,1,[["burn",5],["weaken",4],["exec",4],["splash",3]],"Lâmina maldita que marca e incinera os condenados.","FS"],
 ["bruxaInferno",4,"F","Bruxa do Inferno","humano,chifres,livro,0",2,330,3,3,3.7,[["burn",5],["weaken",3],["exec",2]],"Lê o nome dos condenados nas chamas.","FS"], // par: inferno (di)
 ["valqC",4,"G","Valquíria Celestial","humano,elmo,lanca,0",196,52,5,4,0,[["slow",5],["crit",5],["buff",5],["splash",3]],"Investida sagrada de gelo que protege os aliados vizinhos.","GL"],
 ["lanceiraCel",4,"G","Lanceira Celestial","humano,elmo,lanca,0",196,52,4.2,3,1.7,[["slow",4],["crit",4],["splash",2]],"A lança que segue o estandarte da Valquíria.","GL"], // par: valqC (fr)
 ["mamute",4,"G","Mamute Ancestral","orc,chifres,punhos,0",208,180,5,4,0,[["slow",5],["knock",4],["splash",4]],"Colosso da tundra cujos passos congelam e derrubam a fila.","GN"],
 ["cacadorMamute",4,"G","Caçador de Mamutes","orc,chifres,arco,0",208,180,3.2,2.6,4.2,[["slow",4],["knock",3],["crit",2]],"Arpão gigante que derruba até mamutes.","GN"], // par: mamute (di)
 ["leviata",4,"G","Leviatã da Tormenta","draconato,chifres,orbe,0",214,240,4,3,3,[["slow",4],["chain",3],["stun",3]],"Convoca mares gelados e raios que estilhaçam o campo.","GR"],
 ["guerreiroLev",4,"G","Guerreiro Leviatã","draconato,chifres,lanca,0",214,240,4.2,3,1.7,[["slow",4],["chain",3],["stun",2]],"Saiu do mar gelado junto com o Leviatã.","GR"], // par: leviata (fr)
 ["banshee",4,"S","Rainha Banshee","morto,coroa,orbe,0",262,195,3,3,4,[["slow",4],["weaken",4],["crit",3]],"Lamento glacial que marca e fragiliza os mais fortes.","GS"],
 ["cavaleiraBanshee",4,"S","Cavaleira Banshee","morto,coroa,espada,0",262,195,4.2,3,1.7,[["slow",3],["weaken",4],["crit",3]],"A guarda morta da Rainha Banshee.","GS"], // par: banshee (fr)
 ["arvoreS",4,"N","Guardião da Árvore Sagrada","elfo,folhas,cajado,1",112,52,3,4,2,[["buff",5],["stun",3],["poison",4],["splash",2]],"Raízes sagradas que fortalecem a linha e despertam brotos.","LN"],
 ["guardiaoRaiz",4,"N","Guardião da Raiz Sagrada","elfo,folhas,maca,0",112,52,4.2,3,1.7,[["stun",3],["poison",3],["knock",2]],"As raízes da Árvore Sagrada feitas guerreiro.","LN"], // par: arvoreS (fr)
 ["arcanjoR",4,"L","Arcanjo do Relâmpago","humano,coroa,lanca,0",52,235,4,3,3,[["chain",3],["stun",3],["crit",3]],"Mergulha dos céus num trovão dourado em cadeia.","LR"],
 ["profetaRel",4,"L","Profeta do Relâmpago","humano,coroa,livro,0",52,235,3,3,3.7,[["chain",4],["stun",3],["crit",2]],"Profetiza o raio, e o raio cai.","LR"], // par: arcanjoR (di)
 ["eclipseL",4,"L","Senhor do Eclipse","elfo,capuz,espada,0",286,48,4,4,1,[["weaken",4],["crit",5],["exec",4],["splash",4]],"Unifica luz e sombra na mesma lâmina, forçando Eclipse.","LS"],
 ["oraculoEcl",4,"L","Oráculo do Eclipse","elfo,capuz,cajado,0",286,48,3.5,3.5,2,[["buff",4],["weaken",3],["crit",2]],"Vê os dois lados do eclipse e protege os seus.","LS"], // par: eclipseL (di)
 ["hidra",4,"N","Hidra da Tempestade","draconato,chifres,arco,0",132,245,2,2,4,[["poison",2],["chain",2],["crit",2]],"Múltiplas cabeças que cospem toxina e relâmpago sem pausa.","NR"],
 ["hidraGuerra",4,"N","Hidra de Guerra","draconato,chifres,punhos,0",132,245,4.2,3,1.7,[["poison",4],["chain",2],["splash",3]],"A hidra que morde em vez de cuspir.","NR"], // par: hidra (fr)
 ["praga",4,"S","Matriarca da Praga","morto,folhas,cajado,0",294,108,3,3,4,[["poison",4],["weaken",4],["splash",3]],"Semeia poças pestilentas que se alastram sem cessar.","NS"],
 ["cavaleiroPraga",4,"S","Cavaleiro da Praga","morto,folhas,foice,0",294,108,4.2,3,1.7,[["poison",4],["weaken",3],["splash",2]],"Semeia a praga com a foice.","NS"], // par: praga (fr)
 ["ninjaR",4,"S","Imperador das Sombras Elétricas","halfling,bandana,adaga,0",258,56,3,4,1,[["chain",3],["crit",4],["exec",3]],"Cortes relâmpago que marcam, executam e encadeiam.","RS"],
 ["shuriken",4,"S","Lançadora de Shuriken Elétricas","halfling,bandana,arco,0",258,56,3.2,2.6,4.2,[["chain",3],["crit",4],["exec",2]],"Estrelas elétricas que nunca voltam vazias.","RS"], // par: ninjaR (di)
 // Fase B — nível 4 (15, um por dupla nova). Stats = média dos nível 4 atuais do mesmo papel
 ["roc",4,"W","Roc Ancestral","draconato,coroa,punhos,0",170,48,4.2,3,1.7,[["lift",4],["splash",3],["knock",3]],"Ave colossal que mergulha na fila mais cheia.","WW"],
 ["arqueiraRoc",4,"W","Arqueira do Roc","elfo,coroa,arco,0",170,48,3.2,2.6,4.2,[["lift",4],["crit",3],["splash",2]],"Atira das costas do Roc Ancestral.","WW"], // par: roc (di)
 ["behemoth",4,"T","Behemoth de Pedra","orc,chifres,martelo,1",28,40,4.2,3,1.7,[["fract",4],["stun",3],["knock",3]],"Montanha que anda; ao cair, a terra treme.","TT"],
 ["geomanteAnc",4,"T","Geomante Ancestral","orc,chifres,cajado,0",28,40,3,3,3.7,[["fract",4],["stun",3],["splash",2]],"Conduz o Behemoth com a voz da montanha.","TT"], // par: behemoth (di)
 ["farao",4,"T","Faraó das Areias","humano,coroa,cajado,0",40,172,3,3,3.7,[["fract",3],["lift",3],["slow",3]],"Invoca tempestades de areia sem parar.","TW"],
 ["guardaFarao",4,"T","Guarda do Faraó","humano,coroa,lanca,0",40,172,4.2,3,1.7,[["fract",3],["lift",2],["slow",3]],"Guarda a tumba do Faraó há mil anos.","TW"], // par: farao (fr)
 ["ifrit",4,"F","Ifrit do Siroco","draconato,chifres,punhos,0",10,172,4.2,3,1.7,[["burn",4],["lift",2],["splash",3]],"Gênio de fogo que ergue e incendeia.","FW"],
 ["djinnaBrasa",4,"F","Djinna das Brasas","draconato,chifres,orbe,0",10,172,3,3,3.7,[["burn",4],["lift",2],["splash",3]],"Irmã do Ifrit, feita de brasa e vento.","FW"], // par: ifrit (di)
 ["wyrm",4,"G","Wyrm da Nevasca","draconato,chifres,orbe,0",200,172,3,3,3.7,[["slow",4],["lift",2],["chain",2]],"Dragão cujo sopro é uma nevasca.","GW"],
 ["cavaleiroWyrm",4,"G","Cavaleiro do Wyrm","draconato,elmo,lanca,0",200,172,4.2,3,1.7,[["slow",4],["lift",2],["chain",1]],"Monta o Wyrm da Nevasca.","GW"], // par: wyrm (fr)
 ["pegaso",4,"L","Rainha Pégaso","elfo,coroa,lanca,0",50,175,4.3,4,0.8,[["buff",4],["crit",3]],"Investida alada que atravessa a coluna.","LW"],
 ["cavaleiroPegaso",4,"L","Cavaleiro Pégaso","humano,elmo,lanca,0",50,175,4.2,3,1.7,[["buff",2],["crit",3],["knock",2]],"O irmão da Rainha Pégaso, que desce para lutar.","LW"], // par: pegaso (fr)
 ["silfide",4,"N","Rainha Sílfide","elfo,folhas,orbe,0",115,172,3,3,3.7,[["poison",3],["splash",3],["lift",2]],"O vento leva o veneno de um inimigo a outro.","NW"],
 ["guardaSilfide",4,"N","Guardião Sílfide","elfo,folhas,lanca,0",115,172,4.2,3,1.7,[["poison",3],["splash",2],["lift",2]],"Asas de libélula e lança envenenada.","NW"], // par: silfide (fr)
 ["passaroT",4,"R","Pássaro-Trovão","draconato,coroa,punhos,0",240,172,4.2,3,1.7,[["chain",4],["stun",2],["lift",2]],"Penas de relâmpago que erguem a fila.","RW"],
 ["atiradoraTrov",4,"R","Atiradora do Pássaro-Trovão","humano,bandana,arco,0",240,172,3.2,2.6,4.2,[["chain",4],["stun",2],["lift",2]],"Flechas com penas de relâmpago.","RW"], // par: passaroT (di)
 ["ventoNegro",4,"S","Ceifador do Vento Negro","morto,capuz,foice,0",285,172,4.2,3,1.7,[["crit",4],["exec",3],["lift",1]],"Some no vento depois de cada execução.","SW"],
 ["feitVentoNegro",4,"S","Feiticeiro do Vento Negro","morto,capuz,orbe,0",285,172,3,3,3.7,[["crit",3],["exec",3],["lift",2]],"Chama o vento que leva as almas.","SW"], // par: ventoNegro (di)
 ["senhorObs",4,"T","Senhor de Obsidiana","anao,coroa,martelo,1",20,30,4.2,3,1.7,[["burn",3],["fract",3],["splash",3]],"Cada golpe abre uma poça de magma.","FT"],
 ["balistaObs",4,"T","Balista de Obsidiana","anao,coroa,arco,1",20,30,3.2,2.6,4.2,[["burn",3],["fract",3],["splash",2]],"Dispara lanças de obsidiana em brasa.","FT"], // par: senhorObs (di)
 ["gigantG",4,"G","Gigante do Permafrost","orc,elmo,machado,1",205,32,4.2,3,1.7,[["slow",3],["fract",3],["knock",3]],"Rocha congelada que estilhaça quem congela.","GT"],
 ["bruxaPermafrost",4,"G","Bruxa do Permafrost","humano,capuz,orbe,0",205,32,3,3,3.7,[["slow",4],["fract",3],["stun",1]],"Onde ela pisa, a terra congela.","GT"], // par: gigantG (di)
 ["colossoOuro",4,"L","Colosso de Ouro","anao,coroa,martelo,0",46,32,4.3,4,0.8,[["buff",3],["fract",2],["weaken",2]],"Runas douradas que protegem os vizinhos.","LT"],
 ["sacerdOuro",4,"L","Sacerdotisa de Ouro","humano,coroa,cajado,0",46,32,3.5,3.5,2,[["buff",4],["fract",2],["weaken",2]],"Grava as runas que dão vida ao Colosso.","LT"], // par: colossoOuro (di)
 ["tartaruga",4,"N","Tartaruga Ancestral","orc,folhas,maca,0",110,32,4.2,3,1.7,[["poison",2],["slow",3],["fract",2]],"Uma ilha viva que atrai os golpes da coluna.","NT"],
 ["xamaIlha",4,"N","Xamã da Ilha Viva","orc,folhas,cajado,0",110,32,3.5,3.5,2,[["buff",3],["poison",2],["slow",2]],"Vive nas costas da Tartaruga Ancestral.","NT"], // par: tartaruga (di)
 ["golemT",4,"R","Golem do Trovão","anao,elmo,punhos,0",238,32,4.2,3,1.7,[["stun",3],["chain",3],["fract",2]],"Pisadas elétricas que racham o chão.","RT"],
 ["runistaTrov",4,"R","Runista do Trovão","anao,chapeu,livro,1",238,32,3,3,3.7,[["stun",3],["chain",3],["fract",2]],"Escreveu as runas que movem o Golem.","RT"], // par: golemT (di)
 ["cripta4",4,"S","Senhor da Cripta","morto,coroa,foice,0",285,32,4.2,3,1.7,[["weaken",3],["exec",3],["fract",2]],"Os mortos viram muralhas de ossos.","ST"],
 ["senhoraCripta",4,"S","Senhora da Cripta","morto,coroa,cajado,0",285,32,3,3,3.7,[["weaken",3],["exec",2],["fract",2]],"Rainha dos ossos que o Senhor da Cripta guarda.","ST"], // par: cripta4 (di)

 // Deuses: as duplas da Fase B (8 escolas, 36 no total) foram acrescentadas no fim de cada receita; as 21 antigas não mudam
 ["solD",5,"L","Deus do Sol","humano,coroa,cajado,0",48,54,5,4,0,[["buff",5],["splash",4],["crit",4]],"O soberano da aurora que ilumina e fortalece todo o campo.","LL FL LR LN LT"],
 ["infernoD",5,"F","Deus das Chamas","draconato,coroa,martelo,0",10,36,5,3,1,[["burn",5],["splash",4],["knock",3]],"Senhor primordial do fogo que incinera a linha inteira.","FF FG FR FW"],
 ["invernoD",5,"G","Deusa do Inverno","elfo,coroa,orbe,0",198,210,3,3,3,[["slow",4],["splash",3],["frost",3]],"Soberana do gelo eterno que paralisa exércitos inteiros.","GG GL GR GT"],
 ["gaiaD",5,"N","Gaia","elfo,folhas,cajado,0",112,52,5,4,0,[["buff",5],["poison",5],["stun",3]],"A mãe viva da natureza que ergue aliados e enraíza invasores.","NN FN GN NS NW"],
 ["trovaoD",5,"R","Deus da Tempestade","humano,coroa,orbe,0",238,56,3,3,3,[["chain",3],["stun",3],["crit",3]],"Comanda os céus em relâmpagos incessantes por todo o campo.","RR NR RS RT"],
 ["abismoD",5,"S","Deus do Abismo","morto,chifres,foice,0",286,340,4,3,2,[["weaken",4],["crit",4],["exec",4],["splash",3]],"Entidade do vazio que marca, enfraquece e ceifa os fracos.","SS FS GS LS ST"],
 // Fase B: Deuses de Ar e Terra (stats = média dos Deuses do mesmo papel: Mago sem bênção 3/3/3; Vanguarda 4,5/3/1,5)
 ["ventosD",5,"W","Deusa dos Ventos","elfo,coroa,orbe,0",172,190,3,3,3,[["lift",5],["splash",4],["crit",3]],"Seus cabelos viram rajadas; o céu inteiro obedece.","GW LW RW SW WW"],
 ["terraD",5,"T","Deus da Montanha","anao,coroa,martelo,1",30,42,4.5,3,1.5,[["fract",5],["stun",4],["knock",3]],"Titã de granito que ergue montanhas no campo.","FT NT TT TW"]
];
const C={},RES={2:{},3:{},4:{},5:{}},ORDER=[];
for(const r of ROSTER){
  const[id,tier,s,n,lk,h,h2,d0,c0,a0,fx,desc,rec]=r;
  let d=d0,c=c0,a=a0;const sum=d+c+a;if(sum>9){const k=9/sum;d*=k;c*=k;a*=k}
  const p=lk.split(",");
  C[id]={id,tier,s,n,h,h2,fx,desc,rec:tier>1?rec:"",rar:tier===1?rec:(tier===5?"D":""),look:{r:p[0],c:p[1],a:p[2],b:p[3]==="1",t:tier},
    dmg:10*(0.5+0.25*d)*dpow(2.3,tier-1),rate:0.5+0.3*c,range:1.2+0.35*a,fxm:Object.fromEntries(fx)};
  ORDER.push(id);
  if(tier===5)for(const k of rec.split(" "))RES[5][k]=id;
}
const PAIR_OF={"artilheira":"forja","magoSolar":"solar","xamaMagma":"magma","besteiraT":"lanceiroT","carpideira":"espectro","arautoJ":"juiz","cacadoraF":"feras","pestilente":"podre","arqueiroT":"mongeT","facaS":"lamina","bruxaCrep":"ceifador","arqueiraV":"ventania","fundibularia":"rochedo","miragem":"areia","zarabatana":"sussurro","vidreira":"obsidiana","arpoadora":"permafrost","capelao":"templario","musgo":"raizes","ressoadora":"sismico","necrolatra":"cripta","arqueiraAlada":"alado","caldeireiro":"vapor","lenhador":"cinzas","punhoPlasma":"plasma","guardaNevasca":"nevasca","laminaCristal":"oraculo","ursoBoreal":"boreal","cruzada":"altacleriga","sentinelaB":"bosque","carrasco":"inquisidor","lanceiroR":"atirador","dervixe":"siroco","cavaleiroG":"gelido","guardaVento":"druidaV","cavaleiroT":"cacadorT","canhoneira":"tita","atiradorF":"furacao","espinheira":"colosso","arqueiraEcl":"eclipse","profetisaV":"arcanjoV","balestreira":"guardiaoM","vizir":"sultao","cavaleiroFenix":"fenix","guardiaoArc":"arquimago","cavaleiroE":"rainhaE","escudeiraB":"valquiria","entGuerreiro":"anciao","campeaoD":"hierofante","cavaleiroLich":"lich","espadachimF":"fantasma","guerreiroTufao":"tufao","dragoaArq":"dragao","xamaGlacial":"glacial","arautoAbismo":"abismo","artilheiroV":"vulcano","bruxaInferno":"inferno","cacadorMamute":"mamute","profetaRel":"arcanjoR","oraculoEcl":"eclipseL","shuriken":"ninjaR","arqueiraRoc":"roc","geomanteAnc":"behemoth","djinnaBrasa":"ifrit","atiradoraTrov":"passaroT","feitVentoNegro":"ventoNegro","balistaObs":"senhorObs","bruxaPermafrost":"gigantG","sacerdOuro":"colossoOuro","xamaIlha":"tartaruga","runistaTrov":"golemT","senhoraCripta":"cripta4","campeaoElem":"avatar","marteloTrov":"trovao","paiFloresta":"vida","campeaoAurora":"serafim","guardaFenix":"fenixI","cometa":"supernova","lanceiraCel":"valqC","guerreiroLev":"leviata","cavaleiraBanshee":"banshee","guardiaoRaiz":"arvoreS","hidraGuerra":"hidra","cavaleiroPraga":"praga","guardaFarao":"farao","cavaleiroWyrm":"wyrm","cavaleiroPegaso":"pegaso","guardaSilfide":"silfide"};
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
  let r=rnd()*tot;
  for(let i=0;i<5;i++){r-=w[i];if(r<0)return RAR_ORD[i]}
  return RAR_ORD[4];
}
