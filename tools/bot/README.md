# Bot headless de batalha

Joga o jogo real num navegador sem tela (Playwright), com um jogador automático simples:
- invoca sempre que pode;
- funde o par de menor nível quando a grade enche ou passa de 12 heróis;
- arruma a frente na preparação;
- usa Grito, Rajada, Cura e Meteoro.

**Limite:** quase não passa do nível 2–3 de fusão e nunca forma Deuses, então subestima jogadores bons.

## Requisitos

Node e `npm install` na raiz do repositório (instala o Playwright). Para não baixar o Chromium do Playwright, use o Edge instalado: `PW_CHANNEL=msedge`. Python 3 para os scripts de calibração.

## Uso

1. Gere e sirva o build: `npm run build` e `npm run preview` (porta 8765). Para o modo dev: `npm run dev` e `GAME_URL=http://localhost:5173/`.
2. Rode os scripts:
   - `node tools/bot/bot.js <jobs.json>`: imprime o JSON de resultados.
   - `python3 tools/bot/val_real.py`: vitória do perfil de referência nas ligas 1, 9 e 15 da Escalada (porta 8766; ajuste `GAME_URL`).
   - `python3 tools/bot/grid.py`, `validate.py` e `climb.py`: calibração da Escalada (ver `escalada/fase-a-resultados.md`).
3. Variáveis:
   - `GAME_URL` (padrão `http://localhost:8765/index.html`).
   - `DET=1`: torna a partida reproduzível. `Math.random` passa a ser semeado por `seed0 + i`, e `Date.now`/`performance.now` ficam fixos. Use para comparar **antes/depois** com as mesmas sementes; sem `DET`, duas rodadas iguais dão resultados diferentes.
   - `RAW=1`: inclui cada partida (`runs`), com uma impressão digital do fim de jogo.
   - `PW_CHANNEL=msedge|chrome`.
4. Campo `endless: true` num job: joga a Fenda Sem Fim (Infinito).

Os perfis de jogador são premissas e ficam em `esc_common.py`.
