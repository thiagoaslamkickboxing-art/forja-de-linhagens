# Plano — Tutorial e guias da conta nova (10/12/2026)

**Estado (10/12/2026, branch `capacitor`, sem push):** Etapas 1 a 4 feitas e o polimento da Etapa 5 também. Guias em `src/data/guides.js`, fila em `src/ui/guides.js`, teste em `tools/verify/guides.js`; descrição atual no GDD §9. Falta: teste no celular (lista no fim deste arquivo) e as falas `g1_prep`, 9 corrigida e 4 regravada. Diferenças do plano: G3 virou dois guias (evoluir e deck); aura e armadilha são uma dica só (a fala é única); a dica fica 6 s, não 4 (as falas passam de 4 s); o Modo Difícil abre no código ao vencer o chefe, e o guia aparece com 30★.

## Contexto
O tutorial atual é uma batalha roteirizada de 13 passos: `src/services/tutorial.js` tem os passos e `src/ui/tutorial-setup.js` prepara cada um e calcula os quadros. O CSS fica em `src/styles/base.css:633-636`.

**Não há guia nenhum fora da batalha.** Altar, Heróis, deck, Grimório, Arquitetos, Maestria/Domínio, Missões, Desafios, Escalada e Deuses aparecem sem explicação.

Joguei o tutorial inteiro em 375×812 (preview) em 09–10/12/2026. Problemas encontrados:

| # | Problema | Causa no código |
|---|---|---|
| 1 | O quadro não acompanha a tela. Rotação, barra do navegador, animação ou herói que se move deixam o quadro no lugar antigo. | `TUT.reposition()` existe, mas nada a chama. A posição é calculada uma vez, em `renderStep`. |
| 2 | Passo 7 (Linhagens) circula a faixa "Preparação". | O alvo `#linBar` fica escondido embaixo da faixa de preparação (`base.css:353`, `top:5px`). |
| 3 | Passo 9 corta as colunas 1 e 5. | O alvo `board` vai de `W*0.08` a `W*0.92`, mas o tabuleiro ocupa a largura toda (`cw=W/LANES`). |
| 4 | Passo 3 (mover) marca só a casa de destino e não o herói. A ficha do herói abre por cima da marcação. | `prepareStep(3)` abre a ficha (`sel=u; placeTip()`) e o alvo é `cellRect(col,0)`. |
| 5 | Nas fusões (passos 5, 11 e 12), só a origem é marcada: não aparece o alvo nem o gesto de arrastar. | O alvo é um único retângulo, e a "mão" só fica parada. |
| 6 | Nos passos 8, 10 e 12, os inimigos do roteiro não aparecem ou não andam. A reação Vapor não é vista, e o Meteoro cai no vazio. | Eles nascem com `spawn` durante a preparação (`G.inWave=false`). |
| 7 | A 1ª onda acaba por tempo (4,2 s), não em combate. | `waitTimer` de 4200 ms em `onAction("wave")`. |
| 8 | O nível 4 criado pelo jogador é descartado e trocado por dois heróis prontos. | `prepareStep(12)` zera `G.units`. |
| 9 | O texto do passo 13 nunca aparece. | Ele fica atrás do vídeo do Deus, e o timer de 4,2 s acaba durante o vídeo. |
| 10 | "NOVO DEUS DESPERTOU" sai cortado nas laterais em 375 px. | CSS da tela de Deus. |
| 11 | O texto final manda abrir na "aba Baús", que não existe na barra. O altar continua "vazio". | `tutorial-setup.js:112`; o baú vai para `P.chests.m` (estoque), que o altar da home não mostra. |

Outros pontos fracos:
- A mão cobre o texto do botão "Invocar".
- O balão é só texto.
- O jogador lê 6 passos de explicação (`ack`) sem jogar.

