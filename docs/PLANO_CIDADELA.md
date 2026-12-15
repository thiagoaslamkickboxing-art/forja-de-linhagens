# Plano: a Cidadela da Partilha como tela principal

> Escrito em 14/12/2026 a partir do código do branch `capacitor` (commit 45584e4). **Só plano; nada foi implementado.** Mexe no save (`P`), na economia e na tela inicial, então precisa de aprovação antes (CLAUDE.md, item 1). Os prompts de arte estão em `docs/ARTE_CIDADELA.md`.

## 0. Objetivo e decisões já tomadas pelo Thiago

**Objetivo:** dar ao jogador um progresso que ele **vê** e um motivo para voltar (obras com tempo). Ao mesmo tempo, a tela principal fica mais bonita e com menos botões: a Cidadela vira a tela inicial e os sistemas viram prédios.

Decisões de 14/12/2026:
| Tema | Decisão |
|---|---|
| Poder na batalha | **Nenhum.** Os prédios não mexem em dano nem em vida. A Maestria continua sendo a única fonte de poder fora do nível do herói. |
| Como um prédio sobe | **Requisito + moedas + tempo.** O progresso no sistema do prédio libera o estágio; o jogador paga moedas e espera a obra. |
| Obras | **1 por vez.** Cada vitória corta minutos (como o altar faz com `WIN_SPEEDUP_MIN`); gemas terminam na hora. |
| Lugar | A Cidadela **é a tela principal.** |
| Cena | **Panorama arrastável** para os lados, com camadas em velocidades diferentes. |
| Profundidade | **2,5D em camadas:** artes pintadas (Gemini), paralaxe ao arrastar e ao inclinar o celular, névoa e luz. Sem 3D real. |
| Ilhas dos reinos | **No horizonte**, atrás da Cidadela. Tocar numa ilha abre o reino. |
| Barra de baixo | **Só JOGAR + Passe + Missões.** Loja, Heróis e Desafios viram prédios. |
| Santuários das escolas | **8 santuários** que crescem **sozinhos** com a Afinidade, sem moedas nem tempo. |
| Muralha | Os estágios trocam **só a aparência** da muralha na batalha. |
| Perfil e ranking | **Salão da Glória.** Perfil e Configurações continuam nos ícones do topo. |

## 1. Os prédios

Cada prédio abre uma tela que **já existe**: a Cidadela é uma nova forma de navegar, não uma reescrita das telas.

| # | Prédio (id) | Abre | Estágios | Lore |
|---|---|---|---|---|
| 1 | **A Forja** (`forja`), no centro | `#tabH`, aba Heróis (deck, coleção, evoluir) | 4, com obra | "a primeira bigorna da Cidadela" (lore de `infernoD`) |
| 2 | **Biblioteca do Grimório** (`biblio`) | Grimório (`#hGrim` → `openGrimoire`) | 4, com obra | as estantes enchem com as versões descobertas |
| 3 | **Salão dos Nove Tronos** (`tronos`) | `#tabH`, aba Arquitetos (`#archPane`) | 4, com obra | 8 tronos acendem conforme os Arquitetos liberados; o 9º fica rachado e vazio (o Devorador) |
| 4 | **Mercado da Partilha** (`mercado`) | `#tabL` (loja) | 4, com obra | barracas com toldos das escolas |
| 5 | **Coliseu das Forjas** (`coliseu`) | Desafios, cartão `esc` (Escalada) | 4, com obra | estandartes das 15 ligas; prepara o "Torneio das Forjas" |
| 6 | **Torre das Provas** (`torre`) | Desafios, cartão `weekly` (Semanal) | 4, com obra | três andares (espada, escudo, coroa); a arte já veio com as janelas acesas, então a torre só cresce com a obra |
| 7 | **Campo de Treino** (`treino`) | Desafios: Quebra-cabeça, Deck Emprestado, Sem Margem e Contra o Tempo (carrossel só com esses 4) | 4, com obra | bonecos de treino, alvos |
| 8 | **Jaula dos Chefes** (`jaula`) | Desafios, cartão `boss` (Caça ao Chefe) | 4, com obra | correntes, um chefe preso |
| 9 | **Quadro do Arauto** (`arauto`) | Desafios, cartão Diário | 4, com obra | mural com o desafio do dia |
| 10 | **Salão da Glória** (`gloria`) | perfil + ranking (`openProfile`, ranking de `src/meta/ranking.js`) | 4, com obra | estátua do seu herói mais evoluído |
| 11 | **Muralha** (`muralha`), em primeiro plano | painel da Muralha (estágio, obra); no futuro, o Cerco da semana | 4, com obra | a 2ª muralha (lore de `invernoD`) |
| — | **Pátio do Altar** (não é prédio) | baús do altar (`renderAltar`) | — | os baús aparecem no pátio diante da Forja e brilham quando prontos |
| S1–S8 | **Santuários** (`san_F` … `san_W`) | coleção filtrada pela escola + Afinidade + lore do Deus | 4, automáticos | o Deus da escola aparece no santuário quando descoberto |
| — | **Ilhas** (horizonte) | mapa do reino (`openRealmMap` de hoje) | — | reino não vencido: névoa roxa do Devorador; reino com 30★: ilha limpa e iluminada |

