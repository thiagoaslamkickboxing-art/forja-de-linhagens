# Plano: Arquitetos, barreira com vida e papéis de utilidade nas fusões

Status: **rascunho para o Thiago revisar**. Nada foi implementado.

## Objetivo
1. **Tirar as 4 ações fixas do jogador:** Meteoro, Grito de Guerra (escudo), Reagrupar (cura) e Rajada (raio). No lugar entra **uma habilidade do Arquiteto** (o jogador).
2. **Arquitetos:** são colecionáveis e evoluíveis, com uma aba própria. Cada deck tem um campo de Arquiteto que **não ocupa vaga de herói**. Para começar, 1 Arquiteto por escola (8).
3. **Barreira de pedra:** deixa de sumir por tempo. Passa a ter vida, e o inimigo travado bate nela até quebrar.
4. **Fusões de nível 2, 3 e 4:** ganham papéis que não são de ataque (cura, escudo, catalisador, controle, utilidade), com efeito grande na partida.

---

## 0. Premissas frágeis e decisões que dependem de você

| # | Ponto | Por que importa | Minha recomendação |
|---|---|---|---|
| 1 | **Sem a Reagrupar, a cura passa a vir só dos heróis.** | Decks sem suporte vão perder mais. Isso é o objetivo, mas muda a vitória por reino. | Fazer junto com a parte 4 (suportes nas fusões) e o Arquiteto de Luz. Medir a vitória por reino com o bot antes e depois. |
| 2 | **O Meteoro não precisa sumir de vez.** | Ele vira a habilidade do **Arquiteto de Fogo**. Quem gosta continua usando, e o tutorial tem um ponto de partida. | Meteoro = Arquiteto de Fogo. Escudo, cura e rajada viram habilidades de outros Arquitetos (tabela da seção 2). |
| 3 | **Como liberar os Arquitetos.** | Se custar gemas, mexe na economia. | Fogo grátis desde o início; os outros liberam junto com a escola (`REALM_UNLOCK`), sem custo. O gasto fica na evolução. Arquitetos novos no futuro, por evento ou gemas. |
| 4 | **Com o que evoluir.** | Moeda nova = economia nova, com baú, econ-sim e saves. | Moedas + **XP do Arquiteto** ganho nas partidas em que ele está equipado. Sem moeda nova. Níveis 1–10. |
| 5 | **A passiva de escola pode virar "obrigação".** | Se o Arquiteto de Fogo der +20% aos heróis de Fogo, o Arquiteto vira só "o da escola do deck" e a escolha perde a graça. | Passiva pequena e **não ligada à escola**. A diferença vem da ativa. Alternativa: passiva de escola com teto baixo (+8% no nível 10). |
| 6 | **Save.** | Os Arquitetos exigem campos novos em `P`. | `SAVE_VER` **9 → 10**, com migração e regra no `mergeP`. Nível por Arquiteto = maior valor entre os aparelhos. |
| 7 | **PvP e replay.** | A habilidade precisa ser repetível. O teste de replay grava um cenário com meteoro. | Ação nova `act({t:"arch",x,y})`. Os cenários do `test-replay` com meteoro serão regravados. |
| 8 | **Barreira com vida pode ficar permanente.** | Totem (a cada 10 s) + Guardião da Montanha (a cada 12 s) renovando a vida = coluna que nunca abre. | A renovação só reconstrói **se a barreira foi quebrada**; não cura uma barreira de pé. Sem duração fixa; some no fim da onda. |
| 9 | **Antigravity.** | O plano visual/Passe estava com ele. | Confirmar que não há tarefa aberta antes de eu começar a editar. |

---

## 1. Remover Meteoro e ordens

**O que sai:**
- **Meteoro:** sai como regra geral; volta como Arquiteto de Fogo.
- **Botões `oG`/`oR`/`oH`** (`index.html:256-258`, `src/ui/hud.js:39`).
- **Lógica:** `order()` em `src/battle/combat.js:249`, `cdG/cdR/cdH/gritoT/rajadaT` em `step.js:7` e o multiplicador da Rajada em `field.js:144`.

**O que se adapta:**

