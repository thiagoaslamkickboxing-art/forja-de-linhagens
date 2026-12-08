# Prompt para o Antigravity: 28 reações de dupla + Ressonância

Copie tudo abaixo da linha e cole no Antigravity.

---

Leia `CLAUDE.md` e `GDD.md` (§3, §5 e §14) antes de começar. O plano abaixo já foi aprovado pelo dono (Thiago). Implemente **uma etapa por vez**, nesta ordem, com um commit pequeno em português por etapa, na branch `main`. **Não faça push.** Ao fim de cada etapa, pare e me mande o relatório pedido no fim deste texto antes de seguir para a próxima.

## Regras que não podem ser quebradas
1. **Lógica determinística** (CLAUDE.md 8b): na lógica da batalha, sorteio só com `rnd()`; matemática só com `dpow`/`dhyp`/`dexp`/`dlog`. Nada da lógica pode depender de arte, som, `FXQ`, tamanho de tela, data ou relógio. `Math.random` só em efeito visual (`puff`, partículas).
2. **As 9 reações atuais** (Vapor, Praga, Estilhaçar, Eclipse, Prisão, Tornado de Fogo, Nevasca, Magma, Tempestade de Areia) continuam com o mesmo código, a mesma ordem e a mesma pausa `e.reactCd` em `tryReact` (`src/battle/combat.js`). A única mudança nelas é a da Prisão (etapa 2).
3. **Save:** não muda a estrutura de `P`. Tudo o que é novo fica no inimigo ou em `G` (dentro da partida).
4. **Robustez:** nenhum erro em `tick`/`draw` pode parar o laço. Use fallback e `console.warn` uma única vez.
5. **Arte:** toda imagem nova tem fallback (sem a imagem, ficam os anéis `G.arcs`, `puff` e o texto flutuante).
6. **Números:** todos os números deste plano são **estimativas iniciais**. Ficam em tabelas editáveis e são ajustados pelo bot. Não invente resultados: reporte o que o bot medir.
7. **Arquivo novo de código:** inclua em `src/game.order.json` logo depois de `src/battle/combat.js`.
8. Replays gravados antes desta mudança não precisam continuar reproduzindo igual.

## Validação obrigatória em toda etapa
Com o preview no ar (`npm run build` e `npm run preview`, em `http://127.0.0.1:8765`):
1. `npm run build` sem erro e `node --check` em cada arquivo editado.
2. `PW_CHANNEL=msedge GAME_URL=http://127.0.0.1:8765/index.html node tools/sim/test-replay.js`: os **8 cenários** precisam dar OK.
3. `PW_CHANNEL=msedge node tools/verify/smoke.js http://127.0.0.1:8765/index.html <pasta>`: 0 erros no console.
4. Bot com `DET=1` antes e depois, com as mesmas sementes (detalhes em cada etapa).

---

## Etapa 1: contadores (sem mudar a lógica)
- **Contador de reações:** `G.reactN = {}` criado no início da partida; cada reação faz `G.reactN[nome]=(G.reactN[nome]||0)+1` ao disparar. É só contagem, não pode alterar nada.
- **Tempo preso:** por inimigo, medir o maior tempo seguido com `stunT>0`. Guardar o maior da partida em `G.maxStunRun`.
- `tools/bot/bot.js` passa a exportar `reactN` e `maxStunRun` no resultado de cada partida.
- **Arquivo novo `tools/baseline/make-jobs-pares.js`:** gera 28 decks de duas escolas (3 heróis de cada escola, os mais fortes disponíveis da escola, ver `ROSTER` em `src/data/heroes.js`) mais 8 decks de uma escola só (6 heróis). Fases: R2 fase 5 e R4 fase 5, 20 partidas cada, `DET=1`.
- **Teste:** test-replay 8/8 **idêntico** ao de antes (prova de que a lógica não mudou).
- **Linha de base:** rode os jobs e salve em `tools/baseline/out/pares-antes.json`. Relatório: vitória por deck e média de disparos de cada uma das 9 reações por partida, apontando quais dão zero no deck das duas escolas donas.

## Etapa 2: Prisão balanceada
**Problema:** a Prisão paralisa 1,5 s e a pausa `reactCd` é 1 s. Lentidão e paralisia constantes renovam a Prisão para sempre; um Bruto com curandeiro fica parado no alto, sem morrer e sem avançar.