**Prédio de sistema ainda bloqueado** aparece como **ruína com andaimes** e um cadeado, com o texto da regra que já existe (ex.: o Coliseu mostra "Vença o chefe do Reino 2"; os prédios de Desafio, "Conclua o Reino 1 (Fase 10)"). Ver a Cidadela se reconstruir **é** o progresso que se vê.

**Selos (avisos) nos prédios**, para o jogador não precisar abrir tudo: obra pronta, baú pronto no pátio, loja renovada (`shopTimer`), Grimório com novidade (`hGrimNew`), Escola da Semana (santuário brilha), desafio diário não feito. Usam as mesmas condições que já acendem os contadores de hoje (`tfN`, `tpN`, `tmN`, `hGrimNew`).

## 2. O que uma obra concluída dá (sem poder)

Sem poder na batalha, a obra precisa valer por três coisas:
1. **A arte muda.** É o principal.
2. **Um baú ao terminar** (decisão do Thiago, 14/12/2026), para que o gasto em moedas volte em parte. Usa `grantChest(k)` (o mesmo do prêmio por nível do jogador) e a revelação de baú que já existe. O tipo do baú em cada estágio (Madeira/Prata/Ouro) sai da calibração (Etapa 9). Baú de Ouro conta para a garantia de Lendário (`pity`), e a calibração precisa considerar isso.
3. **Nenhuma conveniência** (decisão do Thiago, 14/12/2026). Nenhum prédio muda vagas do altar, ofertas da loja, tentativas ou qualquer regra. Toda obra é **só visual + recompensa única**. Isso mantém a economia de hoje intacta, menos o gasto das obras e a recompensa que elas pagam.

**Requisitos** ligam cada prédio ao próprio sistema. O executor implementa o **tipo** de requisito; os **valores** saem da calibração (§5, Etapa 9) e não podem ser chutados:
| Prédio | Tipo de requisito do estágio |
|---|---|
| Forja | nº de heróis em nível ≥ X |
| Biblioteca | versões descobertas (`foundVerCount()`) |
| Tronos | Arquitetos liberados (`P.arch.own`) |
| Mercado | nível do jogador (`plvl()`) |
| Coliseu | melhor liga da Escalada |
| Torre | semanais completos (contador novo, §3) |
| Treino | Quebra-cabeças concluídos + medalhas dos outros 3 modos |
| Jaula | chefes vencidos na Caça ao Chefe |
| Arauto | desafios diários concluídos (contador novo, §3) |
| Glória | nível do herói mais evoluído |
| Muralha | estrelas totais da campanha (`totalStarsOf(P)`) |
| Santuários | faixas de `AFFIN` (25/50/75/100%) da escola; sem moedas nem tempo |

## 3. Dados e save

- **Tabela nova** `src/data/citadel.js` (entra em `src/game.order.json` depois de `economy.js` e `mastery.js`):
  - `CID_B[id] = {n, opens, req:{kind, vals:[e2,e3,e4]}, cost:[c2,c3,c4], minutes:[m2,m3,m4], chest:[k2,k3,k4], x, depth}`. Os valores ficam `null` até a calibração; com `null`, o estágio aparece "Em breve" e não pode ser construído.
  - `CID_SPEEDUP_MIN` (minutos que cada vitória tira da obra) e `CID_GEM_PER_MIN` (custo para terminar na hora). Começam iguais aos do altar (`WIN_SPEEDUP_MIN`, `GEM_PER_MIN`) até a calibração dizer outra coisa.
