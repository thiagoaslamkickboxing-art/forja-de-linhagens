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
