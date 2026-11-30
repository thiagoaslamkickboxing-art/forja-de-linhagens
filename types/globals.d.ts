// Globais que vêm de fora do bundle "game" (scripts do <head>, módulo do Firebase, build).
// O jogo é um <script> clássico concatenado (src/game.order.json): para o TypeScript, todos os arquivos
// listados no tsconfig compartilham o mesmo escopo global, exatamente como no navegador.
interface Window {
  AUDIO: any; TUT: any; CLOUD: any; ASSETS: any; ENEMY_ANIM_META: any;
  __FORJA_DEV__?: boolean; __detSeed?: (s: number) => void;
  webkitAudioContext?: typeof AudioContext;
  [k: string]: any;
}
declare var AUDIO: any, TUT: any, CLOUD: any, ASSETS: any, ENEMY_ANIM_META: any;