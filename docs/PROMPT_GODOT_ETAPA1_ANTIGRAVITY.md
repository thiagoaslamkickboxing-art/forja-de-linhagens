# Prompt — Etapa 1 da migração para o Godot (colar no Antigravity)

---

Você vai fazer a **Etapa 1 (Fundação de dados e estado)** da migração do Forja de Linhagens para o Godot.

Antes de começar, leia:
- `D:\Forjaheroes\Forjaheroes\AGENTS.md`, com as regras do projeto Godot. Siga todas.
- `D:\Forjaheroes\forja-de-linhagens\forja-de-linhagens\docs\PLANO_GODOT.md`, a seção da Etapa 1.

A Etapa 0 já foi aprovada: o APK de teste roda no celular. **Não comece a Etapa 2:** nada de batalha, economia ou telas novas.

## Regras (além do AGENTS.md)
- O repositório HTML (`D:\Forjaheroes\forja-de-linhagens\forja-de-linhagens`) é **só leitura**. Você pode **executar** os scripts dele com Node, mas não pode alterar, criar nem apagar arquivos lá dentro.
- Não faça commit nem push.
- Nada de addons ou plugins de terceiros no projeto Godot nesta etapa.

## Contexto que você precisa saber
- O jogo HTML carrega os scripts de `src/` na ordem de `src/game.order.json`. Eles definem tudo como **globais** (`const`/`let` no topo), não como módulos.
- Já existe um **simulador sem tela**: `tools/sim/headless.js`. Ele carrega o jogo inteiro num contexto `vm` do Node com um DOM falso e exporta `loadGame()`, que devolve `{ ctx, run, replay }`. Use-o para **ler os dados exatamente como o jogo os enxerga**, em vez de interpretar os arquivos `.js` como texto.
- `tools/verify/list-globals.js` lista os nomes globais de um script.
- O sorteio da partida é a função `rnd()` em `src/core/util.js`: um gerador de 32 bits com semente, iniciado por `rndSeed(s)`. No mesmo arquivo estão `dlog`, `dexp`, `dpow` e `dhyp`, uma matemática determinística feita para dar o mesmo resultado em qualquer aparelho.
- O estado do jogador é o objeto global `P` (`src/core/state.js`). O save em branco sai de `makeBlankP()` (`src/core/save.js`), e saves antigos são mesclados por `mergeP()`.

## Tarefas