**Decisões do Thiago (10/12/2026):**
- **Formato:** batalha curta mais guias curtos, cada um na 1ª vez que um sistema libera.
- **Prévia do Deus:** mantida como final, com texto claro de que é uma prévia e de que os Deuses liberam no Reino 6.
- **Narrador:** Arquiteto da Brasa, com retrato novo. Claude escreve o prompt e o Thiago gera a arte. Até lá, fica um ☄ numa moldura.
- **Recompensa:** o tutorial termina abrindo o Baú de Madeira na hora, com a revelação do pacote, e isso ensina o baú.

## Regras para quem executa
- Ler `CLAUDE.md` e `GDD.md` antes de começar.
- A pasta está no branch `capacitor` (app Android). Confirme com o Thiago se o merge na `main` já foi feito e em que branch trabalhar.
- Uma etapa por vez, um commit por etapa, em português, **sem push**.
- Pergunte se o Antigravity está com alguma tarefa aberta antes de editar. O plano visual mexe nos mesmos arquivos de interface.
- **Toda etapa termina com APK novo:**
  1. `npm.cmd run build:app`
  2. Gradle `assembleDebug` (receita no `CLAUDE.md`, seção App Android)
  3. `npm.cmd run build` (devolve o `dist/` do site)
  4. Informar o caminho e o tamanho do APK.
- **Nada aqui muda a lógica da batalha das fases normais.** O modo `tutorial` já fica fora do replay (`replay.js:50`).
  - As dicas de batalha (Etapa 4) são só interface. Não pausam o jogo e não chamam `rnd()`.
  - Desligadas no PvP e em replay.
- **Robustez:** se o alvo não for encontrado, tentar por até 1 s. Depois disso, mostrar o balão centralizado sem o quadro e dar `console.warn` uma vez. Nenhum erro do guia pode parar o laço ou travar um toque.
- **Textos:** frases curtas, no máximo 2 linhas em 360 px, na voz do Arquiteto da Brasa. Usar "Essência" (batalha), "Moedas" e "Gemas".

---

## Etapa 1 — Motor do destaque: quadro certo em qualquer tela
Objetivo: resolver os problemas 1–5 e 10 e criar o motor que a batalha e os guias do menu vão usar.

1. **Novo `src/services/coach.js`** (entra em `game.order.json` antes de `tutorial.js`). Exporta `COACH.show(step)` e `COACH.hide()`, sem estado de jogo.
   - O `step` aceita:
     - `target`: seletor CSS, função que devolve um elemento ou função que devolve um retângulo (casas do tabuleiro).
     - `target2`: alvo de arrasto.
     - `gesture`: `tap`, `drag` ou `none`.
     - `text`, `title`, `pose` (expressão do narrador), `block` (bloqueia toques fora do alvo).
   - **Reposicionamento contínuo:** enquanto estiver visível, recalcula a cada quadro (`requestAnimationFrame`, barato: um `getBoundingClientRect`). Também escuta `resize`, `orientationchange` e `visualViewport`. Isso corrige o nº 1 de vez.
   - **Escurecimento com recorte:** máscara SVG em tela cheia com 1 ou 2 furos de cantos arredondados (alvo e `target2`), contorno dourado pulsando. Substitui o `box-shadow 9999px`, que só permite um furo.
   - **Balão:** vai para cima ou para baixo do alvo, onde houver mais espaço, com uma setinha apontando para o alvo. Fica dentro de `env(safe-area-inset-*)`, sem passar da barra de status nem do entalhe. Largura máxima de 340 px.
   - **Gestos:**
     - `tap`: mão com pulso, posicionada ao lado do alvo e nunca sobre o texto dele.
     - `drag`: mão que percorre do alvo 1 ao alvo 2 em laço, com rastro pontilhado. Resolve os nºs 4 e 5.
   - **Bloqueio:** com `block:true`, só o furo recebe toques. Senão, tudo fica livre e o fundo fica mais claro.
   - Com o alvo fora da tela (lista do menu), faz `scrollIntoView({block:"center"})` antes de mostrar.
   - Respeita a configuração de "menos movimento" (ver `src/ui/settings.js`): sem pulso e sem laço.
   - Z-index acima de `.sheet` e de `#tipc`.