- **Save:** `P.cid = { b:{forja:1, biblio:1, …}, obra:null | {id, to, end}, n:{diario:0, semanal:0} }`.
  - Santuários **não** ficam no save: o estágio é calculado da Afinidade a cada abertura (nada a migrar, nada a dessincronizar).
  - `obra.end` em `Date.now()`, como o altar. Ao abrir o jogo, uma obra com `end` vencido conclui e mostra a recompensa.
  - Os contadores `n.diario` e `n.semanal` contam a partir da migração (sem retroativo).
- **`SAVE_VER` 12 → 13** (`src/data/realms.js`) com migração em `src/core/state.js`: todo prédio começa no estágio 1, `obra:null`. **Se o plano do abandono (`docs/PLANO_ABANDONO.md`) entrar antes, ele fica com o 13 e a Cidadela com o 14.** O plano do abandono ainda fala em "11 → 12", que está desatualizado: o 12 já foi usado pelos guias.
- **Vitória acelera a obra:** `src/battle/finish.js` já chama `altarSpeedup(WIN_SPEEDUP_MIN)` nas linhas 70 e 160; ao lado, `cidSpeedup(CID_SPEEDUP_MIN)`. É regra de progresso, fora da simulação: não usa `rnd()` e não afeta a partida repetível.

## 4. A cena (2,5D)

- **Arquivo novo** `src/ui/citadel.js` (render da cena, arrastar, toques) e `src/meta/citadel.js` (requisitos, obra, aceleração, recompensas). CSS em `src/styles/` (arquivo novo `citadel.css` ou bloco no tema).
- **DOM + CSS, não Pixi nem canvas:** cada camada é uma `<div>` com `<img>` WebP posicionadas em `%` da largura do panorama; a paralaxe é `transform: translate3d()` por camada. Isso roda na GPU sem redesenhar a cada quadro e funciona igual no site e no APK. Os efeitos que já existem (`menuBgFx`: brasas da forja, vaga-lumes) continuam por cima, com `forgePos()` apontando para a Forja.
- **Camadas** (do fundo para a frente; a velocidade relativa ao arrasto vai entre parênteses):
  1. Céu (0,15)
  2. Ilhas no horizonte (0,3), reaproveitando `public/img/ui/ilha_<tema>.png`, com névoa roxa por cima se o reino não tem 30★
  3. Montanhas/névoa (0,5)
  4. Prédios de trás: Coliseu, Torre, Biblioteca, Tronos (0,75)
  5. Prédios da frente: Forja (centro), Mercado, Treino, Jaula, Arauto, Glória, santuários (1,0)
  6. Muralha e pátio com os baús (1,15)
  7. Primeiro plano: bandeiras, galhos, brasas (1,35)
- **Tamanho do panorama:** cerca de 3 telas de largura. Ao abrir, a câmera centraliza na Forja. Arrastar com inércia; a borda freia (sem rolar infinito).
- **Giroscópio:** o `src/ui/gyro.js` já existe; inclinar o celular move as camadas alguns pixels (o mesmo princípio da paralaxe). Desligado com `prefers-reduced-motion` e na qualidade baixa (`P.cfg.fxq`).
- **Toque:** cada prédio tem uma área de toque **retangular invisível maior que a arte** (mínimo 48 px), não o recorte PNG. Ao tocar: o prédio pulsa, a câmera centraliza, abre o painel do prédio.
- **Nomes dos prédios:** texto com brilho, **sem caixa nem pílula**, como o Thiago pediu para os ícones (memória de 03/12/2026).
- **Painel do prédio:** um painel por cima da cena com três partes: o nome; a função ("Abrir a Loja", que leva à tela que já existe); e, se houver estágio seguinte, "Melhorar" com requisito, custo, tempo e recompensa. Durante a obra, o painel mostra a contagem e o botão "Terminar agora (N gemas)". O botão Voltar do Android passa pelo `src/ui/back-guard.js`.
- **Fallback (CLAUDE.md, item 9):** sem a arte do prédio, desenhar um bloco em CSS com o nome e o ícone que já existe no `UIART` (ex.: `nav_loja`). A cena inteira funciona só com fallbacks; é assim que as Etapas 2–6 são testadas antes da arte chegar.
- **Peso do APK:** hoje com 133 MB. São 94 artes novas (ver `docs/ARTE_CIDADELA.md`), todas em WebP (`npm run webp`) e entrando no pacote Completo, não no Essencial (`build/gen-assets.mjs`). Os estágios que o jogador ainda não alcançou carregam só quando ficam visíveis. Medir o APK antes e depois.

