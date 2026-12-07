# Plano: poder vem da coleção, não do nível do jogador ("Maestria")

Status: **aprovado e implementado na main** (07/12/2026). Decisões do Thiago: sem retroativo (as contas serão zeradas no lançamento), números da §1 como ponto de partida, backup em `backup-pre-maestria`. Resultados no GDD §6.

## 0. Como é hoje (levantado no código)

| Fonte de poder | Onde | Efeito |
|---|---|---|
| **Nível do jogador** | `dmgBonus()` em `src/core/save.js:123`, usado em `src/battle/field.js:52` (vida) e `:145` (dano) | **+4% de dano E de vida por nível, sem teto.** Nível 22 = +84%; nível 43 = +168% (×2,68). É a maior fonte de poder de uma conta veterana. Vale também no PvP (o PvP só nivela o nível dos heróis). |
| Nível do jogador (desbloqueios) | `FUSE_LV={2:1,3:3,4:6,5:6}` | fusão nível 3 no nível 3; nível 4 e Deuses no nível 6 |
| **Evolução do herói** | `heroLvfOf` em `src/meta/progress.js:108` | ×1,12 por nível até o 10 (nível 1→10 = ×2,77), depois +6%/nível. Os fundidos herdam a média dos pais. Raridade da carta-base soma níveis (`RAR_LV_OFF`). |
| **Raridade da versão fundida** | `RAR[r].m` | C 1 · R 1,12 · E 1,25 · L 1,4 · S 1,89 (dentro da partida) |
| **Arquiteto** | `ARCH_LV` (`src/data/architects.js`) | +6% de poder por nível na habilidade, marcos 4/7/10 |
| **Grimório** | `schLegDone` em `src/meta/progress.js:114` | **o único bônus de coleção:** se TODAS as fusões de uma escola foram achadas em Lendário ou Supremo, os heróis dessa escola dão +5% de dano. Achar versões Comum/Rara/Épica não dá nada (só pontos de ranking e conquistas com gemas). |
| **Deuses** | `areGodsUnlocked` (`src/data/realms.js:65`) | liberados pelo Reino 6 (ou por já ter achado um). Descobrir um Deus não dá bônus fora do campo. |

Conclusão: hoje, jogar muito (XP de conta) dá mais poder do que evoluir heróis ou completar o Grimório. É o contrário do que o jogo quer.

## 1. Proposta

### 1.1 Nível do jogador: só recompensa, zero poder
- `dmgBonus()` passa a valer 0 (a função fica, para não quebrar textos).
- Os textos "Dano +X%" na home, no perfil e no fim de fase saem. No lugar: a recompensa do próximo nível.
- `FUSE_LV` continua: o nível do jogador ainda libera fusões nível 3 e 4 (portão do iniciante).
- **Recompensa por nível** (`PLV_REWARD` em `src/data/economy.js`, proposta a validar no econ-sim):
  - todo nível: 10 gemas;
  - a cada 5 níveis: Baú de Prata;
  - a cada 10: Baú de Ouro.
- **Contas que já passaram de níveis: decisão do Thiago.**
  - **(a)** Sem retroativo: começa a valer do nível atual. Recomendado, porque não despeja gemas nos veteranos.
  - **(b)** Retroativo com teto.

### 1.2 Maestria do herói (por fundido, 5 versões C/R/E/L/S)
- Cada versão descoberta em `P.foundR[id]` dá **+3% de vida e dano** àquele herói fundido.
- Com as 5 versões, ele ganha **"Domínio": +10% extra**. Total: +25%, mais um selo dourado na carta do Grimório.
- O incentivo é o que o Thiago descreveu: jogar com carta Comum mesmo tendo a Lendária, para achar a versão Comum de uma fusão nível 4.
- O bônus vale para aquele fundido em qualquer raridade em que ele sair na partida.

### 1.3 Afinidade de escola
- Vem da % das versões da escola descobertas: todos os fundidos da escola × 5 raridades.
- Faixas: **25% → +4%**, **50% → +8%**, **75% → +12%** e **100% → +18%** de vida e dano para os heróis da escola (base e fundidos).
- Substitui o `schLegDone` (+5%). A conquista "Mestre das Escolas" continua.
- Aparece no Grimório, com uma barra por escola e a próxima faixa.

### 1.4 Deus da escola
- Descobrir o Deus de uma escola dá **+6% de vida e dano** aos heróis daquela escola, permanente.
- O Panteão completo (8 Deuses) dá **+5% a todos**.

### 1.5 Arquitetos
- Sem mudança nos números (o nível do Arquiteto já pesa).
- Opcional: ter os 8 Arquitetos no nível 10 dá um título, sem poder.

