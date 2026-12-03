# Plano: visual dos menus (molduras, ícones, PixiJS, giroscópio) + Passe da Forja

**Quem executa:** Antigravity, uma etapa por vez, cada etapa na sua branch e com seus commits.
**Quem faz as imagens:** Thiago, com os prompts da seção 8.
**Antes de começar:** salvar este plano em `docs/PLANO_VISUAL_PASSE.md`.

## Contexto

Hoje o menu funciona, mas é cru:
- **Ícones:** a barra de baixo tem 5 botões só com texto. Os ícones são quase todos emoji (escolas em `SCH_ICO`, desafios, ☰ ⚙ ☁).
- **Imagens de interface:** há só 5 em `public/img/ui/`.
- **Fundo animado:** é Canvas 2D (`src/ui/home.js`).
- **PixiJS:** carregado de `public/vendor/pixi.min.mjs`, `src/pixi/gpu-fx.js`, mas desenha só a batalha.
- **Carta 3D do Grimório:** já existe, com o dedo. É o `cardTilt()` em `src/ui/cards.js:81`, que escreve `--rx/--ry/--mx/--my` no `.cvWrap`; o CSS fica em `theme.css:1351`.
- **Giroscópio:** nada no jogo lê o sensor.
- **Passe:** não existe. A estratégia comercial (`docs/estrategia-comercial.md` §5.3) prevê o "Passe da Forja": 4 semanas, junto da temporada da Escalada, cerca de 30 níveis, trilha grátis e trilha paga.

**Objetivo:**
1. Dar identidade visual a cada parte do menu: molduras, ícones e efeitos.
2. Usar o PixiJS também nos menus.
3. Giroscópio ligado por padrão, com opção de desligar nas Configurações.
4. Criar o Passe da Forja.

**Decisões do Thiago:**
- A trilha paga é comprada com gemas.
- O Passe tem um 6º botão próprio na barra.
- O XP do Passe vem das partidas e das missões.

## Premissas frágeis (ler antes de aprovar)

1. **Passe comprado com gemas:** a estratégia previa devolver ~150% do preço em gemas, mas isso valia para dinheiro real. Com preço em gemas, devolver mais gemas do que custou vira investimento garantido e esvazia a gema.
   - **Proposta:** preço de **500 gemas**, devolvendo **300 gemas** (60%) mais baús, cartas e o cosmético.
   - Quando houver Play Billing, entra o preço em reais e a devolução pode subir.
   - Os números finais saem do econ-sim (etapa 5).
2. **Save:** o passe exige `P.pass` e `P.cos`, então `SAVE_VER` sobe de **7 para 8**, com migração e regra no `mergeP`. Esse é o ponto de maior risco: não pode haver resgate duplo entre aparelhos.
3. **Cosmético:** não existe sistema de cosméticos. Proponho o mínimo:
   - **verso de carta exclusivo da temporada**, usado nas revelações de baú e no Grimório;
   - **moldura do nível do jogador** (o selo do nível na home).
   - Sem loja de cosméticos agora.
4. **Barra com 6 botões:** fica mais apertada em telas de 360 px. O JOGAR continua grande e no meio-esquerda (ordem: Loja · Heróis · **JOGAR** · Passe · Desafios · Missões). O texto dos botões vira ícone com rótulo curto.
5. **iPhone:** o giroscópio exige permissão do iOS, pedida num toque do jogador. "Ligado por padrão" vale direto no Android; no iPhone aparece um botão "Ativar movimento" na primeira abertura do Grimório.
6. **Uma só instância do PixiJS:** o menu e a batalha nunca aparecem ao mesmo tempo. Dois contextos WebGL gastam memória e caem em celular fraco.
7. **Desempenho:** o PixiJS e o giroscópio ficam desligados com "Efeitos: Baixo" e com redução de movimento do sistema. Nesses casos vale o fallback atual (Canvas 2D e emoji).

---

## Etapa 1: infraestrutura de arte da interface