| Onde | Hoje | Depois |
|---|---|---|
| `bSpell` (HUD) | anel de mana do Meteoro | botão do Arquiteto: retrato + anel de carga |
| `G.mana` | enche com abates e tempo; 100 = Meteoro | mesma carga; o custo vem do Arquiteto |
| `cast()` | Meteoro fixo | `archCast(x,y)` chama a habilidade do Arquiteto equipado |
| `replay.js` | `cast` | `arch` (mantém `cast` como apelido para replays antigos) |
| `pvp.js` (bot adversário) | meteoro + ordens | IA usa a habilidade do Arquiteto dele |
| Desafios `noMeteor` / `fastNoMet` | bloqueiam o Meteoro | `noArch`: bloqueiam o Arquiteto (mesmos desafios) |
| Missão "Lance 3 meteoros" | `track("spells")` | "Use o Arquiteto 3 vezes" (mesmo contador) |
| Conquista `a_met` "Chuva de Fogo" | meteoros | "Mão do Arquiteto": usos do Arquiteto (mesmo `P.st.spells`) |
| Conquista `a_ord` "Voz de Comando" | ordens | "Mestre Arquiteto": soma dos níveis dos Arquitetos. Faixas já resgatadas ficam |
| Tutorial | passo do Meteoro | passo do Arquiteto (Fogo = o mesmo Meteoro, muda só o texto) |
| `tools/econ-sim.js` e bot | — | conferir se algum job usa meteoro/ordem |

---

## 2. Arquitetos

### 2.1 Regras
- **Equipado:** 1 Arquiteto por deck (`P.decks[i].arch`). Ele não entra no campo, não funde e não ocupa vaga.
- **Ativa:** usa a carga de 100. Alguns Arquitetos pedem toque no campo (alvo); outros são globais.
- **Passiva:** pequena, sempre ligada durante a partida.
- **Níveis 1–10:**
  - cada nível aumenta a força da ativa (cerca de +6% por nível) e libera marcos nos níveis 4, 7 e 10 (efeito extra);
  - a força **não** depende do nível do jogador (`dmgBonus`), para não somar dois bônus.
- **Evolução:** XP do Arquiteto (vitória 30, derrota 10; só com ele equipado) + moedas no mesmo custo dos heróis comuns (`UPG`).
- **PvP/Escalada:** os dois lados levam Arquiteto, **cada um no nível que o jogador evoluiu** (decisão do Thiago: evoluir é a recompensa; sem nivelamento).

### 2.2 Os 8 Arquitetos (proposta; números a calibrar no bot)

| Escola | Nome | Ativa (carga 100) | Marcos 4 / 7 / 10 | Passiva |
|---|---|---|---|---|
| F | **Arquiteto da Brasa** | **Meteoro**: o mesmo de hoje (área 1,4, queima e stun) | 4: deixa poça de Magma · 7: raio 1,7 · 10: segundo meteoro menor | abates com queimadura dão +1 de carga |
| G | **Arquiteta do Gelo** | **Inverno Súbito**: congela os inimigos de 2 colunas (stun 1,5 s + lentidão 50% 3 s) | 4: Estilhaçar garantido · 7: 3 colunas · 10: chefes também param 1 s | lentidão dura +15% |
| L | **Arquiteto da Aurora** | **Santuário** (ex-Reagrupar + Grito): cura 30%, levanta os abatidos (1×/onda) e −40% de dano sofrido por 4 s | 4: cura 40% · 7: limpa status · 10: segundo reviver por onda | cura dos heróis +10% (dentro do `HEAL_CAP_PER_SEC`) |
| N | **Arquiteta do Bosque** | **Raízes Antigas**: prende a área tocada (raio 1,6, stun 1,2 s) e aplica 3 de veneno | 4: invocados ganham +30% PV na onda · 7: raio 2,0 · 10: as raízes curam aliados próximos | invocados +15% PV *(ver nota 1)* |
| R | **Arquiteto da Tempestade** | **Sobrecarga** (ex-Rajada): heróis atacam 2× mais rápido por 4 s + 1 raio em cadeia (5 alvos) | 4: 5 s · 7: inclui Vanguarda · 10: cadeia com stun | correntes saltam +1 alvo a cada 10 ataques |
| S | **Arquiteta das Sombras** | **Noite Sem Lua**: Marca + Umbra em todos os inimigos por 4 s e executa comuns abaixo de 12% | 4: 15% · 7: abates durante o efeito dão ouro · 10: chefes abaixo de 6% | abates explodem 3% do PV máx. |
| T | **Arquiteto da Montanha** | **Bastião**: ergue Barreira de pedra **com vida** em todas as colunas (vida = 3× um inimigo comum da onda) | 4: barreiras aplicam Fratura em quem bate · 7: +50% vida · 10: ao quebrar, tremor (stun 0,8 s) | heróis da primeira fileira sofrem −6% de dano |
| W | **Arquiteta dos Ventos** | **Vendaval**: empurra todos 1,2 fileira para trás e faz levitar 1,5 s | 4: voadores levam +40% de dano por 4 s · 7: empurrão 1,6 · 10: o vendaval também derruba projéteis/curas inimigas | 6% de esquiva para todos |

