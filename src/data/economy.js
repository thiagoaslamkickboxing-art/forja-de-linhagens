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
// Evolução: cartas (UPC, × RAR.k) e moedas (UPG) para subir do nível i+1 para i+2. Níveis 7–10 ficaram ×1,5/×2/×2,5/×3
// (30/11/2026) para a moeda continuar valendo no fim do jogo (econ-sim: saldo do intenso no dia 60 caiu de 272 mil para ~2 mil).
const UPC=[3,8,16,28,44,66,94,128,170],UPG=[25,60,120,210,340,750,1440,2450,3900];
// Evolução sem limite (06/12/2026): até o nível 10 vale a tabela acima (+12% de força por nível).
// Do 10 em diante: cartas ×cardG e moedas ×goldG a cada nível, e cada nível dá +gain de força (heroLvf em meta/progress.js).
// LV_HARD é só trava de sanidade contra save corrompido.
const LV_SOFT=10,LV_HARD=999,LV_TAIL={gain:1.06,cardG:1.25,goldG:1.30};
function upCardsBase(lv){return lv<LV_SOFT?UPC[lv-1]:UPC[UPC.length-1]*Math.pow(LV_TAIL.cardG,lv-LV_SOFT+1)}
function upGold(lv){return lv<LV_SOFT?UPG[lv-1]:Math.round(UPG[UPG.length-1]*Math.pow(LV_TAIL.goldG,lv-LV_SOFT+1))}
// Forja Lendária (loja): 1 carta de um Lendário-base que o jogador JÁ TEM (escolhe qual), paga em moedas.
// O preço sobe ×mult a cada compra no mesmo dia (zera à meia-noite; contador em P.shop.bought.forge, sem campo novo no save).
// É o ralo de moedas do fim do jogo e o caminho previsível para o Lendário (o baú continua sendo a forma de DESCOBRIR).
const FORGE_L={price:5000,mult:1.5};
// Fase repetida que já tem 3 estrelas rende esta fração das moedas (o Infinito e os desafios não mudam)
const REPLAY_COIN_MULT=0.5;
const CHESTS={
 m:{n:"Baú de Madeira",slots:5,coins:[25,45],w:{C:75,R:22,E:3,L:0},price:100,cur:"c",col:["#8a5a33","#5b3a22","#c9a66b"]},
 p:{n:"Baú de Prata",slots:6,coins:[60,100],w:{C:54.5,R:34,E:11,L:0.5},min:"R",price:300,cur:"c",col:["#b9c2c9","#7d8790","#eef2f4"]},
 o:{n:"Baú de Ouro",slots:8,coins:[150,250],w:{C:42,R:38,E:19.5,L:0.5},min:"E",price:180,cur:"g",col:["#e4b548","#a87a1c","#fff2b0"]},
 l:{n:"Baú Lendário",slots:6,coins:[250,400],w:{C:0,R:0,E:70,L:30},min:"L",price:900,cur:"g",col:["#9b4dff","#521d94","#ffb83d"]},
 // Baú da Escola: chances do Ouro, mas todas as cartas da escola escolhida. Vendido na loja (1 por dia) e prêmio da Missão da Escola.
 // Abre na hora (não entra no altar nem em CHEST_ORD) e não conta para a garantia de Lendário do Ouro.
 e:{n:"Baú da Escola",slots:8,coins:[150,250],w:{C:42,R:38,E:19.5,L:0.5},min:"E",price:500,cur:"g",col:["#3fb8a8","#1d6f66","#c8fff4"]}
};
const CHEST_ORD=["m","p","o","l"];
// Altar de baús (GDD 7.1). Baús não são vendidos. Madeira não usa o altar: abre na hora. Tempos em minutos.
const ALTAR_SLOTS=4,CHEST_TIME={p:30,o:180,l:480},WIN_SPEEDUP_MIN=10,GEM_PER_MIN=0.2,LEG_EVERY=200;
// Bolsa de baús da campanha: 1 por vitória, ordem embaralhada; ao esvaziar, reembaralha
const CHEST_BAG={m:30,p:9,o:1};
// Baú Lendário mais cedo (02/12/2026 → 03/12/2026): a partir do Reino LEG_EARLY_REALM, cada vitória de campanha tem
// LEG_WIN_CHANCE de dar Baú Lendário (a garantia de 1 a cada LEG_EVERY vitórias continua). Na loja, aparece em
// LEG_SHOP.dayChance dos dias por LEG_SHOP.price gemas (1 por dia).
const LEG_EARLY_REALM=4,LEG_WIN_CHANCE=0.005,LEG_SHOP={price:1000,dayChance:0.25};
// Escola da Semana (src/meta/week-school.js): heróis da escola sorteada causam +dmg de dano e regeneram regen da vida/s
// (a regeneração conta no teto de cura HEAL_CAP_PER_SEC). Missão da Escola: winsGoal vitórias com minDeck+ heróis dela no deck.
const WEEK_SCH={dmg:0.15,regen:0.01,winsGoal:5,minDeck:3};
const CHEST_NEW_W=2; // peso, no sorteio de cartas dos baús, de herói que o jogador ainda não tem
const chestConvert=t=>CHESTS[t]?Math.round((CHESTS[t].coins[0]+CHESTS[t].coins[1])/2):0;
// Garantia editável do Baú de Ouro: 1º Lendário garantido em PITY_FIRST baús; demais em PITY_MAX baús
const PITY_FIRST=8,PITY_MAX=20;
function pityCap(){return BASES.some(id=>C[id].rar==="L"&&P.heroes[id])?PITY_MAX:PITY_FIRST}
// Oferta do dia editável: 1 carta específica de escola liberada (raridade ponderada; troca à meia-noite)
const DAILY_OFFER_CFG={
  R:{w:62,price:40},
  E:{w:30,price:150},
  L:{w:8,price:500}  // era 350: 7× mais barato que o Lendário pelo Baú de Ouro (~2.500 g por carta)
};
