# Bot headless de batalha

Joga o `index.html` real num Chromium sem tela (Playwright), com um jogador automático simples:
- invoca sempre que pode;
- funde o par de menor nível quando a grade enche ou passa de 12 heróis;
- arruma a frente na preparação;
- usa Grito, Rajada, Cura e Meteoro.

**Limite:** quase não passa do nível 2–3 de fusão e nunca forma Deuses, então subestima jogadores bons.

## Requisitos

node, python3 e `npm i -g playwright` (ou `npx playwright install chromium`).

## Uso

1. Sirva a pasta do jogo: `python3 -m http.server 8765` na raiz do repositório.
2. Rode os scripts:
   - `python3 tools/bot/val_real.py`: vitória do perfil de referência nas ligas 1, 9 e 15 da Escalada (porta 8766; ajuste `GAME_URL`).
   - `python3 tools/bot/grid.py`, `validate.py` e `climb.py`: calibração da Escalada (ver `escalada/fase-a-resultados.md`).
3. Variável `GAME_URL` (padrão `http://localhost:8765/index.html`).

Os perfis de jogador são premissas e ficam em `esc_common.py`.
