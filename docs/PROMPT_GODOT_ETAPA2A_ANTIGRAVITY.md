# Prompt — Etapa 2a da migração para o Godot: lógica da batalha (colar no Antigravity)

---

Você vai fazer a **Etapa 2a: a lógica da batalha, sem nenhuma tela**, no projeto Godot `D:\Forjaheroes\Forjaheroes`.

Antes de começar, leia:
- `D:\Forjaheroes\Forjaheroes\AGENTS.md`, inclusive a seção "Armadilhas JS → GDScript". Siga tudo.
- `D:\Forjaheroes\forja-de-linhagens\forja-de-linhagens\docs\PLANO_GODOT.md`.

A Etapa 1 foi aprovada (5 testes OK, revisados). A Etapa 2 foi dividida:
- **2a (esta):** batalha.
- **2b (depois):** economia, progresso e meta (altar, passe, cidadela, desafios, escalada, missões).

Não comece a 2b nem crie telas.

## Regras (além do AGENTS.md)
- O repositório HTML é **só leitura** e está congelado no commit `e344107`. Você pode **executar** scripts dele com Node; não pode alterar, criar nem apagar nada lá.
- Sem commit, sem push e sem addons.
- **Não ajuste a referência para um teste passar.** Se não bater, investigue e explique.

## Contexto
- **Batalha no HTML:** `src/battle/*.js` (start, step, waves, combat, field, fusion, abilities, abilities-b, abilities-c, reactions-pair, resonance, architect, finish, pvp, replay).
  - Ela usa o estado global `G` (a partida) e lê `P` (o jogador) e as tabelas de `src/data/`.
  - Avança em passos fixos: `step(STEP_DT)`.
- **Sorteio:** a lógica usa `rnd()`, já portado em `logica/aleatorio.gd` e testado bit a bit, e a matemática `dpow`/`dexp`/`dlog`/`dhyp`.
- **Gravação e repetição** (`src/battle/replay.js`):
  - Toda ação do jogador passa por `act(a)` e é gravada em `G.rec.a` com o número do passo (`s`).
  - Os tipos de ação: `sum`, `wave`, `arch`/`cast`, `sell`, `mv`, `fz` e `sw`.
  - Repetir = mesma fase (`spec`), mesma semente, mesmo `P` inicial (`rec.ctx.p`), mesma Escola da Semana (`rec.ctx.ws`), e as mesmas ações nos mesmos passos.
- **`recCheck()`** devolve uma "foto" do estado: passo, estado do sorteio (`MRNG_S`), ouro, inimigos, vida total dos inimigos, unidades, muralha e tiros. **`recResult()`** devolve o resumo do fim.
- **`tools/sim/headless.js`:**
  - `loadGame().replay(rec, {trace:true, traceEvery:N})` repete uma gravação no Node e devolve o resumo com a lista de fotos a cada N passos.
  - Ele troca desenho, som e interface por funções vazias.
- **`tools/sim/test-replay.js`** tem 8 cenários (campanha, chefe, Fenda Ar/Terra, Fenda com Deuses, Escalada, difícil, Arquiteto Terra e Arquiteto Raio). Use-os como base de cobertura.

## Tarefas

### 1. Gravações de referência (`ferramentas/gerar_partidas.js`)
Script Node que usa o `headless.js` (sem navegador) para **criar e gravar partidas**:
1. Monta `P` para cada cenário: os 8 do `test-replay.js` e mais um PvP, se der para montar sem rede.
2. Chama `startPhase(spec)` com semente fixa.
3. Joga com um "bot" simples e determinístico, chamando `act(...)`. Ele precisa usar **todos os tipos de ação** ao longo dos cenários: invocar, vender, mover, trocar, fundir, iniciar onda e Arquiteto.
4. Joga até o fim da partida.

Para cada partida, grave em `testes/referencias/partidas/<nome>.json`:
- a gravação (`G.rec`);
- o `recResult()` final;
- as fotos `recCheck()` a cada **30 passos**, obtidas repetindo a gravação com `replay(rec,{trace:true,traceEvery:30})`.

Confira que a repetição no próprio Node dá o mesmo resumo da partida jogada. Se não der, pare e me avise: seria um bug do HTML.

### 2. Lógica da batalha em `logica/batalha/`
Porte a batalha para GDScript, **função por função, na mesma ordem de cálculo do JS**:
- Uma classe de partida (equivalente ao `G`) e um ponto de entrada `iniciar_fase(spec, p, escola_semana, semente)`.
- `passo(dt)`, equivalente a `step`, com o mesmo `STEP_DT`.
- `acao(a)`, equivalente a `act`/`actRun`, gravando igual.
- `foto()`, equivalente a `recCheck`, e `resumo()`, equivalente a `recResult`.

**Separar lógica de visual:**
- Partículas, decalques, textos flutuantes (`G.parts`, `G.floats`, `G.decals`, `puff`, `mote`), sons e tremor de tela **não** são portados como visual.
- No lugar, a lógica empurra **eventos** numa lista (ex.: `{tipo:"impacto", x, y, elemento}`, `{tipo:"texto", txt, cor}`, `{tipo:"som", nome}`), que as telas vão consumir na Etapa 3.
- **ATENÇÃO:** os efeitos visuais do JS usam `Math.random`, que não afeta a partida, então podem sair. Mas se **qualquer** trecho visual chamar `rnd()`, essa chamada **tem de ser mantida na mesma ordem**, senão o sorteio sai de sincronia. Procure todas as chamadas de `rnd()` em `src/` e liste no relatório as que estão em código visual.
- O mesmo vale para limites que dependem do visual e mudam a lógica (ex.: `if(G.parts.length>450)return`). Confira se algum afeta a lógica e trate.

**Funções de dados:** as funções de `dados/FUNCOES_A_PORTAR.md` que a batalha usa (habilidades, heróis, reinos, arquitetos, escalada etc.) são portadas agora, em `logica/`. Marque no `.md` quais já foram portadas.

**Correção em `aleatorio.gd`:** o `js_round(v)` atual (`floor(v + 0.5)`) erra em casos de borda, como `0.49999999999999994`, que no JS vira 0 e no `floor(v+0.5)` vira 1. Troque por uma versão exata, `r = floor(v); se v - r >= 0.5 então r + 1`, e acrescente esse caso ao teste de matemática.

### 3. Teste de paridade da batalha
No `testes/rodar_testes.gd`, para cada partida de referência:
1. Repetir a gravação no Godot.
2. Comparar **cada foto a cada 30 passos** com a referência.
3. Comparar o resumo final.

Se divergir, a mensagem deve dizer **o primeiro passo** onde divergiu e qual campo (sorteio, ouro, inimigos, vida, unidades, muralha ou tiros). Isso é essencial para achar o erro.

Os 5 testes da Etapa 1 continuam passando.

### 4. Desempenho
Meça quanto tempo o Godot leva para repetir cada partida no modo sem tela e compare com o Node (o `headless.js` já mede). Não otimize ainda: só relate.

## Ao terminar, responda com
- A lista de partidas de referência: cenário, número de passos, ações por tipo e o resultado.
- A saída completa do executor de testes.
- As chamadas de `rnd()` encontradas em código visual e como foram tratadas.
- As funções de `FUNCOES_A_PORTAR.md` portadas nesta etapa e as que restam.
- Os tempos Godot × Node.
- Cada divergência que sobrou, com o primeiro passo e o campo, e sua hipótese da causa.
- O que exigiu decisão sua.
