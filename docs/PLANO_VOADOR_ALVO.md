# Plano — Atirador caça voador (09/12/2026)

## Contexto e decisões do Thiago
- Voador chegando à muralha é **erro do jogador**: a resposta é ter Atirador, Mago ou herói que acerte voador (alados como Paladino Alado e Valquíria).
- **Só o Atirador** (papel de combate `A`, incluindo lacaios `torreta`, `querubim` e `falcao`) mira primeiro em voador.
- Vale **todo o raio**: um voador em qualquer faixa de alcance (a própria coluna e as vizinhas) vem antes de qualquer inimigo de chão. Entre voadores, primeiro o da própria coluna, depois o mais perto da muralha.
- **Sai a regra da Etapa 2**: Vanguarda comum (nível 1–3, sem asas) não acerta mais o voador parado na muralha. Continuam acertando:
  - os alados (`WINGED`), na coluna inteira;
  - a Vanguarda de nível 4, na faixa da muralha da própria coluna, com dano cheio.
- Mago e Suporte não mudam: continuam no inimigo mais perto da muralha.

## Mudanças

### 1. Prioridade do Atirador (`src/battle/combat.js`, `findTarget`, linha ~466)
Hoje a função percorre as faixas por `prio` (0 = própria coluna, 1 = vizinhas, 2 = muralha) e devolve o inimigo de maior `y`.

Passo novo, só quando o papel for `A`:
- Calcular o papel da mesma forma que `reachCells` (linha 434): para lacaio, `torreta`/`querubim`/`falcao` são `A`; para herói, `C[u.cls].role`.
- Antes do laço atual, fazer o mesmo laço `p=0..2` considerando **apenas** `e.fly`. Se achar, devolver esse alvo.
- Se não houver voador ao alcance, seguir o laço atual sem mudança.
- Desempate igual ao de hoje: maior `e.y`, iterando `G.enemies` na ordem (determinístico, sem `rnd()`).

**Exceção:** o Assassino Fantasma (`FROLE.fantasma.hunt`, `targetC` em `src/battle/abilities-c.js:127`) continua caçando chefe/herói/brutamontes antes. A caça dele é a identidade do herói. Se não achar presa, cai em `findTarget` e ganha a prioridade de voador.

### 2. Regra da muralha (`src/battle/combat.js`, `reachCells` linhas 446–449, e `impact` linha 321)
- Linha 448: a faixa `wallFly` passa a existir **só para Vanguarda de nível ≥ 4** não alada:
  ```js
  else if(t4)bands.push({col:c0,yMin:WALLY-0.6,yMax:WALLY+0.1,strictMin:false,strictMax:false,hitsFly:true,onlyFly:true,wallFly:true,prio:2});
  ```
- Linha 321: apagar a linha do `BAL.vFlyWallMul`, que só valia para nível < 4.
- `src/data/combat.js:7-8`: apagar `BAL.vFlyWallMul` e o comentário.
- Grep por `vFlyWallMul` em `src/` e `tools/`: não pode sobrar uso.

### 3. Textos
- GDD linha 24: reescrever a regra. Atirador mira primeiro em voador no raio; só a Vanguarda nível 4 acerta o voador parado na muralha (dano cheio); alados acertam na coluna inteira; Vanguarda comum não acerta voador.
- GDD linha 493: atualizar o item "Voador que ninguém acerta". Agora a resposta é do jogador (Atirador/Mago/alado), e o aviso "Sem antiaéreo" existe para isso.
- Aviso "Sem antiaéreo" (`src/ui/heroes.js:288`) e montador (`src/ui/autodeck.js:42`): **não mudam**, porque já tratavam a Vanguarda comum como sem antiaéreo.
- Descrição do papel Atirador, se existir texto de papel no Grimório ou no tutorial (grep por "Atirador" em `src/ui/` e `src/services/tutorial.js`): acrescentar "mira primeiro em voadores".

## Riscos
- O Atirador deixa a horda de chão passar enquanto houver voador ao alcance. É a troca pedida; medir quanto a muralha perde no bot.
- Sem a regra da muralha, o deck sem antiaéreo volta a perder muitas vidas para voador. É o pretendido; o aviso do deck já existe.
- Isto mexe na lógica de batalha: o teste de replay precisa continuar 8/8. Partidas PvP gravadas antes desta versão não se repetem nesta (o mesmo acontece em toda mudança de combate).

## Como testar
1. `node --check src/battle/combat.js src/data/combat.js` e `npm run build`.
2. `npm run preview` e `PW_CHANNEL=msedge GAME_URL=http://127.0.0.1:8765/index.html node tools/sim/test-replay.js`: 8/8 iguais.
3. `node tools/verify/smoke.js http://127.0.0.1:8765/index.html <pasta>`: 0 falhas.
4. Bot `DET=1`, mesmos jobs da Etapa 1 (`tools/baseline/out/jobs-campanha.json` com N dobrado, e `jobs-pares.json`).
   - Comparar com `tools/baseline/out/voador_etapa5.json` e com a campanha depois do montador (09/12: R2s10 70%, R4s10 60%, R5s10 75%, R6s10 78%, Fenda 20,0 ondas).
   - Reportar por job: vitória, onda média, `flyLost` e muralha restante (`wallLeft`).
   - Nos pares, os decks só de Vanguarda (FF, GG, TT etc.) devem perder mais vidas para voador; os decks com Atirador devem perder menos.
5. Benchmark de nível 4 (`node tools/baseline/make-jobs-t4.js`): a Vanguarda nível 4 continua dentro de ±15% da média.

**Sem ajuste de números neste plano.** Se a vitória ficar fora da meta do GDD (~70/58/47/38/30/24% do reino 1 ao 6), isso entra na revisão de dificuldade dos reinos, que é um plano separado.