**Correção (em `tryReact`, ramo 5, e na tabela `REACT_CFG` de `src/data/abilities.js`):**
- Campos novos em `REACT_CFG`: `prisaoImmune:5.0` (imunidade, conta a partir do **fim** da paralisia) e `prisaoRepeatWin:15.0`, `prisaoRepeatMul:0.5`.
- Depois de uma Prisão, o inimigo guarda `e.prisImT` (imune à Prisão até a paralisia acabar + 5 s). Com imunidade, o ramo da Prisão **não dispara** (as outras reações seguem normais).
- Segunda Prisão no mesmo inimigo em até 15 s dura metade. Chefe continua com `prisaoBoss` (0,75 s).
- Os contadores de tempo andam em `src/battle/step.js`, junto do `reactCd`.
- **Meta:** `maxStunRun` ≤ 2 s em todas as partidas da linha de base.
- **Relatório:** `maxStunRun` antes/depois e vitória antes/depois nos decks com Gelo (G+T, G+N, G+R).

## Etapa 3: camada de marcas + 19 reações novas
### Como funciona (gatilho "misto")
- As 9 reações atuais continuam por efeito, em `tryReact`.
- **Marca de escola:** todo golpe deixa no **alvo principal** a marca da escola do herói (as 8 escolas: F G L N R S T W). Campos novos no inimigo, por exemplo `e.mk = {F:t, G:t, ...}` com o tempo restante, e `e.mkLast` para saber a ordem. São **separados** de `lumenT`/`umbraT` (que continuam como estão, para o Eclipse).
- **Disparo:** no `impact()` (`src/battle/combat.js`), **só se nenhuma das 9 disparou naquele golpe**, chama `tryPairReact(e, escola, dmg, u)`. Um golpe da escola X num alvo com marca de outra escola Y dispara a reação da dupla XY, se ela estiver ligada na tabela e `e.pairCd<=0`.
- **Mais de uma marca no alvo:** vale a mais recente; empate pela ordem F, G, L, N, R, S, T, W.
- Ao disparar: consome as marcas X e Y, `e.pairCd = REACT_PAIR_CFG.cd`.
- **Pausa separada** (`e.pairCd`), para não roubar disparos das 9 antigas.
- **Sem cadeia:** as reações novas **nunca chamam `tryReact`**. Paralisia e Fratura aplicadas por elas são diretas (sem gerar Prisão/Estilhaçar/Magma).
- Duplas que já têm reação (FG, FN, FT, FW, GR, GT, GW, LS, TW) são ignoradas pela camada nova, **exceto** se a etapa 1 mostrou média zero para ela no deck das duas escolas: nesse caso ela ganha também um gatilho por marca, com o mesmo efeito (a Prisão com a imunidade da etapa 2). Use o campo `fallbackMark` na tabela para ligar isso por dupla.
- O multiplicador de reações atual (`rMult`: ELEMENTAL 4, `frReactAmp`, Deus) vale também para as novas.

### Tabelas em `src/data/abilities.js`
```js
const REACT_PAIR_CFG={markDur:2.5, cd:1.5, splashMarks:false, floatGap:0.4};
const REACT_PAIR={ FL:{on:1,n:"CHAMA SAGRADA",c:"#ffe08a",fx:"chama_sagrada", ...números}, ... };
```
`splashMarks:false` = marca só no alvo principal. `floatGap` = no máximo um texto flutuante por reação a cada 0,4 s (só visual).