## 5. Etapas de execução (Antigravity)

Cada etapa é um commit, com `npm run build` e `node --check` nos arquivos tocados.

1. **Dados e save.** `src/data/citadel.js` (com valores `null`), `P.cid`, migração, `SAVE_VER`, `src/meta/citadel.js` (requisito atendido?, iniciar obra, concluir obra, acelerar, terminar com gemas) e `cidSpeedup` no `finish.js`. **Teste:** carregar um save v12 da `main` e conferir que nada se perde; obra de teste com `minutes` provisório só no console de dev.
2. **Cena com fallbacks.** `#citadel` dentro de `#home`, as camadas, arrastar, inércia, giroscópio e as áreas de toque. Ainda **não** remove nada da barra (tudo continua acessível pelas abas antigas). **Teste:** 5 tamanhos de tela, 60 fps no celular do Thiago, toque em cada prédio.
3. **Navegação nova.** A Cidadela vira a tela de `#home` no lugar de `#tabF`; a barra fica com JOGAR, Passe e Missões (`index.html:120`). Os prédios abrem `#tabL`, `#tabH` (aba Heróis ou Arquitetos), o Grimório, o perfil e os Desafios **já no cartão certo**. O carrossel de Desafios (`src/ui/challenges.js`) ganha um filtro por prédio: o Campo de Treino mostra só os 4 modos dele. Cada tela aberta por um prédio ganha "◀ Cidadela". **JOGAR** continua chamando `playNext()`. O `MENUBG` (fundos por aba) passa a valer só dentro das telas.
4. **Ilhas no horizonte.** As 7 ilhas na camada 2; tocar abre `openRealmMap` no reino certo; ilha bloqueada com cadeado (`isleLock` de hoje); névoa roxa enquanto o reino não tem 30★ (`rStars`). O carrossel `#isleStage` sai da tela inicial.
5. **Obras na interface.** O painel do prédio (§4), os selos (§1), a recompensa ao concluir (reaproveitar `hToast` e a animação de baú/moedas que já existe) e o pátio com os baús do altar. A faixa fina do altar no HUD continua.
6. **Santuários.** Os 8, com o estágio calculado da Afinidade (`AFFIN` em `src/data/mastery.js`). O Deus aparece quando descoberto; o da Escola da Semana (`src/meta/week-school.js`) brilha. Tocar abre a coleção com `fSch` já filtrado + a Afinidade + a lore do Deus (`LORE` em `src/data/lore.js`).
7. **Muralha na batalha.** `src/render/hud-art.js:12` carrega hoje `wall_0..3.webp` (4 estados de dano). Passa a escolher o material pela tabela `WALL_STAGE` (1 pedra, 2 reforçada, 3 a de hoje, 4 runas; aprovada em 14/12/2026) e carregar `wall_<material>_<dano>.webp`. Sem a arte, usa a de hoje. O estágio é lido **uma vez no início da partida** e guardado em `G` só para o desenho. **Não** pode entrar na lógica: a regra 8b do CLAUDE.md vale (PvP e replay precisam dar o mesmo resultado em qualquer aparelho).
8. **Tutorial e guias.** `src/services/tutorial.js`, `src/data/guides.js` (`guideTabBtn` aponta para `.tabs button[data-t=…]`; L, H e D somem da barra) e `src/services/coach.js` passam a apontar para os prédios. Guia novo "A Cidadela" na primeira abertura. O tutorial termina com a câmera mostrando a Forja.
9. **Calibração (Claude, não o executor).** Preencher requisitos, custos, tempos e recompensas da `CID_B` com o `tools/econ-sim.js` (que precisa aprender a gastar moedas em obras). **Meta:** o jogador médio do econ-sim continua evoluindo heróis no mesmo ritmo de hoje; a Cidadela come só o excedente.
   - **Fato:** o Thiago tinha 19 mil moedas paradas no R5 (08/12).
   - **Fato:** o econ-sim do perfil intenso termina o dia 60 com ~2 mil (30/11, antes da Maestria).
   - Os dois números apontam para lados opostos; a calibração precisa olhar os dois perfis.
10. **Arte real.** O Thiago gera pelos prompts de `docs/ARTE_CIDADELA.md`; o recorte usa `tools/recortar.py` e depois `npm run webp`. As artes substituem os fallbacks sem mudar código (nomes fixos no §4 do `ARTE_CIDADELA.md`).

