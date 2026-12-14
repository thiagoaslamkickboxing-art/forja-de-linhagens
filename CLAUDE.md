# Instruções para o Claude Code — Forja de Linhagens

Leia `GDD.md` antes de qualquer tarefa: ele descreve os sistemas, os números e o fluxo de trabalho. Se o código divergir do GDD, o código vale; aponte a divergência e proponha a atualização do GDD.

## Sobre o projeto
- Jogo PWA em HTML/CSS/JS **sem framework**, organizado em `src/` e empacotado pelo **Vite**. O `index.html` só tem o HTML.
- O código do jogo **não usa ES modules**. São 88 arquivos `.js` comuns que compartilham ~450 globais (`P`, `G`, tabelas, funções). O plugin `build/forja-classic.mjs` concatena esses arquivos **na ordem de `src/game.order.json`** num único `<script>` clássico, com a mesma semântica do antigo `<script>` embutido. Uma tabela ou função usada no carregamento precisa vir num arquivo **anterior** da lista. Não converter para `import/export` sem um plano aprovado: o bot (`tools/bot/bot.js`) troca funções globais via `eval`.
- Mapa dos sistemas: GDD §11. Resumo:
  - `src/core/`: estado, save, laço e boot.
  - `src/data/`: tabelas editáveis.
  - `src/battle/`, `src/render/`, `src/ui/` e `src/meta/` (altar, Escalada, desafios, progresso).
  - `src/services/`: áudio, tutorial, pacotes e Firebase.
  - `src/styles/`: CSS.
- Recursos estáticos (`img/`, `music/`, `videos/`, `fonts/`, `manifest.webmanifest`, `_headers`) ficam em `public/` e vão para o site sem hash.
- Publicação: Cloudflare Workers a partir da branch `main`. O Workers Builds roda `npm run build` e `npx wrangler deploy`, e só a pasta `dist/` é publicada (`wrangler.jsonc`). `GDD.md`, `CLAUDE.md`, `tools/`, `src/` e `build/` **não** vão para o site.
- O dono (Thiago) fala português do Brasil, quer respostas diretas e críticas, sem elogios, e quer que erros e premissas frágeis sejam apontados antes da execução.

## Comandos
- `npm install`: uma vez, depois de clonar.
- `npm run dev`: abre `http://localhost:5173` e recarrega ao salvar. No dev, o service worker se desinstala sozinho.
- `npm run build`: gera `dist/` + `asset-manifest.json` + `service-worker.js`.
- `npm run preview`: serve `dist/` em `http://localhost:8765`, a URL padrão do bot.
- `npm run check`: só para refatoração pura. Prova que o código em `src/` (concatenado) é idêntico byte a byte ao do último commit (`node tools/verify/check-split.js <ref>` compara com outra versão; `3227267` é a de antes da modularização).
- `npm run verify`: com o preview no ar, compara com a linha de base em `tools/baseline/out/`. Cobre bot `DET=1`, econ-sim, smoke, 231 globais, save e telas.
- Bot: `DET=1 RAW=1 PW_CHANNEL=msedge GAME_URL=http://127.0.0.1:8765/index.html node tools/bot/bot.js jobs.json`.
  - `DET=1` deixa a partida reproduzível: semeia o `Math.random` e fixa o relógio.
  - `PW_CHANNEL=msedge` usa o Edge instalado em vez de baixar o Chromium.

## Como trabalhar
1. **Planejar antes de mudanças grandes:** sistemas novos, save, login, economia e balanceamento exigem um plano curto (o que muda, onde, riscos, como testar) e a aprovação dele antes de editar. Correções pequenas e localizadas podem ir direto.
2. **Ler antes de editar:** use busca (grep) em `src/` para localizar funções e tabelas. Edite em `src/`, nunca em `dist/`. Faça edições pontuais.
3. **Uma ferramenta por vez:** pergunte se o Antigravity está com alguma tarefa aberta antes de editar; edições simultâneas se sobrescrevem.
4. **Arquivo novo de código:** inclua-o em `src/game.order.json` na posição certa (depois de tudo de que ele precisa no carregamento).
5. **Validar:** `npm run build` (falha se faltar algo) e `node --check` no arquivo editado. Depois, um teste headless: `node tools/verify/smoke.js <url> <pasta>` abre o jogo, joga uma fase, abre baú, Grimório, Configurações, Escalada e tutorial, e confere o console.
   - Mexeu no tutorial, em guias ou em ids/telas do menu: rode também `node tools/verify/tutorial.js <url> <pasta>` e `node tools/verify/guides.js <url> <pasta>` (5 tamanhos de tela).