### As 19 reações (números iniciais = estimativa)
| Dupla | Nome | Efeito | Contra chefe |
|---|---|---|---|
| FL | Chama Sagrada | 110% no alvo e cura 3% da vida máx. do herói mais próximo (entra no teto de cura `HEAL_CAP_PER_SEC`) | igual |
| FR | Sobrecarga | arco em até 3 inimigos num raio de 1,8, 60% em cada | normal |
| FS | Pira Maldita | alvo condenado 3 s (`e.doomT`); se morrer, explode com 20% da vida máx. dele num raio de 1,0 (a explosão não condena outros) | não explode; recebe 80% na hora |
| GL | Prisma Gélido | 3 raios nos inimigos mais perto da muralha, 50% e lentidão de 25% por 1,5 s | conta como alvo |
| GN | Caçada Boreal | Marca (+25% de dano recebido, `REACT_CFG.markAmp`, efeito que já existe) por 4 s e lentidão de 30% por 2 s | Marca de 2 s |
| GS | Lamento Glacial | o inimigo causa −35% de dano em heróis e barreiras por 3 s (`e.chillT`) | −20% |
| LN | Bênção do Bosque | cura 4% da vida máx. dos heróis na coluna do alvo (entra no teto) | igual |
| LR | Juízo | 150% e paralisia direta de 0,6 s | 0,25 s |
| LT | Bastião | Barreira de pedra na coluna com 20% da vida máx. de quem bateu (`addBarrier`; regra atual de 1 por coluna) | igual |
| LW | Asas da Aurora | empurra o alvo 0,8 fileira para trás | sem empurrão; +20% de dano de Atirador por 2 s |
| NR | Raio Vivo | detona o veneno: dano do veneno × acúmulos × 2 e zera o veneno; sem veneno, 60% | igual |
| NS | Podridão | bloqueio de cura (`noHealT`, já existe) por 5 s num raio de 1,2 e +1 acúmulo de veneno | igual |
| NT | Espinheiro | poça de espinhos na coluna por 3 s: 15% do dano por segundo e lentidão de 30% (reaproveitar `addMagmaPool` com um tipo "espinho") | igual |
| NW | Esporos ao Vento | +1 acúmulo de veneno em todos os inimigos atrás do alvo na mesma coluna; alvo empurrado 0,4 | sem empurrão |
| RS | Execução Elétrica | mata o alvo se estiver abaixo de 18% da vida; senão, 70% e arco de 40% em 1 inimigo | só os 70% |
| RT | Abalo Elétrico | paralisia direta de 0,5 s e Fratura direta num raio de 1,1 | 0,2 s |
| RW | Relâmpago Seco | até 3 voadores em qualquer coluna com 100%; sem voadores, os 2 mais próximos com 50% | normal |
| ST | Ossário | condena o alvo 3 s; se morrer, ergue uma barreira de ossos (já existe, `BARRIER_CFG.bone`) | Fratura de 4 s e 60% |
| SW | Saque do Vento Negro | se o alvo morrer em até 4 s, +3 de ouro | +5 de ouro na hora |

### Onde mexer
- **Arquivo novo `src/battle/reactions-pair.js`** (depois de `combat.js` no `game.order.json`): `pairMark`, `tryPairReact` e as 19 funções.
- `src/battle/combat.js`: `applySchoolMark` passa a chamar `pairMark` para as 8 escolas (a parte lumen/umbra continua idêntica); `impact()` chama `tryPairReact` só no alvo principal e só se nenhuma das 9 disparou.
- `src/battle/step.js`: tempos de marca, `pairCd`, `chillT`, `doomT`; Lamento Glacial aplicado no golpe do inimigo em herói e barreira; morte de inimigo condenado (Pira/Ossário/Saque) num **único ponto**, em ordem determinística.
- Visual: só reuso (`fxReact` com fallback, `puff`, `G.arcs`, sons `re_*` existentes). As imagens novas são ligadas na etapa 5.
- `src/ui/grimoire.js` (linha ~112): a legenda da Tempestade de Areia diz 50%, mas `REACT_CFG2.areiaMiss` é 0,35. Corrigir lendo o valor da tabela.

### Meta e relatório
- Nenhuma das 28 reações com média zero por partida no deck das duas escolas.
- Vitória por reino (jobs da linha de base), Fenda Sem Fim (~14 ondas), `make-jobs-t4` (níveis 4 dentro de ±15% da média), benchmark de heróis e Lendários.
- Relatório em tabela antes/depois, com contagem de cada reação.

## Etapa 4: Ressonância (decks de uma escola só)
- **Quando vale:** só quando os 6 heróis do deck são da mesma escola. Calcule no início da partida e guarde em `G.reso` (letra da escola ou `null`). Com 2 escolas ou mais, nada muda.
- **Tabela `RESONANCE`** em `src/data/abilities.js`, com liga/desliga por escola. Lógica no **arquivo novo `src/battle/resonance.js`** (depois de `reactions-pair.js`).