### 1. Extração dos dados (`ferramentas/extrair_dados.js`)
Escreva um script Node, dentro de `D:\Forjaheroes\Forjaheroes\ferramentas\`, que:
1. Faça `require` do `headless.js` do repositório HTML pelo caminho absoluto e chame `loadGame()`.
2. Para cada arquivo de `src/data/*.js`, descubra os globais que ele define (com `list-globals.js` ou lógica equivalente) e leia o valor de cada um no contexto do jogo carregado.
3. Grave cada tabela em `D:\Forjaheroes\Forjaheroes\dados\<arquivo>.json`, por exemplo `dados/heroes.json`, `dados/economy.json` e `dados/realms.json`.
4. **Funções não viram JSON.** Vários arquivos de dados têm funções (por exemplo `guides.js`, `quests.js` e `realms.js`). Para cada função encontrada dentro de uma tabela, ou definida no arquivo de dados:
   - não a grave no JSON;
   - registre-a em `dados/FUNCOES_A_PORTAR.md`, com o arquivo de origem, o caminho dentro da tabela (ex.: `QUESTS[3].check`) e o código-fonte da função (via `.toString()`).
5. Inclua também o global `SAVE_VER` e o resultado de `makeBlankP()` (como `dados/save_em_branco.json`).
6. No fim, imprima um resumo: quantas tabelas, quantas entradas em cada uma e quantas funções ficaram para portar.

Tem de ser possível rodar de novo a qualquer momento:

```powershell
node ferramentas\extrair_dados.js
```

### 2. Carregador de dados (`logica/dados.gd`, autoload `Dados`)
- Carrega todos os `dados/*.json` na inicialização e expõe cada tabela por nome (ex.: `Dados.tabela("heroes")`).
- Se uma tabela ou chave faltar, avisa no console e devolve um valor padrão, como `safeEntry` faz no JS. Não deixe o jogo quebrar.

### 3. Gerador com semente e matemática determinística (`logica/aleatorio.gd`)
- Porte **exatamente** `rndSeed`, `rnd`, `dlog`, `dexp`, `dpow` e `dhyp` de `src/core/util.js`.
- **Cuidado com inteiros:**
  - Inteiros no GDScript têm 64 bits. Os do JS, em operações de bit, têm 32.
  - Emule `|0`, `>>>`, `^` e `Math.imul` com máscaras (`& 0xFFFFFFFF`) e conversão para inteiro de 32 bits com sinal onde o JS faz isso.
  - O retorno de `rnd()` é `uint32 / 4294967296.0`, um float.
- Não use `randf()`, `randi()`, `pow()`, `exp()` nem `log()` do Godot na lógica. Use estas funções.

### 4. Estado e save local (`logica/estado.gd`, autoload `Estado`)
- `Estado.p` é um `Dictionary` com a mesma forma do `P` do JS, criado a partir de `dados/save_em_branco.json`.
- Porte `mergeP` de `src/core/state.js` para carregar saves com segurança.
- Salvar e carregar em `user://save.json`, com um backup do save anterior antes de sobrescrever.
- Ainda sem Firebase: só o local.

### 5. Testes de paridade (`testes/`)
Crie um executor de testes simples, sem addon, que rode sem tela:

```powershell
& "D:\Ferramentas\Godot\Godot_v4.8-stable_win64_console.exe" --headless --path "D:\Forjaheroes\Forjaheroes" --script res://testes/rodar_testes.gd
```

Ele deve imprimir OK/FALHOU por teste e sair com código diferente de 0 se algo falhar. Testes obrigatórios:

1. **Sorteio:**
   - Um script Node (`ferramentas/gerar_referencias.js`) usa o `headless.js` e grava em `testes/referencias/rnd.json` os 10.000 primeiros valores de `rnd()` para as sementes 0, 1, 111, 333, 777 e -5.
   - Ative o sorteio como o jogo faz: `rndSeed` exige `G` não nulo para usar a semente. Descubra como o `test-replay.js` e o `headless.js` fazem.
   - O Godot tem de reproduzir **todos os valores, idênticos bit a bit**.
2. **Matemática:** a mesma ideia para `dlog`, `dexp`, `dpow` e `dhyp`, com pelo menos 2.000 entradas variadas (incluindo zero, negativos, expoentes inteiros e fracionários, e valores grandes). Os resultados têm de ser idênticos bit a bit.
3. **Dados:** para cada tabela, a contagem de entradas e uma amostra de valores no Godot batem com o JSON extraído. Também confira que `Dados` carrega tudo sem aviso.
4. **Save:**
   - Criar um save em branco, salvar, carregar e comparar: tem de dar igual.
   - Passar pelo `mergeP` do Godot um save JS real e antigo. Gere uns 3 saves de exemplo pelo `headless.js` em situações diferentes e grave em `testes/referencias/`. O resultado tem de bater com o `mergeP` do JS rodado no `headless.js`.

### 6. Regras novas no `AGENTS.md`
Acrescente uma seção **"Armadilhas JS → GDScript"** com pelo menos:
- `7/2` é `3.5` no JS e **`3`** no GDScript se os dois forem `int`. Na lógica portada, force float (`7/2.0` ou `float(a)/b`) sempre que o JS dividir.
- O `%` e o `fmod` têm diferenças com números negativos e floats.
- Operações de bit em 32 bits (como acima).
- `Math.floor`, `Math.round` (no JS, arredonda .5 para cima, inclusive em negativos) × `floor`, `round` (o Godot arredonda .5 para longe do zero).
- `undefined`/`null`/`0`/`""` como "falso" no JS × verificação explícita no GDScript.
- Igualdade e ordem de iteração de `Dictionary`.
- Como rodar os testes e o extrator.

## Ao terminar, responda com
- A lista de tabelas extraídas, com a contagem de entradas de cada uma.
- Quantas funções ficaram em `FUNCOES_A_PORTAR.md` e de quais arquivos.
- A saída completa do executor de testes.
- Qualquer diferença entre JS e Godot que você não conseguiu eliminar, explicada. **Não ajuste a referência para o teste passar.**
- O que exigiu decisão sua.