**Mapa de ícones:** novo arquivo `src/data/ui-art.js`, inserido no `src/game.order.json` antes de `src/ui/*`.
- Tabela `UIART = { nav_loja:{src:"img/ui/ico_loja.png", emo:"🛒"}, ... }` com todas as chaves da seção 8.
- Helper `uiIco(key, cls)`: devolve `<img>` com `onerror` que troca pelo emoji. É o mesmo padrão de fallback de `ART`/`MART`.
- Para CSS: classe `.ui-ico[data-k]`, pré-carregamento como o de `ART` (`src/render/art.js:4`) e uma lista de faltantes com `console.warn` uma única vez.

**Caminhos:** padronizar os do CSS para relativos (`img/ui/...`). Hoje o CSS usa `/img/...` e o JS usa `img/...`.

**Recorte em lote:** estender `tools/recortar.py` com o modo `--lote <pasta> <alturaPadrão>`, que lê `<id>.png`/`.jpg` e grava em `public/img/ui/`.
- **Molduras 9-slice:** com `--moldura`, também apaga o magenta interno. Isso já existe na função `chroma_cutout`.
- **Brilhos:** com `--aditivo`, imagem sobre fundo preto, sem recorte (como o `FXART`).

**GDD:** criar a §10.1 "Arte de interface": pastas, tamanhos, fundo magenta ou preto e a convenção de nomes `ico_*`, `frm_*`, `fx_ui_*`, `pas_*`.

## Etapa 2: giroscópio

**Configuração:**
- Novo campo `P.cfg.gyro`, com padrão `true`; o padrão é `false` se `prefers-reduced-motion` estiver ativo.
- Mudanças em código:
  - padrão em `getCfg()` (`src/services/audio-sfx.js:3`);
  - cópia validada em `src/core/state.js:89-95`, porque sem ela não sobrevive à mesclagem com a nuvem;
  - inclusão no `P` padrão (`state.js:3`).
- Não precisa de `SAVE_VER`.
- Botão segmentado "Movimento: Ligado/Desligado" no `#cfg` (`index.html:300-342`), seguindo o padrão `.cfgSeg` de `src/ui/settings.js:44-63`.

**Módulo novo `src/ui/gyro.js`:**
- **Permissão:** `gyroStart()` e `gyroStop()`. No iOS, `DeviceOrientationEvent.requestPermission()` só dentro de um toque.
- **Calibração:** a postura em que o jogador segura o celular vira o "neutro", por média móvel lenta (cerca de 2 s). Assim o efeito não fica torto com o celular inclinado.
- **Suavização:** filtro passa-baixa e limite de ±1. Atualiza no máximo 1 vez por quadro (rAF) e só quando muda mais que 0,01.
- **Saída:**
  - variáveis globais `--gx`/`--gy` em `:root`, de −1 a 1;
  - `gyroSub(fn)` para quem precisa em JS (PixiJS e Grimório).
- **Pausa:** com a aba oculta, durante a batalha, com `fx-low` ou com a opção desligada.

**Grimório:** em `cardTilt()`, quando não há dedo na carta, o giroscópio escreve as mesmas `--rx/--ry/--mx/--my`. O dedo tem prioridade e, ao soltar, volta para o giroscópio. Assim o holo do `.tcgShine` e o brilho da raridade S acompanham o celular.

**Menu, efeitos leves só com CSS lendo `--gx/--gy`:**
- paralaxe do fundo da aba;
- brilho das mini-cartas L/S/D (`.hc-sheen`);
- brilho do baú no altar;
- holo do cabeçalho premium do Passe.

## Etapa 3: PixiJS nos menus

**Refatorar `src/pixi/gpu-fx.js`:**
- **Núcleo compartilhado:** tirar de dentro do `init()` o que vai ser reaproveitado: texturas (`mk`, glow, soft, star), `emit`, `ring`, `flashAt`, bloom e o teste de FPS (`:78-126`, `:207-220`).
- **Arquivo novo:** isso vai para `src/pixi/pixi-core.js`, com uma única `PIXI.Application`.
- **Duas cenas:**
  - `battle` (o que existe hoje);
  - `menu`.
- O canvas troca de lugar: vai para cima de `#stage` na batalha e para trás da interface na home. O `pointer-events:none` continua.