*Nota 1: a ideia de invocados que duram mais de uma onda foi descartada, porque quebra a regra atual (somem no fim da onda).*

**Ajustes feitos na etapa 3 (bot `DET=1`, valores em `src/data/architects.js`):**
- **Ativas que eram só utilidade perdiam muito para o Meteoro**, então ganharam dano:
  - **Santuário:** a luz fere e aplica Lumen nos inimigos a até 2,5 fileiras da linha; o −40% de dano dura 6 s (não 4).
  - **Noite Sem Lua:** fere todos (0,45× o PV de um comum) e executa abaixo de 20% (25% no marco 4), em vez de 12%/15%.
  - **Bastião:** tremor com Fratura (0,9×) nos inimigos de chão; a barreira tem 2× o PV de um inimigo comum, em vez de 3×.
  - **Raízes:** raio 1,8 (2,2 no marco 7) e mais dano.
- **Passiva do Raio:** virou +5% de velocidade de ataque. A proposta original ("+1 salto a cada 10 ataques") exigiria um contador por herói.
- **Barreira mais próxima** (`BARRIER_CFG.ahead` 1,0 → 0,35): com a vida, o inimigo parado a 1 fileira ficava fora do alcance da Vanguarda e a onda travava.
- **Pendente para a etapa 6:** Terra, Natureza e Raio quase não melhoram do nível 1 para o 10 no bot. No nível 1, a vitória média dos 8 fica entre 40% e 66%.

**Ajustes feitos na etapa 6 (07/12/2026, bot `DET=1`):**
- **Sobrecarga:** velocidade de ataque ×2 → ×1,6. Raio em cadeia 0,7× → 0,4× a vida-base. Passiva +5% → +3%.
  - O dano do raio em cadeia é o que mais pesava: sem ele, a Fenda cai de 18,3 para 14,3 ondas.
  - Fenda, nível 1 / 10: 18,3/18,3 → 17,1/15,3 ondas. Média dos 8 Arquitetos: ~14,9 no nível 1 e ~16,5 no nível 10.
- **Bastião:** vida da barreira 2× → 2,5× um inimigo comum; tremor 0,9× → 1,2×.
- **Santuário:** cura 30% → 35% (40% no marco 4).
- **Fenda por Arquiteto, nível 1 / 10, em ondas:**

  | Arquiteto | F | G | L | N | R | S | T | W |
  |---|---|---|---|---|---|---|---|---|
  | Nível 1 | 15,3 | 13,4 | 13,1 | 13,2 | 17,1 | 16,7 | 14,3 | 14,7 |
  | Nível 10 | 16,8 | 16,8 | 13,7 | 14,2 | 15,3 | 17,7 | 15,4 | 18,8 |

- **Restos:**
  - A Aurora (L) é a mais fraca e quase não cresce com o nível. O bot só a usa com alguém abatido ou abaixo de 50% da vida, então a medida subestima a Aurora.
  - O Raio ainda fica cerca de 15% acima no nível 1.
- **Campanha:** recalibrada junto, com `REALM_MULT` e `BOSS_STAGE` (ver GDD §6).
- **`ARCH_XP`:** mantido.

### 2.3 Save (v10)
- **Campos novos:** `P.arch = {own:{F:{lv:1,xp:0}}, sel:"F"}` e `P.decks[i].arch` (padrão: `P.arch.sel`).
- **Migração v9→v10:**
  - todo save ganha o Arquiteto de Fogo;
  - Arquitetos de escolas já liberadas entram no nível 1.