2. **Alvos corrigidos em `tutorial-setup.js`:**
   - `board`: largura total do canvas, cobrindo as 3 fileiras.
   - `lanes`: do topo do campo até a fileira da frente.
   - Casas do tabuleiro: por `cellRect`, com `pad` proporcional a `cw`.
   - Mover: alvo = herói, `target2` = casa da frente, e a ficha do herói **não** abre (tirar o `placeTip` do passo).
   - Linhagens: no modo tutorial, mostrar o `#linBar` também durante a preparação, abaixo da faixa "Preparação", ou destacar os heróis da mesma linhagem.
3. **Tela do Deus:** quebrar o título em 2 linhas, com `font-size: clamp(...)`, e sem cortes em 360 px.
4. **Visual do balão** (provisório até a arte da Etapa 5):
   - Moldura no estilo dourado heroico do HUD (GDD §10.2).
   - Círculo do retrato com ☄ e a cor do Arquiteto (`#ff8a3c`).
   - Título pequeno e texto de 15–16 px.
   - Pontos de progresso (●●○○).
   - "Pular" com confirmação.
- **Verificação (nova ferramenta):** `tools/verify/tutorial.js`, com Playwright e `PW_CHANNEL=msedge`.
  - Roda o tutorial sozinho em 360×740, 390×844, 412×915, 768×1024 e 1280×800.
  - Em cada passo confere que:
    - o furo contém o retângulo do alvo (tolerância de 2 px);
    - o balão não cobre o alvo;
    - tudo está dentro da tela.
  - Salva uma captura por passo em `<pasta>/<tamanho>/<passo>.png`.
  - Sai com código ≠ 0 se algum passo falhar.

## Etapa 2 — Nova batalha do tutorial (8 passos) e baú no final
Objetivo: resolver os nºs 6–9 e 11. O jogador joga de verdade, e as explicações sem ação vão para as dicas da Etapa 4.

| Passo | Ação do jogador | O que acontece / texto (resumo) |
|---|---|---|
| 1 | toca "Entendi" | Um goblin anda pela trilha até perto dos heróis e para. "A horda marcha sobre a Cidadela da Partilha. Se tocar a muralha, perdemos vidas." |
| 2 | toca Invocar | "Invocar custa Essência. Cada herói nasce numa casa livre." |
| 3 | arrasta o herói para a frente (`drag`) | "Na preparação você reorganiza a tropa. Quem luta de perto fica na frente." |
| 4 | toca Iniciar onda | Onda real de 3 goblins fracos contra os heróis, até `waveClear`. O timer de 4,2 s sai; fica um limite de segurança de 25 s. "Começar antes rende Essência." |
| 5 | arrasta um herói sobre outro (`drag`, 2 furos) | Fusão nível 2. Na hora, uma faixa mostra o resultado e a raridade sorteada: "Escolas diferentes criam linhagens novas. Iguais nunca caem de raridade." É o antigo passo 6, sem ação própria. |
| 6 | toca "Entendi" | Destaca o `#linBar` e os heróis da linhagem ativa. "Heróis da mesma linhagem ficam mais fortes juntos." |
| 7 | toca no Arquiteto e depois na área marcada | A onda 2 começa **de verdade** (`G.inWave=true`) com goblins agrupados numa coluna. A carga do Arquiteto já está cheia. O segundo furo marca onde mirar. Fala: `ARCH.F.fala`. A onda segue até `waveClear`. |
| 8 | arrasta Nível 4 sobre Nível 4 | **Prévia do Deus**: "Veja aonde a forja leva." Os dois Lendários entram com animação de chegada. Para não "descartar" heróis do jogador, os dele saem do campo com um brilho antes da troca. Depois do vídeo, aparece a faixa: "Prévia — os Deuses despertam no Reino 6", e o Deus limpa os inimigos da onda final, à vista. |