As Etapas 2–8 rodam com fallbacks; a arte (10) pode chegar aos poucos, em paralelo.

### 5.1 Lançamento em duas fases (decisão do Thiago, 14/12/2026)

**Fase 1: 5 prédios.** Forja, Mercado, Biblioteca, Coliseu e Muralha, mais as ilhas no horizonte, o pátio com os baús e as camadas da cena. Enquanto os outros prédios não existem, cada sistema fica acessível assim:
| Sistema | Na Fase 1 |
|---|---|
| Heróis e Arquitetos | Forja (as abas Heróis/Arquitetos de `#tabH`, como hoje) |
| Grimório | Biblioteca |
| Loja | Mercado |
| **Todos os 8 Desafios** | **Coliseu**, com o carrossel inteiro de hoje (Escalada primeiro). Na Fase 2, cada modo vai para o seu prédio e o Coliseu fica só com a Escalada |
| Perfil e ranking | ícone do topo, como hoje |
| Santuários | ainda não existem; a Afinidade continua visível na coleção |

- **Arte da Fase 1:** 5 prédios × 4 = 20 · 6 camadas · 12 muralhas da batalha = **38 imagens**.
- **Código:** as Etapas 1–5, 7 e 8 valem inteiras. A Etapa 6 (santuários) fica para a Fase 2. A `CID_B` já nasce com os 11 prédios, mas os 6 da Fase 2 ficam com `phase:2` e **não aparecem na cena** (nem como ruína), para não mostrar prédio que não faz nada.
- **Espaço na cena:** o panorama da Fase 1 já reserva os lugares dos prédios da Fase 2 (com chão, árvores e decoração), para a Fase 2 não ter que remontar a cena.
- **Critério para a Fase 2:** o Thiago e pelo menos uma pessoa que nunca viu o jogo acham os 5 prédios sem ajuda, e a cena roda liso no celular dele. Só então gerar as 56 artes restantes.

**Layout da Fase 2 (feito em 15/12/2026, `src/data/citadel.js`):** a cena passa a ter 3 planaltos lado a lado: o original no meio e uma cópia espelhada de cada lado, que emenda sem costura. O arrasto cobre 3,6 telas. **Direita:** bairro dos Desafios (Jaula, Campo de Treino, Quadro do Arauto) e o Salão da Glória, ao lado do Coliseu e da Torre. **Esquerda:** o Salão dos Nove Tronos com os 8 santuários em volta. Os lotes ficam em `CID_P2_LOTS` e `CID_SAN_LOTS`; a cena já monta tudo isso quando `CID_P2_ON` é verdadeiro. Hoje ele é falso. Para ver o layout antes, use `localStorage.setItem("cid-p2","1")`. Com ele falso, a cena da Fase 1 não muda. O executor da Fase 2 liga a chave, escreve `cidSanStage(s)` (estágio pela Afinidade) e `openCidShrine(s)` (tela do santuário), que a cena já chama.

**Fase 2: os outros 6 prédios** (Tronos, Torre, Treino, Jaula, Arauto, Glória) **e os 8 santuários.** Os Desafios saem do Coliseu e vão para o prédio de cada um; o perfil e o ranking vão para o Salão da Glória; os Arquitetos ganham o Salão dos Nove Tronos (e continuam também na Forja).

## 6. Riscos e premissas frágeis