- **`mergeP`:** `lv`/`xp` pelo maior valor de cada um, `own` por união.
- **Código de deck:** o `FL1-` continua válido. O Arquiteto entra como 3º campo opcional (`nome|ids|arch`); códigos antigos importam sem ele.
- **Feito na etapa 4:**
  - XP por nível em `ARCH_XP.need` (60 → 1100; 4380 XP do 1 ao 10, ~146 vitórias com o mesmo Arquiteto). Valores a revisar na etapa 6.
  - O XP vale em fase, Fenda, desafio e Escalada. Não vale no tutorial, no PvP (que não dá recompensa), com `noArch` nem com Arquiteto forçado.
  - No PvP, cada robô sorteia um Arquiteto no nível do Arquiteto do jogador.
  - A conquista "Mestre Arquiteto" conta os **níveis ganhos** (nível − 1). Sem isso, as faixas sairiam de graça só por ter os 8 no nível 1.

### 2.4 Interface
- **Aba nova:** dentro de **Heróis**, um botão segmentado "Heróis | Arquitetos", para não criar um 7º botão na barra (que já tem 6).
- **Na aba:** cartão grande do Arquiteto (retrato, ativa, passiva, marcos), barra de XP e botão "Evoluir · N moedas".
- **No deck:** um selo do Arquiteto ao lado das 6 vagas, que abre a escolha.
- **Arte:** 8 retratos + 8 ícones de habilidade. Até a arte chegar, o fallback é o brasão da escola (`ico_sch_*`). Prompts entregues numa etapa à parte.

### 2.5 Arquivos
- `src/data/architects.js` (tabela `ARCH`, nova, antes de `src/battle/*` no `game.order.json`).
- `src/battle/architect.js`: `archCast`, as passivas e os marcos.
- `src/ui/architects.js`: aba e seletor.
- Mudam: `combat.js`, `step.js`, `field.js`, `replay.js`, `pvp.js`, `hud.js`, `input.js`, `index.html`, `state.js`, `realms.js` (`SAVE_VER`), `quests.js`, `stages/field` (regras de desafio), `tutorial.js`, `deck-share.js`.

---

## 3. Barreira de pedra com vida

**Hoje:** `BARRIER_CFG={dur:3.0}`. A barreira para o inimigo (`step.js:114`), mas ele **não bate nela**: fica parado até o tempo acabar.

**Proposta:**
- `addBarrier(col, hp, ...)`: a barreira ganha `hp/max` e perde a duração. Ela some ao quebrar ou no fim da onda.
- **Inimigo travado bate na barreira:** em `step.js` (o `strike`), novo caso `canHitBarrier`. O dano é o mesmo `e.dps` que ele daria num herói, e chefe bate ×2. Voadores continuam passando por cima.
- **Vida (editável em `BARRIER_CFG`):**
  - **De herói:** `hpMul × PV máx. do herói que criou`. Ponto de partida: Matriarca 0,8×, Behemoth 1,0×, Guardião da Montanha 0,6×, Totem 0,5×.
  - **Do Deus da Montanha:** 1,5×.
  - **Do Arquiteto da Montanha:** proporcional ao inimigo comum da onda (`hpBase`).
  - **Ossos do Senhor da Cripta:** pouca vida (0,3× o PV do inimigo que morreu).
- **Renovação:** fonte periódica só reconstrói coluna **sem** barreira. Fonte de "ao invocar" troca a existente pela nova só se a nova tiver mais vida.
- **Visual:** barra de vida curta sobre a pedra, 3 estágios de rachadura, som `barrier_hit` e o `barrier_down` atual.
- **Repetível:** só usa `rnd()` e números da lógica. Entra num cenário do `test-replay`.

---

## 4. Papéis de utilidade nas fusões

**Hoje:**
- **Nível 2 e 3:** 39 fusões **não têm habilidade em `ABIL`**: as 21 de nível 2 e as 12 de nível 3 das escolas antigas, mais areia, siroco, gelido, druidaV, obsidiana e sultao. Elas só têm números e efeitos de golpe (`fx`).
- **Nível 4:** tem só 4 suportes (vida, serafim, valqC, colossoOuro) e **nenhum catalisador**.
- **Resultado:** quanto mais alto o nível, mais tudo vira atacante.