**Arquivo novo `src/pixi/menu-fx.js`, com `window.MENUFX = {on, tab, burst, claim, holo}`:**
- **Fundo vivo da forja:** brasas, fagulhas e bruma de calor por aba, substituindo o Canvas 2D de `src/ui/home.js:16-112`. O Canvas 2D continua como fallback.
- **Paralaxe:** camadas que seguem `gyroSub`.
- **Transição de aba:** ao trocar em `setTab`, `src/ui/tabs.js:14`, um rastro de fagulhas.
- **Explosões de recompensa:** no resgate do Passe, no baú aberto e na subida de nível (`burst(x, y, cor)`). As cores vêm de `RAR`/`SCH`.
- **Efeito holo/glow:** usado no cabeçalho premium do Passe e na carta final da temporada.

**Regras de desempenho:**
- Desliga em `fx-low`, `webdriver` e redução de movimento.
- Corrigir o bug atual: mudar para "Efeitos: Baixo" só desliga o PixiJS depois de recarregar.
- Pausa fora da tela (`visibilitychange`).
- O modo leve automático abaixo de 45 fps também vale no menu.

**Arquivos:** `index.html:508` (carregamento) e `src/core/loop.js:16` (trocar `stepMenuBg` por `MENUFX` quando ativo).

## Etapa 4: molduras e ícones no menu inteiro

Trocar cada emoji ou texto pela chave do `UIART`. O emoji fica como fallback.

| Onde | Arquivo | O que muda |
|---|---|---|
| Barra de baixo (6) | `index.html:117`, `src/ui/tabs.js` | ícone + rótulo, moldura do botão normal e ativo, selo de notificação |
| Topo | `index.html:100-109` | ☰ ⚙ ☁ 🔊, códigos, moedas e gemas (os 2 atuais refeitos), XP |
| Escolas (8) | `SCH_ICO` em `src/ui/cards.js:13` | brasões F G L N R S T W |
| Raridades | `theme.css:39-67`, mini-cartas `heroes.js:398` | gema de raridade C R E L S D; moldura 9-slice da mini-carta por raridade |
| Desafios (7 modos) | `src/ui/challenges.js:86,123-239` | ícone por modo, Escalada com os brasões das ligas |
| Missões | `src/ui/missions.js:45-147` | ícone por tipo de missão, conquistas Bronze/Prata/Ouro, calendário |
| Painéis e modais | `.painel` e `.sheet>.panel` em `theme.css:106-180`, `base.css:434` | moldura 9-slice (`border-image`) do painel e do modal; placa de título |
| Botões | `.botao/.secundario/.perigo` em `theme.css:183-320` | 9-slice opcional: ouro (primário), pedra (secundário), rubi (perigo) |
| Barras de progresso | XP, missões, Passe | moldura + preenchimento de "metal derretido" |
| Configurações | `#cfg` | ícone por linha (música, sons, efeitos, movimento, vídeos) |

**Fora desta etapa:** o HUD de batalha (♥ ● 🛡 ⚡) fica para depois, porque mexe na leitura durante o combate.

## Etapa 5: Passe da Forja

### Dados: novo arquivo `src/data/pass.js`, inserido no `game.order.json`

**Constantes:**
- `PASS_TIERS=30` e `PASS_XP_TIER=250`.
- **XP por partida:** vitória 40, derrota 15, Escalada com vitória 50.
- **XP por missão:** diária 30, bônus diário completo 50, semanal 120.
- **Teto:** `PASS_DAY_CAP=600` de XP vindo de partidas por dia (anti-farm).
- **Depois do nível 30:** um Baú de Prata a cada 500 XP, até 10.
- **Preço:** 500 gemas.

**Ritmo estimado, a confirmar no econ-sim:**
- quem joga 6 partidas por dia termina em ~20 dias;
- quem joga 3 por dia chega perto do nível 25 em 28 dias.

**Recompensas (`PASS_FREE[30]` e `PASS_PREM[30]`), proposta inicial a validar:**
- **Grátis:**
  - moedas em todo nível (200 a 600);
  - Baú de Prata nos níveis 5, 15 e 25 e Baú de Ouro no 30;
  - 10 gemas nos níveis 10 e 20;
  - cartas da Escola da Semana nos níveis 8, 18 e 28.