1. **Moedas: a obra disputa com a evolução dos heróis.** Se a Cidadela for cara, o jogador deixa de evoluir e sente as fases mais difíceis, o oposto do que a Maestria quis. A calibração (Etapa 9) é obrigatória antes de lançar, e nenhum custo vai para a `main` com valor chutado.
2. **Consistência da arte.** São 94 imagens do Gemini que precisam parecer uma cidade só (mesmo ângulo, mesma luz, mesma escala). Esse é o maior risco prático. Mitigação: o bloco de estilo fixo no `ARTE_CIDADELA.md`, gerar o **estágio 4 primeiro**, anexá-lo nos pedidos dos estágios 3, 2 e 1 do mesmo prédio, e anexar a Forja estágio 4 como referência em todos os outros prédios.
3. **Achar as coisas.** Hoje a Loja está a um toque, sempre. No panorama, um prédio pode ficar fora da tela. Mitigação: nomes sempre visíveis, selos e a câmera abrindo na Forja. **Fato que não temos:** se o jogador acha os prédios. Testar com alguém que nunca viu o jogo.
4. **Tutorial e guias quebram.** Eles apontam para botões da barra que vão sumir. A Etapa 8 é obrigatória, e `tools/verify/tutorial.js` e `guides.js` precisam passar nos 5 tamanhos.
5. **Esperar por obra com atalho em gemas** pode soar como "pagar para esperar". Fica aceitável porque a obra não dá poder. Isso precisa continuar verdade se alguém sugerir bônus de prédio no futuro.
6. **Desempenho em celular fraco.** Fica com 7 camadas de imagem grandes mais os efeitos `menuBgFx`. Mitigação: `translate3d` (sem redesenho), qualidade baixa desliga a camada 7, o giroscópio e os efeitos.
7. **Muralha na batalha:** é a única parte que encosta em `src/render/`. Ela é só desenho, mas `test-replay.js` precisa dar 6/6 OK para provar que a lógica não mudou.
8. **Uma ferramenta por vez** (CLAUDE.md, item 3): confirmar que o Antigravity está livre antes de cada etapa.

## 7. Decisões que ainda dependem do Thiago

1. ~~Conveniências por prédio~~: decidido em 14/12/2026, nenhuma (só visual + recompensa única).
2. ~~Recompensa única~~: decidido em 14/12/2026, um baú (tipo por estágio na calibração).
3. **Nome do "Quadro do Arauto" e do "Campo de Treino"**, se quiser nomes mais da lore.
4. ~~Ordem de lançamento~~: decidido em 14/12/2026, 5 prédios primeiro (§5.1).

## 8. Arquivos que mudam

- **Novos:** `src/data/citadel.js`, `src/meta/citadel.js`, `src/ui/citadel.js`, `src/styles/citadel.css`, `public/img/cid/*` (arte).
- `src/game.order.json`: os 3 arquivos novos.
- `src/data/realms.js`: `SAVE_VER`.
- `src/core/state.js` e `src/core/save.js` (`makeBlankP`): `P.cid` e migração.
- `src/battle/finish.js`: `cidSpeedup` e os contadores `n.diario`/`n.semanal`.
- `index.html`: `#citadel`, a barra reduzida, "◀ Cidadela" nas telas.
- `src/ui/home.js` (`renderHome`, `forgePos`), `src/ui/tabs.js` (`setTab`), `src/ui/challenges.js` (filtro por prédio), `src/ui/realm-map.js` (ilhas saem do carrossel), `src/meta/altar.js` (baús no pátio), `src/ui/profile.js` (Salão da Glória), `src/ui/back-guard.js`.
- `src/render/hud-art.js`: muralha por estágio.
- `src/services/tutorial.js`, `src/services/coach.js`, `src/data/guides.js`.
- `build/gen-assets.mjs`: `img/cid/` no pacote Completo.
- `tools/econ-sim.js`: gastar moedas em obras.
- `GDD.md`: sistema novo (Cidadela), `SAVE_VER` e mapa de telas.

## 9. Como testar

- **Automatizado** (com `npm run preview` no ar):
  - `npm run build` e `node --check` nos arquivos novos.
  - `tools/verify/smoke.js`: o smoke precisa aprender a abrir a Loja, os Heróis e os Desafios pelos prédios.
  - `tools/verify/tutorial.js` e `guides.js`: 5 tamanhos de tela.
  - `tools/sim/test-replay.js`: 6/6 OK, provando que a batalha não mudou.
  - Bot `DET=1` contra um build da `main`: as partidas precisam ser idênticas.
  - `econ-sim` antes e depois da calibração.
- **Save:** carregar um save v12 da `main` (sem perda); obra em andamento + fechar o app + abrir depois do `end` (conclui); obra + vitórias (cada uma tira `CID_SPEEDUP_MIN`); terminar com gemas; sem gemas suficientes (botão bloqueado).
- **Manual, no site e no APK:**
  - arrastar o panorama de ponta a ponta;
  - inclinar o celular;
  - tocar em cada prédio e voltar;
  - prédio bloqueado (ruína);
  - Desafios bloqueados antes do R1-10;
  - JOGAR leva à próxima fase;
  - ilha bloqueada;
  - qualidade gráfica baixa;
  - botão Voltar do Android em cada painel.
- **APK:** medir o tamanho antes e depois (hoje 133 MB).