**Proposta (cada fusão ganha uma entrada em `ABIL` com papel claro):**

| Papel novo/reforçado | Ideia | Exemplos (heróis que combinam pelo tema) |
|---|---|---|
| **Suporte de cura** | cura de área ou cura forte de um alvo, sempre no `HEAL_CAP_PER_SEC` | Alta Clériga (cura a fileira), Guardiã do Bosque (cura + raízes), Hierofante (reviver 1×/onda) |
| **Suporte de escudo** | escudo em aliados ou −dano | Oráculo de Cristal (escudo no herói mais ferido), Juiz do Trovão (−dano + stun em quem bate) |
| **Catalisador alto** (`AO_FUNDIR` em 3/4) | ao virar ingrediente, dá algo grande ao resultado | Forjador Rúnico (+2 níveis na partida), Mago do Vapor (resultado ganha 2 escolas de reação), Arquimago (resultado sobe 1 raridade) |
| **Controle** | parar, puxar ou desviar a onda sem ser o maior dano | Bruxa da Nevasca (área lenta permanente), Senhor dos Furacões (puxa inimigos para a coluna dele), Rainha do Gelo Eterno (congela a primeira fileira inimiga a cada 8 s) |
| **Utilidade de partida** | muda a economia ou o tempo da onda | Inquisidor Cinzento (inimigos marcados não usam habilidade: cura/rugido), Senhor das Feras (invocados dos aliados +50% PV), Lâmina Relâmpago (abates dão +1 carga do Arquiteto) |
| **Ligação com o Arquiteto** | heróis que mexem na carga do Arquiteto | 2 ou 3 fusões no total, para o Arquiteto não ficar isolado |

**Regras para não desequilibrar:**
- Toda cura passa pelo teto atual (8% PV/s).
- Reviver: no máximo 1 por onda somando todas as fontes (regra já usada pelos Deuses).
- Catalisador de nível 3/4 não acumula consigo mesmo.
- **Benchmark:** `make-jobs-t4.js` e um job novo para nível 2/3 com papéis. Meta: níveis 4 dentro de ±15% da média, como no GDD. Para suporte, a medida é **vitórias do deck**, não o dano próprio.

**Entrega:** uma tabela completa com as 39 fusões + 4 a 6 de nível 4 que viram suporte/catalisador, para você aprovar **antes** de eu programar.

---

## 5. Ordem de execução (cada etapa com commit próprio, sem push)

| Etapa | O que | Depende de | Risco |
|---|---|---|---|
| 1 | **Barreira com vida** (seção 3) | — | baixo; muda Terra |
| 2 | **Tabela das fusões** (seção 4): só o documento, para aprovação | — | nenhum |
| 3 | **Sistema de Arquitetos na batalha**: `ARCH`, `archCast`, HUD, replay, PvP e remoção das ordens. Arquiteto de Fogo equipado por padrão, ainda sem aba | 1 (o de Terra usa a barreira) | alto: mexe na batalha toda |
| 4 | **Save v10 + aba + evolução + deck**; missões, conquistas, desafios, tutorial, código de deck | 3 | alto: save |
| 5 | **Habilidades das fusões** (aprovadas na etapa 2) — feita: `FROLE` + `battle/abilities-c.js` | 2 | médio: balanceamento |
| 6 | **Balanceamento geral no bot** (`DET=1`, antes/depois): vitória por reino, Infinito ~14 ondas, níveis 4 ±15%, Arquitetos entre si — feita: `REALM_MULT`, `BOSS_STAGE` e Arquitetos (ver 2.2 e GDD §6) | 3–5 | — |
| 7 | **GDD:** seção nova "Arquitetos", §11 (mapa), §14 (repetível), versão do save; prompts de arte dos 8 Arquitetos | 6 | — |

## 6. Verificação
- `npm run build`, `node --check` e smoke (`tools/verify/smoke.js`) em cada etapa.
- `test-replay.js`: todos OK, com cenários novos para Arquiteto e barreira.
- **Save v9 carregado:** migra, ganha o Arquiteto de Fogo, sem perda.
- **Duas abas evoluindo o Arquiteto:** o `mergeP` não perde nível.
- **Bot `DET=1`** antes/depois, com os números reportados.
- **PvP contra o bot:** o adversário usa o Arquiteto e a partida se repete no replay.