- **Forja (paga):**
  - 300 gemas no total, em 12 entregas;
  - Baú de Ouro nos níveis 10 e 20 e Baú Lendário no 30;
  - "Épico à escolha" no nível 15;
  - verso de carta da temporada no nível 1, para quem compra ver logo;
  - moldura do nível do jogador no nível 30;
  - cartas nos demais níveis.

### Temporada

- Usa o mesmo relógio da Escalada: `escSeason()` e `escSeasonLeftMs()` em `src/meta/escalada.js:1-3`.
- **Função nova `passSeasonTick()`:** na virada, entrega automaticamente o que já foi alcançado e não resgatado, com aviso. É o mesmo padrão de `escSeasonTick` (`:17`), que nunca paga a mesma temporada duas vezes. Depois zera o XP, os resgates e a compra.

### Save (`SAVE_VER` 7 → 8)

- **Campos novos:**
  - `P.pass = {s, xp, day, dayXp, fc:[], pc:[], prem:0}`;
  - `P.cos = {back:"padrao", lvlFrame:"padrao", own:[]}`.
- **Migração em `src/core/state.js`:** save antigo recebe o padrão.
- **`mergeP`:**
  - mesma temporada: XP pelo maior valor, resgates (`fc`/`pc`) por união, e `prem` por OU;
  - temporadas diferentes: vale a mais nova.
- **Anti-duplicação:** a união dos resgates impede resgatar duas vezes o mesmo nível em dois aparelhos.

### Lógica: novo arquivo `src/meta/pass.js`

- `passAddXp(n, fonte)` aplica o teto diário e chama `persist()`.
- **Chamado em:**
  - fim de partida: `src/battle/finish.js`, perto de `escSeasonTick()` na linha 64;
  - resgate de missões: `src/ui/missions.js:64,65,75`.
- `passClaim(trilha, nivel)` reaproveita `grantChest` (`src/meta/altar.js:19`), `grantHeroCards` (`src/ui/shop.js:3`) e `P.coins`/`P.gems`.
- `passBuy()` desconta as gemas com confirmação.

### Interface: aba `data-t="P"`, painel `#tabP` em `index.html`, renderizada por `renderPass()` em `src/ui/pass.js`

- **Cabeçalho:**
  - arte da temporada;
  - "Temporada N · termina em X dias";
  - selo com o nível atual;
  - barra de XP "metal derretido";
  - botão "Ativar Forja · 500 💎", com holo do PixiJS e brilho do giroscópio.
- **Trilha vertical rolável:**
  - grátis à esquerda (bronze e pedra);
  - Forja à direita (ouro e rubi);
  - no meio, uma "corrente de forja" com nós numerados, preenchida de ouro derretido até o nível atual. A ponta do preenchimento brilha com o PixiJS.
- **Estados de cada recompensa:** bloqueado (cinza), disponível (pulsando + `MENUFX.claim`), resgatado (✓).
- **Vitrine fixa no topo:** a recompensa final (verso + moldura) girando com o giroscópio.
- **Botão "Resgatar tudo"**.
- **Selo na barra:** ponto de notificação com o número de recompensas disponíveis (mesmo padrão de `tmN`).

### Cores e símbolos

| Elemento | Escolha |
|---|---|
| Símbolo do Passe | bigorna com martelo e chama |
| Trilha grátis | bronze `#b07a3a` sobre pedra `#3a3330` |
| Trilha Forja | ouro `#ffb83d` → brasa `#ff6a1f`, acento rubi `#c0283a` |
| Selo premium | coroa de chamas |
| Nível bloqueado | `#5a5560` |

### Econ-sim e GDD

- **Econ-sim:** acrescentar o passe ao `tools/econ-sim.js` (XP por perfil casual, médio e intenso; gemas de entrada e saída; compra quando há 500 gemas).
- **O que reportar antes e depois:**
  - nível do passe ao fim de 28 dias;
  - tempo para ter todos os heróis;
  - sobra de gemas.
- **GDD:** nova seção "Passe da Forja" (§7 ou nova) e atualização de §11 (mapa), §13 (pendências) e da versão do save.

## Etapa 6: polimento