- **Passo 8 depende do vídeo:** só avança quando o vídeo do Deus terminar ou for pulado (gancho em `src/services/god-video.js`), não por timer. Resolve o nº 9.
- **Saem do tutorial e viram dicas de batalha (Etapa 4):** reações elementais, Auras e armadilhas.
- **Fusões 3 e 4 roteirizadas:** saem. A regra ("dois Nível 2 → Nível 3; libera no nível 3 da conta") vira dica no 1º nível 2 de verdade.
- **Final:** tela "Sua jornada começa" → botão **"Abrir meu baú"** → `openChest("m")` com a revelação baú → moedas → pacote → cartas (`src/ui/chest-reveal.js` / `pack-reveal.js`).
  - Ao fechar, vai para a home e dispara o guia G1.
  - Na 2ª vez ("Rever tutorial"), não há baú. Fica só "Tutorial revisado".
  - Tirar a frase "aba Baús".
- **Só na 1ª vez:** `P.tut=1` e 1 Baú de Madeira, como hoje. A economia não muda.
- **Botão voltar do Android** (`src/services/native-app.js`) no tutorial: abre "Pular tutorial?" em vez de sair. App em segundo plano pausa, como já faz.
- **Verificação:**
  - `tools/verify/tutorial.js` (5 tamanhos);
  - smoke;
  - teste com save novo (`localStorage` limpo): tutorial → baú → home, `P.tut=1`, cartas na coleção;
  - "Rever tutorial" não dá baú.

## Etapa 3 — Save v12 e guias do menu
1. **Save:** `P.gd = {}` (ids dos guias vistos, valor 1).
   - `SAVE_VER` 11 → 12 em `src/data/realms.js`.
   - **Migração:** conta com progresso real (`hasRealProgress`) recebe como vistos todos os guias de sistemas **já liberados**. Os de sistemas ainda bloqueados aparecem quando liberarem.
   - `mergeP`: união de `P.gd`.
   - Testar com o fixture de save e com um save v11 real: sem perda de progresso.
   - Não guardar texto nem data no save, só os ids.
2. **Novo `src/data/guides.js`** (tabela editável) e **`src/ui/guides.js`** (fila).
   - Cada guia tem: `id`, `when()` (condição), `screen` (onde aparece) e `steps[]` no formato do `COACH`.
   - **Regras da fila:**
     - 1 guia por vez, no máximo 1 por entrada na home.
     - Nunca durante a batalha (lá valem as dicas da Etapa 4).
     - Nunca por cima de revelação de baú ou pacote, vídeo ou tela de resultado.
     - Todo guia tem "Pular", que marca como visto.
   - **Configurações:** "Rever tutorial" e "Rever dicas", que limpa `P.gd`.
3. **Guias do menu** (ids e gatilhos; texto final na execução, com no máximo 4 passos cada):

| Id | Quando | Passos (resumo) |
|---|---|---|
| G1 Início | home logo depois do tutorial | Barra de nível da conta ("subir de nível libera fusões: nível 3 → Nível 3, nível 6 → Nível 4") → ilha do reino ("toque para abrir o mapa") → fase 1 → tela de preparação: deck, Arquiteto e Jogar |
| G2 Altar | 1º baú ganho numa vitória | O baú vai para o altar (`#altar`), abre com tempo, e dá para tocar para ver. "Baús prontos" mostra o estoque. |
| G3 Heróis e deck | 1ª vitória, ou 1ª carta que dá para evoluir | Aba Heróis → carta → evoluir (cartas + moedas) → deck de 6 → "Deck automático" → Arquiteto do deck (`#dkArch`) |
| G4 Grimório e Maestria | 1ª fusão nova descoberta em fase de verdade | Botão Grimório (`#hGrim`) → herói descoberto → versões C/R/E/L/S: "+3% de vida e dano por versão" → Domínio: "as 5 versões dão +10% e liberam a lore" → afinidade de escola: "% de versões da escola: até +18% para todos dela" |
| G5 Arquitetos | 2ª vitória (o jogador já tem Fogo, Aurora e Bosque) | Aba Heróis → "Arquitetos" (`#hSeg`) → cada um tem uma habilidade → XP só para quem jogou (vitória 30, derrota 10) → evoluir com XP e moedas |
| G6 Missões | 1ª missão pronta para resgatar | Aba Missões → resgatar → Calendário |
| G7 Loja | 1ª visita | Oferta do dia, baús especiais, câmbio (1 passo) |
| G8 Passe | 1ª visita | Como sobe e onde resgata (2 passos) |

