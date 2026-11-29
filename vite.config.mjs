// Build da Forja de Linhagens (Vite, JS puro, sem framework).
// npm run dev   → servidor local com recarga
// npm run build → gera dist/ (a única pasta publicada no Cloudflare)
import { defineConfig } from 'vite';
import forjaClassic from './build/forja-classic.mjs';
import genAssets from './build/gen-assets.mjs';

export default defineConfig({
  base: './',            // caminhos relativos, como no site atual
  publicDir: 'public',   // img/, music/, videos/, fonts/ ... copiados sem hash
  server: { port: 5173, strictPort: false },
  plugins: [
    // scripts clássicos concatenados na ordem de src/*.order.json (ver build/forja-classic.mjs)
    forjaClassic({ bundles: {
      audio: 'src/audio.order.json',       // <head>: AudioManager (window.AUDIO)
      tutorial: 'src/tutorial.order.json', // <head>: tutorial roteirizado (window.TUT)
      assets: 'src/assets.order.json',     // <head>: pacotes de recursos (window.ASSETS)
      firebase: 'src/firebase.order.json', // <head>, type="module": login e save na nuvem (window.CLOUD)
      game: 'src/game.order.json',         // fim do <body>: o jogo
    } }),
    // dist/asset-manifest.json (pacotes Essencial/Completo) e dist/service-worker.js gerados no fim do build
    genAssets({ swTemplate: 'build/service-worker.template.js' }),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: false,       // nada de renomear/reordenar nesta fase
    cssMinify: false,
    sourcemap: false,
    assetsInlineLimit: 0, // fontes e imagens nunca viram data: URL
    modulePreload: false,
  },
});