- **Revelação de recompensas:** carta e baú com o verso da temporada e partículas do PixiJS.
- **Subida de nível do jogador:** moldura do nível com explosão.
- **Revisão de acessibilidade:** contraste dos ícones sobre a pedra, tamanho mínimo de toque de 44 px e textos alternativos (`aria-label`) nos ícones.

---

## Verificação (em toda etapa)

1. `npm run build` e `node --check` nos arquivos editados.
2. `npm run typecheck`, atualizando a linha de base se houver falsos positivos.
3. `node tools/verify/smoke.js http://localhost:8765/index.html <pasta>` com `PW_CHANNEL=msedge`: 0 erros.
4. `npm run verify` com o preview no ar. As telas vão mudar de propósito; o resto (bot `DET=1`, save e globais) não pode mudar até a etapa 5.
5. **Fallback:**
   - abrir com `?pixi=0` e com "Efeitos: Baixo": o menu continua bonito, sem erro;
   - renomear uma imagem de `img/ui/`: aparece o emoji, com um aviso só.
6. **Giroscópio:** testar no celular real pela rede local (`npm run dev -- --host`).
   - **Android:** carta e fundo respondem.
   - **iPhone:** aparece o pedido de permissão.
   - **Opção desligada:** nada se mexe.
   - **No PC:** sem sensor, sem erro.
7. **Passe (etapa 5):**
   - **Save:** carregar um save v7, que deve migrar sem perder nada.
   - **Duas abas abertas com resgate nas duas:** não pode haver duplicação.
   - **Virada de temporada:** simular adiantando `ESC_SEASON_DAY0` em teste. Paga o pendente uma vez só.
   - **Econ-sim:** antes e depois, reportado.
   - **Bot:** a vitória por reino não muda, porque o passe não mexe no combate.

---

## 8. Prompts de arte (Thiago gera)

**Estilo-base para todo ícone e moldura:**
*"Fantasy mobile game UI asset, hand-painted, thick dark outline, warm forge palette (bronze, gold, ember orange), soft inner glow, high detail but readable at small size, centered, single object, pure flat magenta #FF00FF background, no shadow on background, no text"*

**Brilhos aditivos** (`fx_ui_*`): mesmo estilo, mas *"on pure black background, glowing light only"*.

**Tamanhos:** gerar em 1024 px. O recorte reduz para:
- ícones: 128 px;
- moldura 9-slice: 512 px;
- arte do Passe: 1080 px de largura.

### 8.1 Barra de baixo (`ico_*`)

| Chave | Prompt específico |
|---|---|
| ico_loja | small leather coin pouch spilling gold coins with a gem |
| ico_herois | crossed sword and shield with a bronze helmet on top |
| ico_jogar | flaming sword thrust into an anvil, bright embers (bigger, more glow) |
| ico_passe | iron anvil with a golden hammer resting on it and a flame rising behind |
| ico_desafios | bronze laurel crest with two crossed axes and a skull |
| ico_missoes | rolled parchment scroll with wax seal and a quill |
| frm_nav | ornate bronze tab button frame, empty dark stone center (9-slice) |
| frm_nav_on | same tab button frame glowing molten gold, ember sparks on the edges |
| ico_badge | small round ruby notification gem with gold rim |

### 8.2 Topo e moedas

| Chave | Prompt |
|---|---|
| ico_menu | three horizontal bronze bars engraved with runes |
| ico_cfg | bronze cogwheel with a small glowing rune in the center |
| ico_nuvem | small stylized cloud made of silver metal with a golden check rune |
| ico_som / ico_mudo | bronze war horn with sound waves / same horn with a red cross |
| ico_codigos | ornate bronze key with a glowing gem in the bow |
| ico_moeda | single thick gold coin with an anvil emblem, slight tilt |
| ico_gema | faceted ruby-violet gem with inner sparkle |
| ico_xp | glowing blue-gold star crystal |
| frm_nivel | round bronze level badge frame with laurels, empty center |
| frm_nivel_t1 | same level badge frame forged in molten gold with flame crown (season 1 reward) |

### 8.3 Escolas (`ico_sch_*`), em formato de brasão: *"heraldic shield crest, school emblem in the center"*

