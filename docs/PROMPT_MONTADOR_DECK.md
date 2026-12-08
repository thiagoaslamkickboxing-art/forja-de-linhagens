# Prompt para o Antigravity: Montador de deck inteligente

Copie tudo abaixo da linha e cole no Antigravity.

---

Leia `CLAUDE.md` e `GDD.md` antes de começar. Plano aprovado pelo dono (Thiago). Implemente **uma etapa por vez**, com um commit pequeno em português por etapa, na `main`. **Não faça push.** Ao fim de cada etapa, pare e mande o relatório pedido no fim.

## Contexto (como é hoje)
- O botão `#bAutoDeck` abre a barra `#autoBar` com 3 botões fixos (`data-auto="strong"|"grim"|"lin"`, `index.html` ~linha 193), tratados em `buildAutoDeck(mode)` em `src/ui/heroes.js` (~linha 67).
- O deck tem **6 heróis** (`P.decks[P.activeDeck].cards`, depois `syncActiveDeck(); persist();`).
- Funções úteis já existentes: `heroPower(id)` e `heroHasAoE(id)` (`src/ui/heroes.js`), `normRoleFilter(id)` (papel normalizado: `SUPP`→`SUP`), `heroTags(id)` (linhagens), `LINEAGE_ORD`/`LINEAGE_META`, `RES[tier][chave]` (resultado da fusão pela dupla de escolas, chave = letras em ordem alfabética), `fusionProbs`, `P.found`/`P.foundR`.
- Reações: as 9 antigas são por efeito (`tryReact`, `src/battle/combat.js`); as 19 novas são por marca de escola (`REACT_PAIR`, `src/data/abilities.js`). Ressonância: `RESONANCE` e `calcResonance(deck)` (`src/battle/resonance.js`), vale só com os 6 heróis da mesma escola.

## Regras
1. **Só interface.** Não muda nada da lógica de batalha (`src/battle/`). O test-replay precisa continuar 8/8 idêntico.
2. **Save:** não muda `P`. O último filtro usado fica numa chave separada do `localStorage` (`forja-autodeck-v1`), lida com `try/catch` e validada; se estiver corrompida, ignora.
3. **Determinístico:** os mesmos filtros e a mesma coleção dão sempre o mesmo deck. Nada de `Math.random` no montador. Empate desempata pelo id do herói.
4. **Robustez:** erro no montador não pode travar a aba Heróis; fallback para o modo "Mais forte" atual e `console.warn` uma vez.
5. **Desempenho:** montar em menos de 100 ms num celular médio com a coleção inteira.
6. Arquivo novo de código entra em `src/game.order.json` depois de `src/ui/heroes.js` só se for usado no carregamento; senão, pode vir antes, desde que depois das tabelas que lê.

---

## Etapa 1: dados de apoio
- **Arquivo novo `src/data/autodeck.js`**, inserido no `game.order.json` depois de `src/data/abilities.js`:
  - `AUTODECK_W`: pesos editáveis da pontuação (poder, duplas, reações, linhagem, cobertura, penalidade por escola sem par). Valores iniciais são estimativa; a etapa 4 calibra.
  - `AUTODECK_GOALS`: os objetivos (tabela abaixo), cada um com seus multiplicadores sobre `AUTODECK_W`.
- **Função `heroEffects(id)`** (em `src/ui/heroes.js` ou num arquivo novo `src/ui/autodeck.js`): devolve a lista de efeitos que o herói aplica — `burn`, `slow`, `poison`, `stun`, `lift`, `fract`, `lumen`, `umbra`, `heal`, `shield`, `barrier`, `aoe`, `antiair`, `summon`. Tirar dos campos de `ABIL`/`C` (mesmo jeito que `heroHasAoE` faz). Escreva um teste rápido em Node que imprime os efeitos de todos os heróis base e confira à mão uns 10 conhecidos.
- **Função `reactionNeeds(chaveReação)`**: para as 9 antigas, quais efeitos precisam existir no deck (Vapor = `burn`+`slow`, Praga = `poison`+`burn`, Estilhaçar = `slow`+`stun` de Raio, Eclipse = `lumen`+`umbra`, Prisão = `slow`+`stun` não Raio, Tornado = `lift`+`burn`, Nevasca = `lift`+`slow`, Magma = `fract`+`burn`, Areia = `lift`+`fract`); para as 19 novas, só as duas escolas (ler de `REACT_PAIR`, respeitando `on`).

## Etapa 2: o montador (lógica, sem tela nova ainda)
Função `autoDeckBuild(opts)` → `{cards:[6 ids], score, why}`. `opts`:
- `goal`: `"fase"` (vencer a fase atual), `"fenda"` (Fenda Sem Fim / Escalada), `"grim"` (caçar Grimório), `"reso"` (Ressonância), `"lin"` (linhagem/maestria).
- `schools`: mapa escola → `"any"|"must"|"ban"`.
- `reactions`: lista de reações exigidas.
- `roles`: mapa papel → número fixo ou `"auto"` (papéis `V A M SUP ARM INV CAT`; `CAT` de 0 a 2; soma dos fixos ≤ 6).
- `catAsSupport`: catalisador conta como peça de fusão, não como dano (o `heroPower` superestima o catalisador).
- `lock`: ids que sempre entram; `ban`: ids que nunca entram.
- `prio`: `"evoluidos"` | `"precisa"` (heróis com menos cartas/maestria) | `null`.

