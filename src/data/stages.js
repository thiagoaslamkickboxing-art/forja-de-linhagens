const ST_INFO={
  normal:{n:"Normal",c:"#86d957",ico:""},
  elite:{n:"Elite",c:"#c07bff",ico:"✦"},
  treasure:{n:"Tesouro",c:"#ffd24a",ico:"◈"},
  challenge:{n:"Desafio",c:"#ff8a3c",ico:"⚡"},
  boss:{n:"Chefe",c:"#ff6b57",ico:"☠"}
};
const CHALLENGES=[
  {k:"noMeteor",n:"Sem Arquiteto",d:"A habilidade do Arquiteto está bloqueada nesta fase."},
  {k:"twoSch",n:"Só 2 escolas no deck",d:"Monte um deck com no máximo 2 escolas diferentes."},
  {k:"fast30",n:"Inimigos 30% mais rápidos",d:"Todos os inimigos avançam 30% mais rápido."},
  {k:"halfGold",n:"Essência inicial pela metade",d:"Você começa a batalha com metade da essência inicial."},
  {k:"block15",n:"Colunas 1 e 5 bloqueadas",d:"Não é possível invocar nem mover heróis para as colunas 1 e 5."},
  {k:"fastNoMet",n:"Sem Arquiteto e +30% velocidade",d:"Arquiteto bloqueado e inimigos 30% mais rápidos."}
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