| Chave | Emblema |
|---|---|
| ico_sch_F | roaring flame |
| ico_sch_G | ice crystal snowflake |
| ico_sch_L | radiant sun with halo |
| ico_sch_N | oak leaf and sprout |
| ico_sch_R | forked lightning bolt |
| ico_sch_S | crescent moon with violet smoke |
| ico_sch_T | mountain rock with crystals (earth) |
| ico_sch_W | swirling wind spiral with feather (air) |

### 8.4 Raridades

| Chave | Prompt |
|---|---|
| ico_rar_C / R / E / L / S / D | faceted gem in silver-gray / sapphire blue / amethyst violet / amber gold / pale radiant white-gold with rainbow sparkle / divine gold with tiny wings |
| frm_card_C … frm_card_D | ornate trading card border frame for a mini card (9-slice), empty magenta center, metal matching the rarity color (iron, sapphire-steel, violet-silver, gold, white-gold radiant, divine gold with wings) |

### 8.5 Painéis, modais e botões (9-slice: *"ornate frame border only, uniform thickness, empty flat magenta center, symmetric corners"*)

| Chave | Prompt |
|---|---|
| frm_painel | dark carved stone panel border with bronze corner brackets |
| frm_modal | larger stone and bronze window frame with gold rivets and corner gems |
| frm_titulo | horizontal bronze title plaque/ribbon with curled ends, empty center |
| btn_ouro / btn_pedra / btn_rubi | rounded rectangular button, polished gold / gray carved stone / deep ruby with gold trim, empty center |
| frm_barra | long thin bronze progress bar frame, empty center |
| fx_ui_metal | horizontal bar fill of glowing molten gold metal, seamless (on black, additive) |
| fx_ui_brilho | soft radial gold sparkle burst (on black) |

### 8.6 Desafios e missões

| Chave | Prompt |
|---|---|
| ico_des_diario | sun over a small sword |
| ico_des_semanal | seven-pointed star seal |
| ico_des_quebra | chess knight piece made of bronze |
| ico_des_chefe | horned demon skull with glowing eyes |
| ico_des_aleatorio | two carved bone dice |
| ico_des_sobrev | hourglass with red sand and skull |
| ico_escalada | tall banner flag on a mountain peak with laurels |
| ico_liga_1…6 | league crest: wood, bronze, silver, gold, crystal, flaming obsidian (one prompt each) |
| ico_ach_bronze / prata / ouro | trophy cup in bronze / silver / gold |
| ico_calendario | open stone calendar tablet with a glowing day mark |
| ico_mis_vitoria / fusao / bau / heroi | laurel wreath / two cards merging in light / small chest / helmet |

### 8.7 Configurações

| Chave | Prompt |
|---|---|
| ico_musica | bronze lute |
| ico_sons | small war drum |
| ico_efeitos | magic sparkle wand |
| ico_movimento | smartphone tilting with motion arcs, fantasy bronze casing |
| ico_video | film reel made of bronze |

### 8.8 Passe da Forja

| Chave | Prompt |
|---|---|
| pas_banner_t1 | wide key art banner (16:9), epic forge interior, giant anvil with a glowing sword, molten gold rivers, chibi heroes of fire, ice and light cheering, warm cinematic light (no magenta: full background) |
| pas_selo | flaming crown premium seal, gold and ruby |
| pas_no | round chain-link node for a progress track, bronze, empty center |
| pas_no_on | same node filled with molten gold glowing |
| pas_corrente | vertical seamless chain/forge pipe segment, bronze (tileable) |
| pas_cadeado | small iron padlock with ember glow |
| pas_check | gold check mark rune |
| pas_premio_gratis | stone pedestal tile frame, bronze trim, empty center |
| pas_premio_forja | gold and ruby pedestal tile frame with flames, empty center |
| pas_verso_t1 | trading card BACK design, portrait 2:3, dark ruby with gold anvil emblem, flame filigree border, full card (exclusive season 1 card back) |
| fx_ui_holo | holographic rainbow foil texture, subtle diagonal streaks (on black, additive) |

**Total:** cerca de 85 imagens. Ordem sugerida de geração: 8.1 → 8.2 → 8.8 → 8.3/8.4 → 8.5 → 8.6/8.7. O jogo funciona com qualquer subconjunto, graças ao fallback em emoji.