**Algoritmo:**
1. **Regras fixas** descartam candidatos: `lock`, `ban`, escolas `must`/`ban`, contadores de papel, reações exigidas (precisam ter quem dispara).
2. **Pontuação do deck** (pesos de `AUTODECK_W` × multiplicadores do objetivo):
   - poder (`heroPower`, com o ajuste do catalisador);
   - duplas: para cada dupla de escolas do deck, o resultado da fusão em `RES` (nível e raridade) e se há heróis suficientes das duas escolas para a fusão acontecer na partida;
   - reações garantidas (dupla presente + efeitos necessários);
   - linhagens 2/3/4 (o mesmo cálculo do modo de linhagem atual);
   - cobertura: área, voadores (`antiair`), chefe, frente (Vanguarda), cura/escudo;
   - penalidade por escola com um herói só (sem par) e aviso a partir de 3 escolas;
   - objetivo `"grim"`: reaproveitar a pontuação do modo "Caçar versões" atual;
   - objetivo `"reso"`: força as 6 cartas da mesma escola (a melhor escola da coleção, ou a escolhida) e soma o bônus de `RESONANCE`;
   - objetivo `"fase"`: lê o reino e a fase atual (`P` e as tabelas de `ET`/afixos) e pesa a cobertura do que aparece lá (ex.: voadores, chefe).
3. **Busca:** monta de forma gulosa e depois testa trocas 1 por 1 (sai um, entra outro) até não melhorar. Guarde as 3 melhores montagens diferentes (para "Outra opção").
4. **`why`**: duplas formadas e a fusão de cada uma; reações garantidas; linhagens ativas; Ressonância (se houver); **pontos fracos** (ex.: "sem dano em voadores", "sem cura", "1 só Vanguarda", "3 escolas: duplas espalhadas").
- Os 3 modos antigos passam a chamar `autoDeckBuild` com objetivo pronto: Mais forte = `goal:"fase"` sem filtros; Caçar versões = `"grim"`; Sinergia = `"lin"`. O comportamento antigo fica como fallback se o montador falhar.

## Etapa 3: tela
- `#bAutoDeck` passa a abrir uma folha (mesmo estilo de `.sheet>.panel`):
  1. **Atalhos de um toque no topo:** ⚔ Mais forte · 📖 Caçar versões · ✧ Sinergia de linhagem (como hoje).
  2. **"Personalizar"** (expande):
     - **Objetivo:** botões segmentados.
     - **Escolas:** 8 chips com 3 estados (qualquer → obrigatória → proibida). Abaixo, prévia das duplas formadas com a fusão e a reação de cada uma. Aviso com 3 ou mais escolas; com 1 escola, mostra a Ressonância.
     - **Reações:** só as possíveis com as escolas escolhidas; as que a coleção não consegue disparar aparecem apagadas com o motivo (ex.: "nenhum herói seu aplica Fratura").
     - **Papéis:** contador −/+ por papel, começando em "auto"; catalisador 0–2; caixa "Catalisador como suporte". Não deixa a soma passar de 6.
     - **Prioridade:** nenhum / evoluídos / precisa de cartas.
     - Botão **Montar**.
  3. **Fixar/excluir** na grade de heróis enquanto a folha estiver aberta: cadeado (sempre entra) e X (nunca entra) sobre a mini-carta.
- **Resultado:** aplica o deck e mostra o cartão **"Por que este deck"** (o `why`), com o botão **"Outra opção"** (2ª e 3ª montagem) e **"Desfazer"** (volta ao deck anterior).
- Se as regras forem impossíveis (ex.: catalisador 2 + reação que exige 5 heróis), mostrar qual regra impede e não mudar o deck.
- Toques de pelo menos 44 px, funcionar em 360 px de largura, `aria-label` nos ícones.

## Etapa 4: calibração no bot
- Com o preview no ar e `DET=1`, gere decks com o montador para cada objetivo e para combinações de escolas (as 28 duplas, os 8 decks de uma escola) usando uma coleção "completa até Lendário" e uma coleção "início de jogo".
- Compare com o "Mais forte" antigo (guarde a função antiga como `buildAutoDeckOld` só para o teste) nos reinos 2 a 6, fase 5 e chefe, 20 partidas cada.
- **Meta:** o montador com objetivo `"fase"` vence pelo menos tanto quanto o "Mais forte" antigo em todos os reinos. Ajuste `AUTODECK_W` até cumprir e reporte os pesos finais.

## Etapa 5: GDD
- Seção nova "Montador de deck" (objetivos, filtros, pontuação, onde ficam `AUTODECK_W`/`AUTODECK_GOALS`) e §11 (mapa de arquivos).

---

## Validação em toda etapa
1. `npm run build` e `node --check` nos arquivos editados.
2. `PW_CHANNEL=msedge GAME_URL=http://127.0.0.1:8765/index.html node tools/sim/test-replay.js`: 8/8.
3. `PW_CHANNEL=msedge node tools/verify/smoke.js http://127.0.0.1:8765/index.html <pasta>`: 0 erros.
4. Etapa 3: captura da folha em 375 px e em desktop.

## Relatório ao fim de cada etapa
1. Arquivos e funções alterados.
2. Build, `node --check`, test-replay (X/8), smoke.
3. Etapa 4: tabela de vitória por reino, montador × "Mais forte" antigo, e os pesos finais.
4. GDD aplicado ou sugerido.
5. Hash do commit (sem push).
