# Prompt — Etapa 2b da migração para o Godot: economia, progresso e meta (colar no Antigravity)

---

Você vai fazer a **Etapa 2b: economia, progresso e meta, sem telas**, no projeto Godot `D:\Forjaheroes\Forjaheroes`.

Antes de começar, leia:
- `D:\Forjaheroes\Forjaheroes\AGENTS.md`. Siga tudo, inclusive as armadilhas e a ordenação estável.
- `D:\Forjaheroes\forja-de-linhagens\forja-de-linhagens\docs\PLANO_GODOT.md`.

A Etapa 2a foi aprovada: 14 testes OK, revisados. **Não crie telas** e não comece a Etapa 3.

## Regras (além do AGENTS.md)
- O repositório HTML é **só leitura** e está congelado no commit `e344107`. Você pode executar scripts dele com Node; não pode alterar nada lá.
- Sem commit, sem push e sem addons.
- **Sem rede:** nada de Firebase nesta etapa. Ranking e PvP online são da Etapa 4. Porte só a parte local (cálculos, validações, estado).
- Não ajuste a referência para um teste passar.

## Escopo
Tudo o que **muda o `P` (o jogador) fora da batalha**, ou calcula algo a partir dele:
- **`src/meta/`:**
  - `progress.js` (XP, nível do jogador, evolução de heróis, custos);
  - `altar.js` (baús, timers, bolsa de raridade, pity);
  - `pass.js` (passe, XP diário, recompensas; sem compra real, só o estado `prem`);
  - `citadel.js` (obras, estágios, requisitos, timers e baús);
  - `challenges.js`, `escalada.js` (ligas e temporadas), `stages.js`, `week-school.js` (Escola da Semana) e `codes.js` (resgate de códigos);
  - `ranking.js`: só os cálculos locais, sem rede.
- **Recompensas do fim da batalha** (`src/battle/finish.js`): moedas, XP, estrelas, baús, descobertas, `legCtr` e pity, tudo o que a vitória ou a derrota grava no `P`. Confira se o `_finish` da 2a já aplica isso ao `P`. Se não, complete.
- **Funções de dados restantes** de `dados/FUNCOES_A_PORTAR.md`: `quests.js` (42), `economy.js` (4), `architects.js` (3), `realms.js` (6) e `escalada.js` (1). Os guias (`guides.js`) e a `ui-art.js` ficam para a Etapa 3/5.
- **Lógica escondida em `src/ui/`:** várias ações do jogador (evoluir herói, comprar na loja, abrir baú, montar deck, escolher Arquiteto, coletar missão, iniciar obra) podem ter a regra escrita dentro do arquivo de tela.
  - Faça uma auditoria em `src/ui/*.js` procurando funções que **alteram `P`**.
  - Porte a regra para `logica/`, sem a parte visual.
  - Liste no relatório cada uma, com o arquivo e a função de origem.

Organize em `logica/meta/`, um arquivo por área (ex.: `progresso.gd`, `altar.gd`, `passe.gd`, `cidadela.gd`, `missoes.gd`, `escalada.gd`, `desafios.gd`, `codigos.gd`).

## Relógio e datas (crítico)
O meta depende de data e hora: timers do altar e da cidadela, missões diárias e semanais, `weekId`, Escola da Semana, temporada da Escalada e o dia do passe.
1. Crie um relógio único, `logica/relogio.gd`, com `agora_ms()`. **Toda** a lógica lê a hora por ele, nunca direto do sistema. Os testes podem fixar e avançar a hora.
2. Descubra se o JS calcula dia e semana pela hora **local** do aparelho ou em **UTC**. Procure `getDate`, `getDay`, `getHours`, `getTimezoneOffset`, `getUTC*`, e `toLocale*` usado como chave.
   - O Godot reproduz exatamente o mesmo comportamento.
   - Se depender do fuso, o teste roda com um fuso fixo **e** com pelo menos mais um (ex.: UTC−3 e UTC+9), e o resultado tem de bater nos dois.
3. Relate no fim o que você descobriu: local ou UTC, e onde.

## Testes de paridade
1. **`ferramentas/gerar_meta.js`:** usa o `headless.js` com `Date.now` e `Date` **fixos e controláveis** dentro do contexto `vm`. Executa **roteiros**: sequências de operações reais do jogo, começando de um `P` conhecido, com avanços de relógio entre elas. Grava em `testes/referencias/meta/<roteiro>.json`:
   - o `P` inicial;
   - cada operação (função chamada + argumentos + hora);
   - o `P` completo depois de **cada** operação;
   - o valor devolvido, quando houver.
2. **Roteiros mínimos:**
   - **Jogador novo:** primeiras vitórias de campanha (com o resultado do `finish`), evolução de heróis, montagem de deck, nível do jogador subindo e recompensa de nível.
   - **Altar:** ganhar baús, abrir com timer, acelerar, abrir vários seguidos até acionar o pity e o lendário, e a bolsa de raridade.
   - **Passe:** XP diário até o teto, virada de dia, recompensas grátis e premium (com `prem` ligado direto no estado) e o extra.
   - **Cidadela:** cumprir requisitos, iniciar obra, tentar outra durante a obra (bloqueio), terminar por tempo, pegar o baú e a sequência dos 4 estágios de um prédio.
   - **Missões:** diárias e semanais geradas, progresso, coleta, virada de dia e de semana, e o calendário.
   - **Escalada:** pontos, liga, virada de temporada e recompensa de primeira vez.
   - **Desafios:** diário, semanal, chefe da semana e quebra-cabeça (só o estado; as batalhas em si já são da 2a).
   - **Códigos:** um código válido, o mesmo repetido e um inválido.
   - **Batalha completa ponta a ponta:** pegue 3 das partidas da 2a, rode o `finish` e compare o `P` final.
3. **No `testes/rodar_testes.gd`:** repetir cada roteiro no Godot e comparar o `P` **depois de cada operação**. Se divergir, a mensagem deve dizer o roteiro, o número da operação e o **caminho exato** do campo (ex.: `P.chests.o`).
4. Os 14 testes anteriores continuam passando.

## Também nesta etapa
- **`BOSS` e `BOSS_ORDER`:** na 2a eles foram copiados à mão para `helpers_dados.gd` (no HTML ficam em `src/render/sprites-bg.js`).
  - Inclua-os no `ferramentas/extrair_dados.js`, que passa a ler também esse arquivo, gerando por exemplo `dados/bosses.json`.
  - Leia-os de lá e apague a cópia manual. Dado copiado à mão desalinha sem aviso.
- **Eventos ligados:** acrescente um teste que repete **uma** partida da 2a com `emitir_eventos_ativo = true` e confere que as fotos e o resumo continuam idênticos. Prova que ligar os eventos nas telas não muda a partida.

## Ao terminar, responda com
- Os arquivos criados em `logica/meta/` e o que cada um cobre.
- A lista das regras encontradas em `src/ui/` e portadas, com o arquivo e a função de origem.
- Local × UTC: o que você descobriu e onde.
- Os roteiros: o número de operações de cada um e a saída completa do executor de testes.
- As funções de `FUNCOES_A_PORTAR.md` que ainda restam e por quê.
- Cada divergência que sobrou, com o roteiro, a operação e o campo, e sua hipótese.
- O que exigiu decisão sua.