6. **Balanceamento:** qualquer mudança em números de combate, inimigos, raridade ou economia passa pela simulação headless (bot, com `DET=1` para comparar antes/depois com as mesmas sementes) e reporta antes/depois. Metas no GDD (vitória por reino, Infinito ~14 ondas, níveis 4 dentro de ±15% da média). O `tools/econ-sim.js` lê `CHESTS` e `PITY_*` direto de `src/data/economy.js`; as recompensas de fase/calendário/missões ainda são cópia: se mudarem, atualize-o também.
7. **Saves:** nunca mudar a estrutura de `P` sem migração e incremento de `SAVE_VER` (`src/data/realms.js`). A chave do localStorage é `forja-progresso-v2` (`src/core/state.js`). Não pode haver perda de progresso.
8. **Robustez:** nenhum erro dentro de `tick`/`draw`/UI pode parar o laço do jogo; use fallback e `console.warn` uma única vez.
8b. **Partida repetível (PvP):** a lógica da batalha (`src/battle/` e o que ela chama) precisa dar o mesmo resultado em qualquer aparelho. Detalhes no GDD §14.
   - Sorteio da lógica: `rnd()`, nunca `Math.random` (este fica para efeitos só visuais: `puff`, `mote`, partículas).
   - Matemática: `dpow`/`dhyp`/`dexp`/`dlog`, nunca `Math.pow/hypot/exp/log/sin/cos` na lógica.
   - Nada da lógica pode depender de arte, animação, som, qualidade gráfica (`FXQ`), tamanho de tela, data ou relógio.
   - Toda ação do jogador que muda a batalha passa por `act({t:...})` (`src/battle/replay.js`).
   - Validar (com o preview no ar): `PW_CHANNEL=msedge GAME_URL=http://127.0.0.1:8765/index.html node tools/sim/test-replay.js` — 6 cenários gravados no navegador e repetidos no Node; todos precisam dar OK.
9. **Recursos:** novos arquivos de arte, som ou vídeo exigem fallback se faltarem.
   - Coloque-os em `public/`.
   - O `asset-manifest.json` e o `CACHE_VERSION` do service worker são gerados no build; não há passo manual.
   - Regras de pacote (Essencial/Completo) em `build/gen-assets.mjs`; molde do SW em `build/service-worker.template.js`.
10. **Segredos:** o código de desenvolvedor fica só como hash SHA-256. Não guardar e-mail no save. A config do Firebase é pública; a proteção são as regras do Firestore.
11. **Git:** commits pequenos e descritivos em português; não fazer push sem o dono pedir. O git do Windows pode não estar no PATH; use o do GitHub Desktop (`%LOCALAPPDATA%\GitHubDesktop\app-*\resources\app\git\cmd\git.exe`).

## Convenções
- Ids de heróis e arquivos: ver GDD seções 3 e 10 (`img/<id>.png`, `img/<id>_<C|R|E|L>.png`, `videos/v_<id>.mp4`, `music/*.m4a`; no repositório, dentro de `public/`). Spirits de herói têm também `.webp` ao lado do PNG: trocou um PNG fora do Estúdio, rode `npm run webp`.
- Estúdio de spirits: `npm run studio` (porta 4173; no celular, `http://<IP do PC>:4173` na mesma rede Wi-Fi).
- Tabelas editáveis importantes e onde ficam:
  - `src/data/heroes.js`: `FUSION_SAME`, `FUSION_SUM`, `FUSION_PITY_MAX`, `RAR`.
  - `src/data/economy.js`: `CHESTS`, `PITY_FIRST/PITY_MAX`, `PREP_TIME`, `PREP_GOLD_PER_SEC`.
  - `src/data/realms.js`: `REALM_UNLOCK`.
  - `src/data/guides.js`: `GUIDES` (guias do menu) e `BATTLE_TIPS` (dicas de batalha). Guia novo = uma linha nessa tabela; sistema que libera depois precisa de `old`, usado na migração do save.
  - `src/data/combat.js`: `REALM_MULT`, `BAL`, `HEAL_CAP_PER_SEC`, `ET` (inimigos), `AFF` (afixos), `PH_HP`.
  - `src/data/abilities.js`: `ABIL`, `LINEAGES`, `TRIG`, `TROLE`, `REACT_CFG`; Fase B: `STATUS_CFG` (Levitar/Fratura), `REACT_CFG2` (4 reações novas), `BARRIER_CFG` (Barreira de pedra).
  - `src/battle/abilities-b.js`: habilidades de Ar (W) e Terra (T), ligadas por campos em `ABIL` (`dodge`, `hpMul`, `everyN`/`nKind`, `barrierAll`, `gust`, `auraShield`...).
  - `src/render/fx.js`: `FXART`.
  - `src/render/art.js`: `MART`.
- Papéis: `V`, `A`, `M`, `SUPP` (suporte antigo), `SUP`, `ARM`, `INV`, `CAT`. A raridade `S` é Supremo; não confundir com papel.
- Escolas: `F G L N R S T W` (Terra = `T`, Ar = `W`; nunca `A`, que é Atirador). Chave de receita = letras do par em ordem alfabética.
- Benchmarks de balanceamento (com o preview no ar e `DET=1`): `node tools/baseline/make-jobs-herois.js` (heróis-base e Lendários) e `node tools/baseline/make-jobs-t4.js <saida.json>` (níveis 2/3/4 com `TIER`); o bot aceita `pre` (antes de montar a fase) e `post` (depois).

## Ao terminar uma tarefa
Responder com: o que mudou (arquivos e funções), como testar, resultado dos testes/simulação e qualquer atualização necessária no `GDD.md` (já aplicada ou sugerida).
