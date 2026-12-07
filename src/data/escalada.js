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
// Maestria (07/12/2026): ×0,67 (sem o +68% do nível do jogador do bot de referência). Antes: 1,0 … 5,2 (+0,3 por liga).
const ESC_MULT=[0.67,0.87,1.07,1.27,1.47,1.68,1.88,2.08,2.28,2.48,2.68,2.88,3.08,3.28,3.48]; // vida efetiva dos inimigos por liga (dano = mult^0,85)
const ESC_WIN=30,ESC_WALL_BONUS=10,ESC_LOSS=20; // Brasões: vitória +30 (+até 10 pela muralha), derrota −20
const ESC_FLOOR_MAX=3;       // nas ligas 1..3 não se cai abaixo da entrada da liga
const ESC_COINS=100;         // moedas por vitória (menos que a campanha: excesso de moedas, GDD §13)
const ESC_FIRST_GEMS=[0,5,5,10,10,10,15,15,15,20,20,20,30,30,30]; // gemas na 1ª vez em cada liga (uma vez por conta)
const ESC_SEASON_WEEKS=4,ESC_SOFT_RESET_LG=9; // temporada de 4 semanas (UTC, a partir de ESC_SEASON_DAY0); acima da liga 9 volta à entrada dela
const ESC_SEASON_DAY0=20786; // dia (desde 1970, UTC) de 29/11/2026, início da Temporada 1
const ESC_SEASON_GEMS=[10,20,40,60,100]; // prêmio de fim de temporada pela faixa da liga MÁXIMA alcançada
const escUnlocked=()=>realmDone(1); // libera ao vencer o chefe do Reino 2