### 1.6 Teto e conta
- **Veterano completo:** ×1,25 (maestria) × 1,18 (afinidade) × 1,06 (Deus) × 1,05 (Panteão) ≈ **×1,64** sobre a evolução dos heróis.
- **Conta do Thiago hoje:** ×2,68 só do nível do jogador.
- O veterano perde poder bruto se nada mais mudar. Por isso a etapa 3 recalibra a campanha para **"jogador sem bônus de nível"**: os inimigos ficam mais fracos na mesma proporção em que o bônus some.
  - Quem tem coleção e heróis evoluídos passa com folga.
  - O iniciante (nível baixo, sem coleção) sente a mesma dificuldade de hoje ou um pouco mais.
- Os números finais saem da simulação; os percentuais acima são o ponto de partida.

## 2. O que muda no código

| Arquivo | Mudança |
|---|---|
| `src/data/mastery.js` (novo, no `game.order.json` depois de `heroes.js`) | tabelas `MAST={ver:0.03, full:0.10}`, `AFFIN=[[0.25,0.04],[0.5,0.08],[0.75,0.12],[1,0.18]]`, `GODB={sch:0.06, all:0.05}`, `PLV_REWARD` |
| `src/meta/progress.js` | `heroMastMul(id)`, `schAffin(s)` e `godSchMul(s)`, calculados a partir de `P.foundR`/`P.found` |
| `src/battle/field.js` | trocar `(1+dmgBonus())` e `schLegDone?1.05` pelo multiplicador de coleção. O multiplicador é **congelado no início da partida** (`G.colMul[cls]`), para a partida ser repetível. |
| `src/battle/pvp.js` | **PvP sem bônus de coleção**, nivelado como os heróis. Bônus de conta não pode decidir PvP. |
| `src/core/save.js` | `dmgBonus=()=>0`. Recompensa por nível em `finish.js` (`plvlReward`). |
| `src/core/state.js` | `P.plvRew` (último nível já pago). **`SAVE_VER` 10→11** com migração: `plvRew = nível atual` na opção (a). Regra no `mergeP`: maior valor. |
| `src/ui/grimoire.js`, `cards.js`, `home.js`, `profile.js`, `finish.js` | selo de Domínio; barra de afinidade por escola; textos de recompensa por nível no lugar de "Dano +X%" |
| `tools/bot/bot.js` | campo `col` no job (`"zero"`, `"meio"`, `"cheio"`) que preenche `P.foundR`/`P.found` antes da partida |
| `tools/econ-sim.js` | modelar a coleção ao longo do tempo (cartas → versões) e as gemas/baús por nível |
| GDD | §5/§6 (poder), §7 (economia), §13 |

## 3. Etapas

1. **Simulação antes de codar a interface:** sistema de cálculo + bot com perfis de coleção. Medir o antes e depois da campanha para três contas.
   - **Iniciante:** nível do jogador baixo, coleção zero, heróis no nível 1 a 4.
   - **Médio:** coleção 40%, heróis no nível 5 a 7.
   - **Veterano:** coleção 90%, Deuses, heróis no nível 10.
2. **Recalibrar a campanha** (`REALM_MULT`) para metas por perfil:
   - **Iniciante:** R1 ~70% e chefe do R2 difícil. Precisa evoluir e fazer desafios para avançar.
   - **Médio:** passa R3–R4 com esforço.
   - **Veterano:** passa tudo com folga (≥90% nos chefes).
   - Fenda, Escalada e Caça medidos antes e depois.
3. **Save v11 + recompensas por nível + econ-sim** (gemas e baús por nível; impacto na economia reportado).
4. **Interface** (Grimório com maestria e afinidade, textos).
5. **GDD + verificação:** test-replay 8/8, smoke e `verify`.

## 4. Riscos
- **Veteranos ficam mais fracos no Infinito, na Escalada e no ranking.** O ranking por ondas da Fenda deixa de ser comparável com o antigo. Sugestão: começar uma temporada nova da Escalada junto.
- **PvP:** hoje o nível do jogador vaza para o PvP; a proposta corrige isso.
- **Bot:** o perfil de 8 heróis não serve para medir (perde por vazamento). As metas usam o bot principal (12 heróis). Antes de medir o iniciante, vale melhorar o bot para cobrir todas as colunas.
- **Save:** só um campo novo. Os bônus são calculados do que o save já tem (`foundR`, `found`), então ninguém perde progresso.

## 5. Ideias para continuidade (fora deste plano)
- **Campanha estendida:** Reinos 7+ e modo "Pesadelo" dos reinos 1–6, que exige maestria e afinidade.
- **Despertar dos Deuses:** já está nas pendências do GDD.
- **PvP sério:** com nivelamento total, a coleção não conta e só a habilidade decide.