## Etapa 4 — Guias por desbloqueio e dicas de batalha
1. **Guias de desbloqueio**, na fila da Etapa 3, disparados depois de `showRealmUnlock` (`src/ui/reveals.js:28`) ou da subida de nível:

| Id | Quando | Conteúdo |
|---|---|---|
| U1 Nova escola | chefe de reino vencido (`REALM_UNLOCK`) | Carta grátis da escola → Arquiteto novo → "novas duplas de fusão" |
| U2 Fusão Nível 3 / Nível 4 | nível 3 / 6 da conta (`FUSE_LV`) | "Agora dois Nível 2 viram Nível 3": mostra no Grimório a linha do nível |
| U3 Desafios | fase 10 do Reino 1 | Aba Desafios, carrossel dos 7 modos |
| U4 Escalada | chefe do Reino 2 (`escUnlocked`) | Onde fica e como funciona |
| U5 Modo Difícil | 1ª vez com 30★ num reino | Botão Normal/Difícil (`#rHard`) |
| U6 Fenda Sem Fim | quando liberar no carrossel de reinos | Ondas sem fim, recorde |
| U7 Deuses | Reino 6 | "Dois Nível 4 Lendários da dupla certa despertam um Deus" → Panteão no Grimório → bônus do Deus da escola (+6%) e dos 8 juntos (+5%) |

   Antes de escrever U3, U4 e U6, conferir no código onde ficam a entrada e o desbloqueio do PvP e da Fenda. Se o PvP estiver na tela, ele ganha um guia U8.
2. **Dicas de batalha**, só na campanha e uma vez cada. Ficam guardadas em `P.gd` com prefixo `b_`. São uma faixa curta no topo, de 4 s, que não pausa o jogo nem muda a lógica:
   - **b_voador** (1ª onda com voador): "Voadores passam por cima da frente. Atiradores miram neles primeiro; Magos e alados também acertam."
   - **b_reacao** (1ª reação no campo): nome da reação e "status combinados geram reações".
   - **b_aura** (1º Suporte em campo) e **b_arm** (1ª armadilha plantada).
   - **b_chefe** (1ª fase de chefe).
   - **b_cedo** (1ª preparação longa): "Começar antes rende Essência."
   - **b_bloq** (1ª fusão recusada por nível): já existe o aviso; só acrescentar "suba de nível jogando".
   - **Implementação:** chamadas de interface nos pontos onde o evento já acontece, com `if(!P.gd["b_x"])`. Nada dentro do cálculo do combate.
   - **Verificação:** `test-replay.js` 8/8 e bot `DET=1` com partidas idênticas às de antes (`fp` igual), o que prova que a lógica não mudou.

## Etapa 5 — Narrador, polimento e teste no celular
1. **Retrato do Arquiteto da Brasa** (o Thiago gera; recorte com `tools/recortar.py`).
   - Arquivos: `public/img/ui/narr_brasa_<pose>.webp`, com 4 poses: `neutro`, `sorri`, `aponta`, `surpreso`.
   - Precisam ficar no pacote **Essencial** (conferir a regra em `build/gen-assets.mjs`), porque o tutorial roda antes de qualquer download.
   - Se o arquivo faltar, fica o ☄ em moldura.
   - **Prompt:** "Folha 2×2 de retratos de busto do mesmo personagem para jogo mobile de fantasia heroica, no mesmo estilo dos heróis do jogo (anime chibi, contorno limpo, cores vivas): o Arquiteto da Brasa, mestre-forjador ancestral de meia-idade, barba curta cor de cobre com brasas acesas nas pontas, olhos âmbar brilhantes, avental de couro sobre túnica vermelho-escura com runas douradas, ombreira de metal forjado, um pequeno martelo de forja com núcleo de magma. Quatro expressões, uma por quadro: 1) neutro e confiante, 2) sorrindo de forma calorosa, 3) apontando para a direita com o martelo, 4) surpreso e animado. Enquadramento do peito para cima, olhando para o espectador, iluminação quente de forja, sem texto, sem moldura, fundo magenta chapado #FF00FF, 1024×1024 cada quadro."