| Escola | Nome | Efeito (estimativa) |
|---|---|---|
| F | Incêndio | queimadura com o dobro do dano; ao queimar, chance de abrir fogo no chão na coluna do alvo e nas duas vizinhas por 2 s, 10% do dano por segundo; máximo de 6 focos em campo (reaproveitar as poças de Magma) |
| G | Inverno Profundo | lentidão com o dobro da força (teto 80%); na 3ª lentidão em 4 s, congela 1 s (chefe 0,4 s); depois, imunidade de 5 s (mesma regra da Prisão) |
| L | Aurora | curas e bênçãos dos heróis ×2, teto de cura ×1,5; inimigo com lumen recebe +15% de dano |
| N | Floresta Viva | veneno acumula até 10 (hoje 5); inimigo envenenado que morre passa metade do veneno aos vizinhos |
| R | Supercarga | cadeias saltam para o dobro de alvos; chance de paralisia ×1,5 (com a recarga atual) |
| S | Noite Eterna | Fragilizar com o dobro do efeito; execução sobe de 35% para 50% da vida (não vale contra chefe) |
| T | Montanha Viva | Fratura de −40% (hoje −20%); barreiras de pedra com o dobro da vida |
| W | Vendaval | chance de Levitar ×2 (teto 60%); quem levita é empurrado 0,5 fileira para trás (chefe não) |

- **HUD:** selo "Ressonância: <nome>" no começo da partida (usar `img/fx/ico_ressonancia.png` com fallback em texto).
- **Meta:** decks de uma escola com vitória dentro de ±10% da média dos decks de duas escolas, nos reinos 2 a 6. Relatório antes/depois por escola.

## Etapa 5: arte, Grimório e GDD
- **Imagens** (todas em `public/img/fx/`, todas com fallback; se faltar, mantém anéis/partículas/texto e avisa uma vez):
  - marcas, 48 px, desenhadas pequenas sobre o inimigo marcado: `fx_mk_fogo`, `fx_mk_gelo`, `fx_mk_natureza`, `fx_mk_raio`, `fx_mk_terra`, `fx_mk_ar` (Luz e Sombra reaproveitam `fx_st_lumen` e `fx_st_umbra`);
  - status, 48 px: `fx_st_chill`, `fx_st_doom`, `fx_st_noheal`, `fx_st_immune` (imunidade à Prisão);
  - reações, 220 px, aditivas, pelo `fxReact` (registrar em `FXART`, `src/render/fx.js`): `fx_re_chama_sagrada`, `fx_re_sobrecarga`, `fx_re_pira`, `fx_re_prisma`, `fx_re_cacada`, `fx_re_lamento`, `fx_re_bencao`, `fx_re_juizo`, `fx_re_bastiao`, `fx_re_asas`, `fx_re_raio_vivo`, `fx_re_podridao`, `fx_re_espinheiro`, `fx_re_esporos`, `fx_re_execucao`, `fx_re_abalo`, `fx_re_relampago_seco`, `fx_re_ossario`, `fx_re_saque`;
  - ressonâncias, 220 px: `fx_res_incendio`, `fx_res_inverno`, `fx_res_aurora`, `fx_res_floresta`, `fx_res_supercarga`, `fx_res_noite`, `fx_res_montanha`, `fx_res_vendaval`;
  - chão, aditivo: `fx_chao_incendio` (focos do Incêndio), `fx_chao_espinho` (Espinheiro);
  - selo do HUD (não aditivo, já recortado do magenta): `ico_ressonancia`.
  - As imagens aditivas vêm com **fundo preto**; desenhar com `globalCompositeOperation="lighter"` como as `fx_re_*` atuais.
- **Grimório:** legenda com as 28 reações e as 8 Ressonâncias, lendo nomes e números das tabelas.
- **GDD §5:** tabela das 28, regra de pausa separada, marcas só no alvo principal, Prisão com imunidade, Ressonância. Atualizar §11 (mapa: `reactions-pair.js`, `resonance.js`).

---

## Relatório que quero ao fim de cada etapa
1. Arquivos e funções alterados.
2. Resultado do build, `node --check`, test-replay (X/8) e smoke.
3. Bot `DET=1` antes/depois em tabela (vitória e contagem de reações).
4. Números que você ajustou nas tabelas e por quê.
5. Atualização do GDD aplicada ou sugerida.
6. Commit feito (hash), sem push.