2. **Polimento:**
   - Som curto ao aparecer o balão (`sfx`) e ao concluir um passo.
   - Transição suave entre passos (o furo desliza de um alvo ao outro).
   - Texto que aparece em 250 ms, sem efeito de máquina de escrever lento.
3. **Teste no APK** (o Thiago, no celular):
   - conta nova do começo ao fim;
   - girar a tela;
   - botão voltar;
   - sair e voltar ao app no meio de um passo;
   - pular.
   - Checklist entregue junto com o APK.
- **GDD:**
  - §9: fluxo de abertura e tutorial novo;
  - §11: `coach.js`, `guides.js` (dados e interface), `tools/verify/tutorial.js`;
  - §16 / save: `SAVE_VER` 12 e `P.gd`.
- **CLAUDE.md:** "guia novo = linha em `src/data/guides.js`" e rodar `tools/verify/tutorial.js`.

## Verificação geral (toda etapa)
- `npm run build` e `node --check` nos arquivos editados.
- Com o preview no ar:
  - `tools/verify/tutorial.js`, nos 5 tamanhos;
  - `tools/verify/smoke.js`;
  - `test-replay.js` 8/8.
- Bot `DET=1`, comparado com um build da `main` (a linha de base de 29/11 está desatualizada): partidas idênticas.
- APK novo, com caminho e tamanho informados.

## Riscos
- **Save v12:** é a única mudança de estrutura. Migração, `mergeP` e fixture são obrigatórios. Se algo falhar, o pior caso é repetir guias, nunca perder progresso.
- **Guias demais irritam:** no máximo 1 por entrada na home, todos com "Pular" e "Rever dicas". Medir com o Thiago jogando a conta nova.
- **Conflito com o plano visual (Antigravity):** os dois mexem em `index.html`, `base.css`, `theme.css` e na home. Rodar em momentos separados.
- **Alvos que mudam com o redesenho:** os guias usam ids estáveis (`#altar`, `#hGrim`, `#hSeg`, `#dkArch`, `#rHard`, `#bSummon`, `#bSpell`). Se o Antigravity trocar um id, `tools/verify/tutorial.js` acusa.
- **Retrato no Essencial:** 4 webp pequenos (estimativa a medir, < 300 KB). Conferir que não passam para o Completo, que no app só baixa depois do push.
- **Prévia do Deus:** usa o vídeo do Deus do Sol. Se ele não estiver no APK (pacote Completo), o tutorial cai no fallback do `god-video.js`. Conferir no aparelho com o app recém-instalado.

## Lista para o teste no celular (Etapa 5)
Instalar o APK novo e criar uma conta nova (convidado).
1. Jogar o tutorial até o fim com o som ligado: a voz sai, a música abaixa e volta.
2. Abrir o Baú de Madeira e fechar: o guia "Nível da conta" aparece sozinho e leva até a fase 1.
3. No meio de um passo: girar a tela, sair do app e voltar. O quadro continua no lugar certo.
4. Botão voltar com um guia aberto: o guia fecha, o app não.
5. "Pular" num guia: ele não volta na próxima entrada.
6. Vencer a 1ª e a 2ª fase: aparece no máximo um guia por volta à tela inicial.
7. Configurações → "Rever dicas": os guias recomeçam.
8. Numa conta antiga: nenhum guia básico aparece e nada do progresso mudou.
9. Anotar o que cansou ou apareceu na hora errada.
