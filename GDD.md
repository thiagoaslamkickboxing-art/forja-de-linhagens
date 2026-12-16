# Forja de Linhagens — Documento de Design (GDD)

> Fonte da verdade do projeto. Atualizar este arquivo sempre que um sistema, número ou fluxo mudar.
> Última revisão: 01/12/2026 (Fase B: escolas Ar e Terra — §3, §4, §5, §6, §7, §11, §13). Antes: 29/11/2026 (modularização). Os números abaixo foram lidos do código (hoje em `src/`); se divergirem, **o código vale** e este documento deve ser corrigido.

---

## 1. Visão geral

- **Gênero:** defesa em colunas (lane defense) com fusão de heróis, coleção e progressão, para celular (PWA).
- **Núcleo:** a horda corrompida pelo **Devorador** (o 9º Arquiteto caído, forma humana rachada e vazia por dentro) desce por 5 colunas em direção à muralha da **Cidadela da Partilha**. O jogador invoca heróis aleatórios do seu deck, posiciona-os numa grade à frente da muralha e **funde heróis do mesmo nível** para criar linhagens novas, cada vez mais fortes, até os **Deuses**. O Abismo não é maligno por natureza; a história completa e as crônicas ficam em `docs/LORE.md`.
- **Gancho:** a surpresa de descobrir o que cada fusão vira (Grimório) e em qual raridade ela sai.
- **Plataforma:** HTML/CSS/JS sem framework, organizado em `src/` e empacotado pelo Vite; publicado como PWA no Cloudflare Workers (só a pasta `dist/`) a partir do GitHub (`main`).
- **Público:** projeto pessoal do autor (Thiago), jogado no Galaxy S25 FE e no PC.

---

## 2. Batalha

- **Campo:** 5 colunas (`LANES=5`); 3 fileiras de formação (`FROWS=3`) à frente da muralha; 6 fileiras de caminho inimigo (`EROWS=6`); perspectiva com `SX/SY`.
- **Inimigos:** descem em fila por coluna; atacam o herói que bloqueia a coluna ou a muralha. Tipos na tabela `ET` (comum, rápido, bruto, blindado, voador, curandeiro, investidor, divisor e enxame) e um chefe por reino.
  - **Exércitos por reino (corrompidos pelo Devorador do Abismo):** cada reino tem arte e nomes próprios (`ENAME_TH` e `enemyArtKey` em `src/render/sprites-bg.js`), sem alterar mecânica nem atributos (`ET`). O Reino 1 (`forest`) usa os goblins/orcs clássicos (`e_<código>.png`); os Reinos 2 a 6 (`swamp`, `sand`, `snow`, `lava`, `abyss`) trazem criaturas nativas corrompidas pelo Devorador do Abismo, carregadas sob demanda (`loadRealmEnemies`, 9 sprites por tema, incluindo a metade do divisor `e_<tema>_s_split.png` marcada por `fromSplit`). No Infinito, o exército troca a cada 5 ondas acompanhando o chefe da vez (`BOSS_ORDER`) e o tema seguinte é pré-carregado uma onda antes da troca. Se uma imagem faltar, usa o fallback dos goblins com um único `console.warn`.
- **Heróis:** têm vida; ao chegar a 0 ficam nocauteados até o fim da onda. Papéis: Vanguarda (V), Atirador (A), Mago (M), Suporte (SUP/SUPP), Armadilheiro (ARM), Invocador (INV), Catalisador (CAT).
  - **Voadores (09/12/2026, `docs/PLANO_VOADOR_ALVO.md`):** voador na muralha é responsabilidade do jogador: o deck precisa de Atirador, Mago ou alado. O **Atirador** (papel `A`, e os lacaios `torreta`/`querubim`/`falcao`) mira **primeiro em voador** em todo o raio (`findTarget` em `src/battle/combat.js`): entre voadores, a própria coluna e depois o mais perto da muralha; sem voador ao alcance, segue a regra normal (mais perto da muralha). O Assassino Fantasma mantém a caça própria (`targetC`). Mago e Suporte não mudam. A **Vanguarda comum** (níveis 1–3, sem asas) não acerta voador; a **Vanguarda nível 4** acerta o voador parado na muralha da própria coluna (`WALLY−0,6..WALLY+0,1`, dano cheio); **Alados** (`WINGED` em `src/data/combat.js`) acertam voadores na própria coluna do topo até a muralha. (`BAL.vFlyWallMul` da Etapa 2 foi removido.) Bot `DET=1`, 40 partidas: R5s10 75 → 65%, R6s10 78 → 60%, R3s10 42 → 55%, R2s10 70 → 78%, Infinito 30,0 → 28,6 ondas, Fenda 20,0 → 19,2; benchmark de nível 4 inalterado.
- **Essência (recurso da batalha; `G.gold` no código):** invocar custa essência; vender devolve parte (`refund`). Ícone `img/hud/ico_essencia.webp` (enquanto ausente, gota cristalina azul-violeta em CSS em `#pGold`, com `warnOnce`). Renomeada de "ouro" em 09/12/2026 (Etapa 3) para não confundir com Moedas (`P.coins`) nem Baú/liga de Ouro.
- **Arquiteto (o jogador):** abates (e o tempo, 1,5/s) enchem a carga até 100; ao completar, o botão usa a habilidade do Arquiteto equipado (os de alvo pedem um toque no campo) e exibe um balão curto visual com a fala dele (`ARCH[k].fala`). Substituiu o Meteoro e as ordens Grito/Rajada/Reagrupar (removidos). Tabela `ARCH` em `src/data/architects.js`, lógica em `src/battle/architect.js`; plano completo em `docs/PLANO_ARQUITETOS.md`.
  - **Os 8:** Brasa F (Meteoro, alvo) · Gelo G (Inverno Súbito: congela 2 colunas, alvo) · Aurora L (Santuário: cura todos, levanta abatidos 1×/onda, −40% de dano por 6 s, luz fere perto da linha) · Bosque N (Raízes: prende e envenena a área, alvo) · Tempestade R (Sobrecarga: ataque 2× por 4 s exceto Vanguarda + raio em 5) · Sombras S (Noite Sem Lua: fere, marca todos e executa comuns < 20%) · Montanha T (Bastião: tremor com Fratura + barreira com vida em todas as colunas) · Ventos W (Vendaval: empurra e faz levitar).
  - **Nível 1–10:** força × (1 + 0,06 × (nível − 1)) e marcos nos níveis 4/7/10 (texto em `ARCH[k].m`); passiva pequena (`ARCH[k].p`). Vale o nível evoluído também no PvP e na Escalada (sem nivelamento).
  - **Escolha:** `spec.arch` > deck ativo (`P.decks[i].arch`, só se possuído) > `P.arch.sel` > Fogo; tutorial sempre Fogo. Desafios `noMeteor`/`fastNoMet` agora bloqueiam o Arquiteto (chaves mantidas).
  - **Posse e evolução (save v10, `P.arch={own:{k:{lv,xp}},sel}`):** Fogo desde o início; os outros com a escola (`REALM_UNLOCK`). XP só para o Arquiteto que jogou: vitória 30, derrota 10 (`ARCH_XP`), em fase, Fenda, desafio e Escalada; não vale no tutorial, no PvP, sem Arquiteto (`noArch`) nem com Arquiteto forçado (`spec.arch`). Evoluir gasta o XP do nível (`ARCH_XP.need`: 60, 120, 200, 300, 420, 560, 720, 900, 1100) + moedas no custo dos heróis (`upGold`).
  - **Interface:** aba Heróis com seletor “Heróis | Arquitetos” (`src/ui/architects.js`): cartão (retrato, ativa, passiva, marcos, Evoluir, Equipar no deck ativo) e grade dos 8. Selo do Arquiteto à esquerda das 6 vagas do deck. Código de deck `FL1-` com 3º campo opcional (`nome|ids|F`).
  - **PvP:** cada robô sorteia um Arquiteto no mesmo nível do Arquiteto do jogador.
- **Preparação entre ondas:** `PREP_TIME={first:20,normal:10,boss:15}` segundos. Botão “Iniciar onda” antecipa e paga `PREP_GOLD_PER_SEC=1` essência por segundo poupado.
  - **Durante a onda:** pode invocar e fundir; **não** pode mudar heróis de lugar.
  - **Na preparação:** pode tudo.
- **Alcance:** ao selecionar ou arrastar um herói, o alcance é desenhado (`reachCells`, a mesma regra do combate).
- **Balão de informações:** some sozinho 2 s após uma fusão (`TIP_AUTOHIDE`).

---

## 3. Escolas, fusão e níveis

- **8 escolas:** F Fogo · G Gelo · L Luz · N Natureza · R Raio · S Sombra · **T Terra** · **W Ar** (Fase B, 01/12/2026). Ar é **W**, não "A" (código do papel Atirador).
- **Chave de receita:** as letras do par em ordem alfabética (F<G<L<N<R<S<T<W): Fogo+Terra = "FT", Ar+Terra = "TW", Ar+Ar = "WW". São 36 duplas.
- **Regra de fusão (Famílias, 09/12/2026):** dois heróis do **mesmo nível**; o resultado é definido pela **dupla de escolas + família** (`RES[nível][dupla] = {fr, di}` em `src/battle/field.js`, exceto Deuses `RES[5]`). Família `fr` (frente) = papel de combate `V`; família `di` (distância) = `A`/`M`/`SUPP`. Em fusão mista, **o herói alvo** (`b` em `fuse(a,b)`) define a família; **Catalisador é coringa** (`CAT+X → família de X`; `CAT+CAT → família do alvo`, desde 13/12/2026: com `→ di`, dois Forjadores viravam distância e a linha de frente do Fogo — e dos outros 5 Catalisadores de frente — parava no nível 2). Especificação completa em `docs/PLANO_FAMILIAS.md`.
- **Níveis:**

| Nível | Quantidade | Origem |
|---|---|---|
| 1 | 62 heróis-base | baús / coleção |
| 2 | 72 (36 duplas × frente/distância) | fusão de dois nível 1 |
| 3 | 32 (16 pares × frente/distância) | fusão de dois nível 2 |
| 4 | 72 (36 duplas × frente/distância) | fusão de dois nível 3 |
| 5 — **Deuses** | 8 (um por escola) | fusão de dois nível 4 **ambos Lendário ou Supremo** |

- **Invocações necessárias numa partida:** nível 4 = 8 · nível 5 = 16.
- **Fusão bloqueada pelo nível da conta:** mostra cadeado na prévia e o aviso “Fusão de Nível X libera no nível Y da conta”.

### 3.1 Heróis-base (nível 1) por escola e raridade fixa
| Escola | Comum | Raro | Épico | Lendário |
|---|---|---|---|---|
| F | piro, alquimista | anao, brasa, fornalha | dragonesa, salamandras | arqueiraF |
| G | crio, yeti | lanceira, bardo, besteira | rainha, sentinela | golemante |
| L | cleriga, novica, relicario | cacadora, exorcista, querubins | paladino, arcanjo | serafina |
| N | druida, domadora | elfa, cogumelos | urso, esporeira | ent |
| R | xama, gnoma, contrabandista | monge, grifo, mosqueteira | tempestade, tamboreiro | runas |
| S | ladino, mercador | necro, feiticeira | corvos, lanterna | sombra |
| T | guardiaoP, aprendizT | fundeiro, sapadora | geomante, xamaP | montanha |
| W | mongeV, aprendizV | arqueiraC, aeronauta | sacerdV, falcoeira | djinn |

**Papéis por escola** (`ABIL[id].role`; completos desde 30/11/2026, com no máximo 1 Lendário por escola):

| Escola | V | A | M | SUP | ARM | INV | CAT |
|---|---|---|---|---|---|---|---|
| F | anao, brasa | arqueiraF | dragonesa | fornalha | alquimista | salamandras | piro |
| G | lanceira, sentinela | besteira | rainha | bardo | yeti | golemante | crio |
| L | arcanjo, paladino | cacadora | serafina | cleriga, novica | exorcista | querubins | relicario |
| N | urso | elfa | druida | ent | cogumelos | domadora | esporeira |
| R | monge, grifo | mosqueteira | xama, tempestade | tamboreiro | runas | gnoma | contrabandista |
| S | sombra | corvos | feiticeira | lanterna | ladino | necro | mercador |
| T | guardiaoP | fundeiro | geomante | montanha | sapadora | xamaP | aprendizT |
| W | mongeV | arqueiraC | djinn | sacerdV | aeronauta | falcoeira | aprendizV |

- **Os 14 de Ar e Terra (Fase B, 01/12/2026)** — stats pela média dos nível 1 do mesmo papel e raridade (V Comum: média dos V); arte ainda não existe (fallback procedural):
  - **mongeV:** 15% de esquiva. **aprendizV:** catalisador, +15% de vel. de ataque no resultado (herda e acumula até 30%). **arqueiraC:** flecha atravessa até 2 inimigos atrás do alvo (45%). **aeronauta:** armadilha `mina_vento` (empurra 0,8 + Levitar). **sacerdV:** aura +15% vel. e 10% de esquiva. **falcoeira:** lacaio `falcao` (voador, não bloqueia nem é atingido, ataca o inimigo mais avançado de qualquer coluna, 22% de dano, cadência 0,7, Levitar por chance). **djinn:** ao invocar e a cada 6 ataques, tornado na coluna (100% + Levitar).
  - **guardiaoP:** +30% de vida, provoca a coluna por 3 s ao surgir. **aprendizT:** catalisador, escudo de 25% da vida no resultado. **fundeiro:** Fratura nos golpes (Atirador via `ROLE_OVERRIDE`, arremessa pedras). **sapadora:** armadilha `areia_movedica` (lentidão 50% + Fratura). **geomante:** a cada 4 ataques, terremoto raio 1,3 (110% + stun 0,6 s). **xamaP:** lacaio `totem` (parado, não ataca, provoca a coluna, Barreira de pedra na coluna a cada 10 s). **montanha:** aura de escudo 3% PV/s (no teto de cura) e, ao invocar com inimigos em campo, Barreira em todas as colunas.

- **Os 11 de 30/11/2026:**
  - **fornalha:** aura `auraBurn`, que dá aos adjacentes 18% de chance de queimar.
  - **salamandras:** lacaio salamandra.
  - **besteira:** Marca, como a cacadora.
  - **exorcista:** armadilha `selo`: área, Lumen e Maldição.
  - **querubins:** lacaio querubim.
  - **relicario, esporeira e contrabandista:** catalisadores; +1 nível na partida, mais cura dos vizinhos, veneno na coluna ou paralisia na coluna, respectivamente.
  - **mosqueteira:** Eco, como o xama.
  - **tamboreiro:** aura.
  - **feiticeira:** rajada ao invocar, como a serafina, mas aplicando Umbra.
- **Arte:** os 11, os lacaios `m_salamandra`/`m_querubim` e a armadilha `fx_arm_selo` têm PNG (recortados com `python tools/recortar.py <entrada> <saída> [altura]`) e estão em `ART`, `MART` e `FXART`. Se um PNG faltar, vale o fallback procedural.
- **Combate vs. função:** o papel de combate (`C[id].role`: alcance e vida) lê primeiro a lista fechada `ROLE_OVERRIDE` (`src/data/combat.js`: `fundeiro`, `valquiria`, `tufao`, `fantasma`, `pegaso` → `A`; `serafim`, `valqC` → `SUPP`) e, para os demais, continua vindo da arma (`roleOf`). Por isso relicario, salamandras e contrabandista lutam corpo a corpo. Papéis de carta ajustados sem alterar o combate: `fenix` (M), `paladino`/`colossoOuro`/`arcanjoV` (V), `valquiria`/`tufao`/`pegaso` (A).

### 3.2 Nível 2 (72 = 36 duplas × frente/distância)
- **Originais (36):** FF forja · FG vapor · FL solar · FN cinzas · FR plasma · FS magma · GG nevasca · GL oraculo · GN boreal · GR lanceiroT · GS espectro · LL altacleriga · LN bosque · LR juiz · LS inquisidor · NN feras · NR atirador · NS podre · RR mongeT · RS lamina · SS ceifador · **Fase B (15):** WW ventania (W) · TT rochedo (T) · TW areia (W) · FW siroco (F) · GW gelido (W) · LW alado (L) · NW druidaV (N) · RW cacadorT (R) · SW sussurro (W) · FT obsidiana (T) · GT permafrost (G) · LT templario (L) · NT raizes (T) · RT sismico (T) · ST cripta (S).
- **Pares de família (36 novos, 09/12/2026; `docs/PLANO_FAMILIAS.md` §4.1–§4.2):** distância (22): artilheira, magoSolar, xamaMagma, besteiraT, carpideira, arautoJ, cacadoraF, pestilente, arqueiroT, facaS, bruxaCrep, arqueiraV, fundibularia, miragem, zarabatana, vidreira, arpoadora, capelao, musgo, ressoadora, necrolatra, arqueiraAlada · frente (14): caldeireiro, lenhador, punhoPlasma, guardaNevasca, laminaCristal, ursoBoreal, cruzada, sentinelaB, carrasco, lanceiroR, dervixe, cavaleiroG (Alado), guardaVento, cavaleiroT (Alado).

### 3.3 Nível 3 (32 = 16 pares × frente/distância)
- **Originais (16):** tita (FF, FS) · fenix (FL) · arquimago (FR, RR) · rainhaE (FG, GG) · valquiria (GL, GN) · furacao (GR, NR) · anciao (LN, NN) · colosso (FN) · hierofante (LL, LR) · eclipse (LS) · lich (NS, SS) · fantasma (GS, RS) · **Fase B:** tufao W (WW, RW, SW, NW) · arcanjoV L (LW, GW, FW; Alado) · guardiaoM T (TT, NT, ST, RT) · sultao T (TW, FT, GT, LT).
- **Pares de família (16 novos, 09/12/2026; §4.3–§4.4):** distância (7): canhoneira, atiradorF, espinheira, arqueiraEcl, profetisaV, balestreira, vizir · frente (9): cavaleiroFenix (Alado), guardiaoArc, cavaleiroE, escudeiraB (Alado), entGuerreiro, campeaoD, cavaleiroLich, espadachimF, guerreiroTufao (Alado).

### 3.4 Nível 4 (72 = 36 duplas × frente/distância)
- **Originais (36):** FF dragao · GG glacial · NN vida · RR trovao (“Senhor do Trovão”) · SS abismo · FG avatar · LL serafim · FL fenixI · FN vulcano · FR supernova · FS inferno · GL valqC · GN mamute · GR leviata · GS banshee · LN arvoreS · LR arcanjoR · LS eclipseL · NR hidra · NS praga · RS ninjaR · **Fase B:** WW roc · TT behemoth · TW farao · FW ifrit · GW wyrm · LW pegaso · NW silfide · RW passaroT · SW ventoNegro · FT senhorObs · GT gigantG · LT colossoOuro · NT tartaruga · RT golemT · ST cripta4.
- **Pares de família (36 novos, 09/12/2026; §4.5–§4.6):** distância (20): dragoaArq, xamaGlacial, arautoAbismo, artilheiroV, bruxaInferno, cacadorMamute, profetaRel, oraculoEcl, shuriken, arqueiraRoc, geomanteAnc, djinnaBrasa, atiradoraTrov, feitVentoNegro, balistaObs, bruxaPermafrost, sacerdOuro, xamaIlha, runistaTrov, senhoraCripta · frente (16): campeaoElem, marteloTrov, paiFloresta, campeaoAurora (Alado), guardaFenix (Alado), cometa, lanceiraCel (Alado), guerreiroLev, cavaleiraBanshee, guardiaoRaiz, hidraGuerra, cavaleiroPraga, guardaFarao, cavaleiroWyrm (Alado), cavaleiroPegaso (Alado), guardaSilfide (Alado).
- **Arte provisória dos 88 novos (`PAIR_OF` em `src/data/heroes.js`):** enquanto a arte própria não chegar (Etapa 6), usam a arte do herói-par com selo pequeno de família (`🛡` frente / `🏹` distância). **Etapa 6 (09/12/2026):** os 88 já têm arte própria (`public/img/<id>_C/R/E/L.png`, registrada em `src/render/art.js`). O selo some sozinho quando o herói tem arte própria (`hasOwnArt`).

### 3.5 Nível 5 — Deuses
| id | Nome | Escola | Duplas de nível 4 que o formam |
|---|---|---|---|
| solD | Deus do Sol | L | LL, FL, LR, LN, LT |
| infernoD | Deus das Chamas | F | FF, FG, FR, FW |
| invernoD | Deusa do Inverno | G | GG, GL, GR, GT |
| gaiaD | Gaia | N | NN, FN, GN, NS, NW |
| trovaoD | Deus da Tempestade | R | RR, NR, RS, RT |
| abismoD | Deus do Abismo | S | SS, FS, GS, LS, ST |
| ventosD | Deusa dos Ventos | W | WW, GW, LW, RW, SW |
| terraD | Deus da Montanha | T | TT, FT, NT, TW |

- 36 duplas: as 21 antigas iguais; as 15 da Fase B acrescentadas. **ventosD:** ao invocar, vendaval global (115% + empurra 1,0 + Levitar); aliados com 15% de esquiva. **terraD:** ao invocar, Barreira em todas as colunas (vida 1,5× a dele) + terremoto global (115% + stun 1 s); aliados com −15% de dano sofrido. Sem vídeo ainda (cai na revelação animada). Teste: `?god=ventosD` e `?god=terraD`.

- Arte única e sem variantes de raridade (exibidos como “Divino”). Máximo de 2 Deuses em campo (`BAL.maxGods`, em `src/data/combat.js`; era 1 até 06/12/2026). As auras globais somam até o teto de `field.js` (velocidade 65%, dano 55%, redução de dano 40%, esquiva 30%); a cura global respeita o teto de cura.
- **Simulação 1 × 2 Deuses** (06/12/2026; bot `DET=1`, 10 partidas por cenário, deck automático nível 7, Deuses colocados no início com `post`; vitória / onda média):
  - Fenda Sem Fim: Sol 19,4 · Inferno 16,7 · Sol+Inferno 17,5 · Abismo+Gaia 22,8 · Sol+Sol 21,3 (nenhuma vitória; ganho de −1,9 a +3,4 ondas).
  - 40 ondas a ×1,6 (teste de estresse): Sol 60%/32,3 · Inferno 50%/29,9 · dois Deuses 90–100%/40.
  - Escalada (900 pontos): 90–100% de vitória em todos os casos (já no teto com 1 Deus).
  - No bot normal, sem Deus forçado, o robô não chega a fundir Deus; o efeito real depende de o jogador montar dois pares de nível 4 Lendário.
- **Surpresa:** no Grimório (seção Panteão), Deuses não descobertos aparecem como silhueta “???”. A prévia de fusão mostra apenas “✦ Fusão Divina ✦”.
- **Sequência ao formar:** pausa → duas almas (cores das escolas) sobem em espiral → vídeo `videos/v_<id>.mp4` → revelação (pilar de luz + nome; “NOVO DEUS DESPERTOU!” na 1ª vez) → retoma.
- **Configuração “Cenas dos Deuses”:** Sempre | Só na primeira vez (padrão) | Desativadas. No Panteão há o botão “Rever cena”.

---

## 4. Raridade

- **Ordem e pontos:** Comum C=1 · Raro R=2 · Épico E=3 · Lendário L=4 · **Supremo S=5**.
- **Heróis-base:** raridade fixa por herói (tabela 3.1).
- **Heróis de fusão:** a raridade é **sorteada** a cada fusão.
  - **Pares de mesma raridade** (regra do piso: nunca caem abaixo dela) — `FUSION_SAME` (% em C, R, E, L, S):
    - C+C 70/25/4/1/0 · R+R 0/60/32/8/0 · E+E 0/0/72/26/2 · L+L 0/0/0/85/15 · S+S 0/0/0/0/100
  - **Pares diferentes**, pela soma de pontos — `FUSION_SUM`:
    - 3: 45/40/12/3/0 · 4: 25/45/24/6/0 · 5: 10/40/40/10/0 · 6: 0/25/55/20/0 · 7: 0/10/55/35/0 · 8: 0/0/35/55/10 · 9: 0/0/0/60/40
- **Garantia de fusão:** `FUSION_PITY_MAX=40` fusões sem Lendário/Supremo garantem Lendário+ na seguinte.
- **Catalisador `mercador`:** +10% de chance de raridade (respeitando o piso).
- **Multiplicador de poder (`RAR[r].m`):** C 1 · R 1,12 · E 1,25 · L 1,4 · S 1,89.
- **Supremo:** sem arte própria. Usa a arte Lendária + aura branco-dourada pulsante, moldura prismática, partículas e o texto “FUSÃO SUPREMA!”.
- **Grimório:** 176 heróis de fusão × 5 raridades = **880 versões** (todas alcançáveis; pares frente/distância lado a lado; eram 88 × 5 = 440 antes das famílias de fusão). `P.bestRar[id]` guarda a melhor raridade obtida. **Lore (`src/data/lore.js`, `LORE[id]`):** só para fundidos (libera no Domínio, 5/5 versões; antes mostra `🔒 Lore: obtenha as 5 versões (n/5)`) e Deuses (libera ao despertar); nível 1 sem lore.
- **Cartas do Grimório** (`src/ui/cards.js`, CSS no fim de `theme.css`): modo padrão “🃏 Cartas” (alterna com “☰ Lista”, salvo em `localStorage.grimMode`). Cada herói é uma carta TCG com moldura por raridade (`public/img/cards/card_<C|R|E|L|S>.webp`, verso `card_back.webp`; Deuses usam `card_D.webp`). Zonas de texto em `CARD_Z` (% da carta), refazer ao trocar uma moldura. Fundidos mostram a melhor raridade e 5 pontos das versões obtidas; tocar abre a carta ampliada com inclinação 3D e abas de raridade (só versões descobertas). Efeitos: R brilho, E pulso violeta, L reflexo dourado, S holográfico + faíscas, Divino raios girando. Não descobertos = verso (“?” ou “🔒 Reino N”).

---

## 5. Habilidades, reações e linhagens

- **Gatilhos (`TRIG`):** AO_INVOCAR · AO_FUNDIR · ULTIMO_SUSPIRO · AURA (adjacentes) · ECO (repete a 50%) · MARCA (+25% dano recebido) · PASSIVA (Fase B: efeito permanente).
- **Status da Fase B (`STATUS_CFG` em `src/data/abilities.js`; lógica `applyLift`/`applyFract` em `src/battle/combat.js`):**
  - **Levitar (`lift`):** chance igual à do stun (0,12 + 0,05 × nível, máx. 0,3) ou forçado por habilidade; o inimigo fica parado 1,0 s (chefe ×0,4, respeita `durMult`) e recebe +25% de dano de Atiradores; recarga de 3,5 s por inimigo (plano: 2,5; ajustado pela simulação); não reaplica em quem levita.
  - **Fratura (`fract`):** sempre aplicada; +20% de dano recebido por 4 s (não acumula, renova); ícone ◆ ocre.
  - **Ar contra voadores:** todo golpe de herói da escola W causa +30% em voadores.
- **Reações da Fase B (`REACT_CFG2`)**, verificadas depois das 5 antigas, com o mesmo cooldown e multiplicador:
  - lift + burn → **TORNADO DE FOGO** (coluna do alvo até 2,5 fileiras: 120% + burn 2; remove o lift)
  - lift + slow → **NEVASCA** (raio 1,4: lentidão 60% por 2,5 s + 60%)
  - fract + burn → **MAGMA** (poça de lava por 3 s: 25% do dano por segundo a quem pisar; remove a fract)
  - lift + fract → **TEMPESTADE DE AREIA** (raio 1,5: cego por 3 s, 35% de errar em herói e muralha (plano: 50%) + 80%)
  - Som e efeito provisórios: os de VAPOR, ESTILHAÇAR, PRAGA e ECLIPSE.
- **Barreira de pedra (`BARRIER_CFG`, `addBarrier`, `hitBarrier`):** muro na coluna, logo à frente da formação (`ahead` 0,35, dentro do alcance da Vanguarda), **com vida**. Inimigos de chão param nela e batem (o mesmo `e.dps` que dariam num herói; chefe ×2) até quebrar; voadores passam. Some ao quebrar ou no fim da onda. No máximo 1 por coluna: a nova só substitui a de pé se tiver mais vida, e as fontes periódicas (totem, guardiaoM) só reconstroem coluna sem barreira. Vida = `BARRIER_CFG.hpMul` × PV máx. de quem criou: montanha 0,8 · behemoth 1,0 · guardiaoM 0,6 · totem do xamaP 1,6 (PV do dono) · terraD 1,5; ossos do cripta4 = 0,3 × PV do inimigo morto. Desenho: barra de vida curta e 3 estágios de rachadura; som `barrier_hit`.
- **Esquiva, escudo e provocação (Fase B):** esquiva própria + aura/global, teto de 50%; escudo de pedra absorve dano, consome o orçamento do teto de cura e tem teto de 30% da vida; quem provoca (tauntT, totem, tartaruga) recebe os golpes da coluna, mas quem bloqueia a passagem continua sendo o herói da frente.
- **Habilidades:** objeto `ABIL` (uma por herói-base; únicas e mais fortes nos níveis 4 e 5).
- **Papéis das fusões (`FROLE` em `src/data/fusion-roles.js`; lógica em `src/battle/abilities-c.js`):** as 39 fusões de nível 2/3 sem `ABIL` ganharam uma função (texto em `docs/FUNCOES_FUSOES.md`): Suporte (cura de fileira/coluna, escudo, reviver), Catalisador (Forjador Rúnico +2 níveis, Mago do Vapor, Arquimago +1 raridade no nível 4, Forjador de Obsidiana com barreira que queima), Controle (zona lenta, congelar, puxar, tempestade de areia, cegueira), Utilidade (marca, carga/ouro por abate, dreno, antiCura, ponte L+S), Invocador (javali, brotos) e golpes especiais nos atacantes. Nível 4: árvore Suprema (só o papel SUP), tartaruga (escudo nos vizinhos), Senhor do Eclipse (Deus nasce com escudo e Arquiteto com carga cheia) e Avatar (alterna elementos, reações +25%). Não usa `ABIL` de propósito: uma entrada em `ABIL` desligaria a cura genérica dos SUPP. O papel mostrado segue `FROLE.tr` > `ABIL.role` > classe (`heroTRole`); `TROLE` ganhou CTRL, UTIL e TANK. Curas e escudos respeitam `HEAL_CAP_PER_SEC`; o Hierofante usa o reviver global da onda (`G.celRev`); a Fênix, o próprio `u.rebirth`. **Brotos** do Arquidruida (`sprout`): o broto em si (um Druida de graça) não é descoberta, mas o resultado de fundi-lo conta normalmente (pity, coleção, Deus, missões e conquistas; mudado em 08/12/2026, antes a linha inteira não contava).
- **Reações elementais — 28 combinações (9 por efeito + 19 por marca de escola, `src/battle/combat.js` e `src/battle/reactions-pair.js`):**
  - **9 reações por efeito** (`tryReact`, pausa própria `e.reactCd = 1,0 s`, `REACT_CFG` e `REACT_CFG2`):
    - **FG — VAPOR:** queimadura + gelo → 150% área, remove burn/slow.
    - **FN — PRAGA:** veneno + fogo → espalha veneno num raio 1,4.
    - **GR — ESTILHAÇAR:** gelo + stun de Raio → próximo golpe crítico ×2.
    - **LS — ECLIPSE:** marcas ocultas *lumen* (L) + *umbra* (S) de 3 s → −30% armadura por 4 s.
    - **GT (G+stun) — PRISÃO:** slow + stun não-Raio → paralisa 1,5 s (chefe 0,75 s); após a Prisão, o inimigo ganha **imunidade à Prisão por `prisaoImmune = 5,0 s`** (contados a partir do fim da paralisia, `e.prisImT`), e uma segunda Prisão em até `prisaoRepeatWin = 15,0 s` dura metade (`prisaoRepeatMul = 0,5`).
    - **FW — TORNADO DE FOGO:** Levitar + fogo → coluna 2,5 fileiras, 120% + burn 2, remove lift.
    - **GW — NEVASCA:** Levitar + gelo → raio 1,4, lentidão 60% por 2,5 s + 60%.
    - **FT — MAGMA:** Fratura + fogo → poça de lava 3 s (25% dano/s), remove fract.
    - **TW — TEMPESTADE DE AREIA:** Levitar + Fratura → raio 1,5, cego 3 s (35% de errar) + 80%.
  - **19 reações por marca de escola** (`tryPairReact`, `REACT_PAIR_CFG` e `REACT_PAIR`):
    - **Regras:** todo golpe deixa no **alvo principal** (`splashMarks: false`) a marca da escola do herói (`e.mk`, duração 2,5 s). Só dispara no alvo principal se nenhuma das 9 reações por efeito disparou naquele golpe. Pausa separada (`e.pairCd = 1,5 s`) para não roubar disparos das 9 antigas. Sem cadeia (nunca chamam `tryReact`). Multiplicador `rMult` (ELEMENTAL 4, Avatar, Deus) vale também para elas.
    - **FL Chama Sagrada** (110% + cura 3% PV herói mais próximo) · **FR Sobrecarga** (arco até 3 alvos raio 1,8, 60%) · **FS Pira Maldita** (condena 3 s; ao morrer explode 20% PV máx. raio 1,0; chefe 80% na hora) · **GL Prisma Gélido** (3 raios nos mais perto da muralha, 50% + lentidão 25% 1,5 s) · **GN Caçada Boreal** (Marca 4 s / chefe 2 s + lentidão 30% 2 s) · **GS Lamento Glacial** (−35% dano inimigo / chefe −20% por 3 s) · **LN Bênção do Bosque** (cura 4% PV dos heróis da coluna) · **LR Juízo** (150% + paralisia direta 0,6 s / chefe 0,25 s) · **LT Bastião** (Barreira de pedra 20% PV de quem bateu) · **LW Asas da Aurora** (empurra 0,8; chefe +20% dano de Atirador 2 s) · **NR Raio Vivo** (detona veneno ×2 ou 60%) · **NS Podridão** (bloqueio de cura 5 s raio 1,2 + 1 veneno) · **NT Espinheiro** (poça de espinhos 3 s, 15%/s + lentidão 30%) · **NW Esporos ao Vento** (+1 veneno atrás na coluna + empurra 0,4) · **RS Execução Elétrica** (mata <18% PV; senão 70% + arco 40%; chefe só 70%) · **RT Abalo Elétrico** (paralisia direta 0,5 s / chefe 0,2 s + Fratura direta raio 1,1) · **RW Relâmpago Seco** (até 3 voadores 100%, ou 2 mais próximos 50%) · **ST Ossário** (condena 3 s → barreira de ossos; chefe Fratura 4 s + 60%) · **SW Saque do Vento Negro** (condena 4 s → +3 ouro; chefe +5 ouro na hora).
- **Ressonância (`RESONANCE` em `src/data/abilities.js`, lógica em `src/battle/resonance.js`):** ativa somente quando os **6 heróis do deck são da mesma escola** (`G.reso`; com 2+ escolas nada muda). Selo `"Ressonância: <nome>"` no início da partida (`img/fx/ico_ressonancia.png`):
  - **F Incêndio** (queimadura ×2; chance de abrir focos de fogo na coluna e vizinhas por 2 s, 10%/s, máx. 6) · **G Inverno Profundo** (lentidão ×2 até 80%; 3ª em 4 s congela 1 s / chefe 0,4 s + imunidade 5 s) · **L Aurora** (curas e bênçãos ×2, teto de cura ×1,5; *lumen* +15% dano) · **N Floresta Viva** (veneno até 10; ao morrer passa metade aos vizinhos) · **R Supercarga** (cadeias ×2 alvos; chance de stun ×1,5) · **S Noite Eterna** (Maldição ×2; execução sobe de 35% para 50% PV, exceto chefe) · **T Montanha Viva** (Fratura −40%; barreiras de pedra ×2 vida) · **W Vendaval** (chance de Levitar ×2 até 60%; quem levita é empurrado 0,5, exceto chefe).
- **Linhagens (`LINEAGES`, limiares 2/3/4 heróis diferentes em campo):**
  - ARCANO: dano mágico; no 4, cadeia +1
  - GUERREIRO: vida; no 4, bloqueio de 15%
  - FERA: velocidade de ataque; no 4, sangramento
  - CELESTIAL: cura; no 4, 1 reviver por onda
  - SOMBRIO: explosão ao morrer; no 4, executa abaixo de 12%
  - ELEMENTAL: duração de status; no 4, reações +50%
- **Limites globais:**
  - Cura total máxima de 8% PV/s por herói (`HEAL_CAP_PER_SEC=0.08`).
  - Máximo de 1 reviver por herói por onda (Fênix Imperial e CELESTIAL 4 não acumulam).
- **Linhagens dos heróis novos:** nenhuma linhagem passa de 22% das tags (maior: GUERREIRO, ~19%). As tags dos fundidos e Deuses da Fase B foram escolhidas na implementação (o plano só trazia as dos heróis-base).
- **Lacaios (INV):** lobo, esqueleto, torreta, broto, golem, salamandra (queima), querubim (atirador; flechas de Luz aplicam Lumen), **falcao** e **totem** (Fase B, sem arte: `MART` com `null` → emoji 🦅/🗿) (`img/m_*.png`, mapa `MART`; sem arte, círculo colorido com símbolo).
  - Só ocupam casa vazia e cedem a casa se o jogador invocar sem espaço.
  - Não podem ser fundidos, movidos nem vendidos.

---

## 6. Progressão

- **Reinos (6 × 10 fases = 60) e desbloqueio de escolas** (`REALM_UNLOCK`, liberado ao vencer o chefe do reino anterior):

| Reino | Tema | Libera |
|---|---|---|
| 1 | Floresta | N + L (inicial) |
| 2 | Pântano | S |
| 3 | Deserto | R + W (Ar) |
| 4 | Neve | G + T (Terra) |
| 5 | Vulcão | F |
| 6 | Abismo | Deuses + Baú Lendário na loja |

- Baús, ofertas e recompensas só sorteiam cartas de escolas liberadas. Saves antigos (`SAVE_VER<3`) migram liberando as escolas das cartas já possuídas.
- **`SAVE_VER=6` (Fase B):** sem campo novo em `P`. Como a liberação sai de `REALM_UNLOCK`, quem já venceu o chefe do Reino 2 carrega com W e quem venceu o do Reino 3 carrega com T. A carta Comum grátis da escola nova só sai para quem vence o chefe depois da atualização.
- **Maestria: o poder vem da coleção, não do nível do jogador** (07/12/2026, `src/data/mastery.js`, funções em `src/meta/progress.js`; plano em `docs/PLANO_MAESTRIA.md`):
  - **Nível do jogador sem poder.** Até 07/12/2026 dava +4% de dano e de vida por nível, sem teto (nível 43 = ×2,68). Hoje `dmgBonus()=0`. Ele só libera fusões (`FUSE_LV`) e dá recompensa ao subir (`PLV_REWARD`): +10 gemas por nível, mais um Baú de Prata a cada 5 níveis e um Baú de Ouro a cada 10. Sem retroativo: `P.plvRew` guarda o último nível pago, e o save v11 migra com o nível atual.
  - **Maestria do herói fundido:** +3% de vida e dano por versão descoberta (C/R/E/L/S em `P.foundR`). Com as 5, "Domínio" dá +10% extra (total +25%).
  - **Afinidade de escola:** % das versões da escola descobertas (fundidos × 5). 25% → +4% · 50% → +8% · 75% → +12% · 100% → +18% para os heróis da escola, base e fundidos. Substitui o antigo +5% de escola completa em Lendário (`schLegDone`, que continua só para a conquista).
  - **Deuses:** descobrir o Deus da escola dá +6% aos heróis dela; os 8 juntos dão +5% a todos.
  - **Como entra na batalha:** os bônus multiplicam vida e dano: (1+maestria) × (1+afinidade) × (1+Deus). São congelados no início da partida (`G.colMul`, repetível); uma versão descoberta no meio só vale na próxima. **PvP: sem bônus de coleção.**
  - Coleção completa ≈ ×1,64 nos fundidos e ×1,31 nos heróis-base.
  - **Compensação nos inimigos:** os inimigos foram divididos pelo bônus que o bot de referência tinha. Campanha: nível 4+3r, ou seja, +24% no R1 até +84% no R6. Fenda (`ENDLESS.hp0/d0`) e Escalada (`ESC_MULT`): ×0,67.
  - **Bot `DET=1`, N=40 (fase 5/10 = média):**

    | Perfil | R1 | R2 | R3 | R4 | R5 | R6 | Fenda | Escalada |
    |---|---|---|---|---|---|---|---|---|
    | Referência (cartas no nível 3+r, sem coleção) | 99 | 51 | 54 | 40 | 31 | 23 | 14,9 | 70% |
    | Iniciante (cartas no nível r) | 94 | 43 | 45 | 26 | 19 | 11 | 13,4 | 70% |
    | Veterano (nível 10, coleção 100%, 8 Deuses) | 100 | 84 | 75 | 73 | 59 | 54 (chefe 25%) | 16,2 | 100% |

    Nos dois primeiros perfis, Fenda e Escalada usam cartas no nível 5 (iniciante, coleção 20%) e no nível 7 (referência, coleção 60%).
  - **Âncora:** a conta antiga do Thiago (nível 43, ×2,68), simulada no bot com os valores anteriores, dá 100 / 86 / 73 / 71 / 65 / 44 (chefe do R6 15%) e Fenda 21,3. O bot vence chefes bem menos que uma pessoa: o Thiago passou o R6 10/10 com a muralha em 94%. Por isso compare perfis entre si, não o número absoluto.
- **Dificuldade:** `BAL={hp:128,g:1.165,d:20.5,dg:1.09,eg:1.35}` + multiplicador por reino `REALM_MULT` (HP e dano: R1 0,48 · R2 0,76 · R3 0,90 · R4 1,13 · R5 1,20 · R6 1,28; Maestria, 07/12/2026: valores da etapa 6 divididos pelo bônus de nível do bot de referência; R3 subiu de 0,56 para 0,90 depois do teste com conta nova, para ficar entre R2 e R4; R5 subiu de 1,05 para 1,20 em 08/12/2026 pelo mesmo motivo, entre R4 e R6). Fase de chefe: `BOSS_STAGE={ramp:1.05,hp:1.65,dps:1.45}` (ramp multiplica a fase inteira; era 1,38).
  - Meta de vitória do bot por reino (média das fases 5 e 10, `tools/baseline/make-jobs.js`): ~70 / 58 / 47 / 38 / 30 / 24%. A dificuldade sobe dentro do reino, e o chefe é a fase mais difícil.
  - 07/12/2026: até esta data o bot media o reino errado (`r` 1..6 em vez de 0..5: o "R1" era o Reino 2, e "R5" e "R6" eram o Reino 6). Recalibrado (bot `DET=1`, N=40): R1 99 · R2 59 · R3 51,5 · R4 39 · R5 31,5 · R6 22,5% (antes, já com o índice certo: 100 / 70 / 47,5 / 50 / 45 / 17,5). O R1 fica fora da meta de propósito: foi calibrado para cartas no nível 1 (chefe 64%; o bot joga com nível 4). Infinito (Fenda) 15,2 ondas; Escalada 70%.
  - A vitória na fase 10 muda aos saltos com o `REALM_MULT` (R2: 1,00 → 60%, 1,056 → 28%). Meça sempre com N ≥ 40.
- **Modos:** campanha (60 fases), Infinito procedural (meta ~14 ondas para o bot), Desafios (diário, semanal, chefe, quebra-cabeças etc.).
- **Curva do Infinito** (`ENDLESS` em `src/data/combat.js`; antes era fixa em `hpBase` e `BAL.eg`, que não é mais usado): vida ×1,35 por onda até a 30 e ×1,16 depois (antes ×1,14 até a 80 e ×1,08 depois); chefe do Infinito com 0,42 da vida-base (antes 0,55). Meta: 2–3 níveis do deck ≈ 1 onda.
  - Bot `DET=1`, deck automático com todas as bases, 24 partidas por nível, só partidas que passam da onda 10 (média): nível 10 → 15 → 20 → 25 → 30 = 18,7 · 20,6 · 22,0 · 24,0 · 26,4 (antes 17,7 · 20,8 · 19,9 · 23,6 · 25,8, com degraus nos chefes 20/25). Teste-padrão `FENDA` (make-jobs.js): 13,2 → 13,7.
  - A sorte pesa: entre os quartis, a mesma força varia ~5 ondas. Uma tentativa sozinha não mostra o efeito de 2–3 níveis.
- **Nível da conta:** XP por partida; libera níveis de fusão.

---

## 7. Economia

- **Moedas (c) e gemas (g)** (recursos fora da batalha; o recurso dentro da batalha é **Essência**, §2). Código de desenvolvedor reutilizável (1000/1000), guardado **só como hash SHA-256**.
- **Baús (`CHESTS`):**

| Baú | Preço | Cartas | Chances C/R/E/L (%) |
|---|---|---|---|
| Madeira | 100 c | 5 | 75 / 22 / 3 / 0 |
| Prata | 300 c | 6 | 54,5 / 34 / 11 / 0,5 (mín. R) |
| Ouro | 180 g | 8 | 42 / 38 / 19,5 / 0,5 (mín. E) |
| Lendário (a partir do Reino 6) | 900 g | 6 | 0 / 0 / 70 / 30 (mín. L) |
| Baú da Escola (`CHESTS.e`) | 500 g (loja, 1/dia) | 8 | 42 / 38 / 19,5 / 0,5 (mín. E), todas da Escola da Semana |

- **Baús especiais na loja (03/12/2026, `src/ui/shop.js`; antes nenhum baú era vendido):** Baú da Escola por 500 gemas, 1 por dia, sempre da Escola da Semana (o jogador não escolhe), abre na hora, não conta na garantia do Ouro. Baú Lendário por `LEG_SHOP.price`=1.000 gemas em `LEG_SHOP.dayChance`=25% dos dias (sorteio por dia), 1 por dia, a partir do Reino 4. Compras de baú pedem 2 toques.
- **Baú Lendário por vitória (03/12/2026):** a partir do Reino `LEG_EARLY_REALM`=4 (antes: Reino 6), cada vitória de campanha tem `LEG_WIN_CHANCE`=0,5% de dar Baú Lendário, e a garantia de 1 a cada `LEG_EVERY`=200 continua.
- **Escola da Semana (03/12/2026, `src/meta/week-school.js`):** toda segunda o jogo sorteia uma escola liberada (de `weekId()`, sem campo novo no save). Heróis dela, base e fundidos, causam `WEEK_SCH.dmg`=+15% de dano e regeneram `WEEK_SCH.regen`=1% da vida/s (dentro do teto de cura), fora do tutorial. **Missão da Escola** (aba Semanais, fora do bônus das 5): vencer 5 fases com 3+ heróis dela no deck dá 1 Baú da Escola dela; progresso em `P.wq.prog["sw_<escola>"]`, resgate em `P.wq.done.sw`. Aviso na aba Heróis.
- **Código de desenvolvedor “renovar loja”** (só o hash em `src/meta/codes.js`, reutilizável): soma 1 em `P.devSeed` (SAVE_VER 7) e zera `P.shop`. A semente da loja, da oferta do dia, do Baú Lendário na loja e da Escola da Semana muda, como se fosse uma semana nova. O progresso das missões não zera.
- **Códigos de desenvolvedor para teste** (só hashes em `src/meta/codes.js`, reutilizáveis, sem campo novo em `P`):
  - "moedas no máximo": moedas e gemas vão a 9.999.999 (`DEV_MAX_CUR`).
  - "tudo liberado": antes guarda uma cópia do save em `localStorage["forja-progresso-v2-backup-dev"]` (só se ainda não existir). Depois: 3 estrelas em todas as fases normais e difíceis, heróis de nível 1 no nível 10, todas as fusões descobertas em todas as raridades, os 8 Deuses e moedas e gemas no máximo.
  - "restaurar save": volta a cópia guardada e recarrega. A cópia fica só no aparelho; com login, a nuvem recebe o save de teste até restaurar. Melhor usar numa conta separada.
- **Efeito no ritmo (`node tools/econ-sim.js 300`, perfil “novo”, mediana; antes = `OLDLEG=1 NOSCH=1`):** 3 Lendários casual 31→28 dias, médio 19→16, intenso 11→10; os 8 Lendários no médio >60→46, intenso 32→27; Baús Lendários abertos em 60 dias: médio 2→5, intenso 5→9. Compras com gemas (Baú da Escola, Baú Lendário) não são modeladas.
- **Lendário novo:** Prata, Ouro e Lendário podem dar um Lendário-base que o jogador ainda não tem (peso `CHEST_NEW_W=2` contra 1 dos que já tem); a Madeira não tem Lendário. Até 02/12/2026 a Prata só repetia Lendários já obtidos. Efeito (`node tools/econ-sim.js 300`, perfil “novo”, mediana): 3 Lendários casual 57→31 dias, médio 24→19, intenso 15→11; os 8 no intenso 51→32; moedas e nível médio praticamente iguais.
- **Garantia de Lendário no Baú de Ouro:** `PITY_FIRST=8` (até o primeiro Lendário), depois `PITY_MAX=20`.
- **Oferta do dia:** 1 carta específica de escola liberada (Lendário 500 g · Épico 150 · Raro 40; até 29/11/2026 eram 350/120).
- **Evolução de carta** (`UPC`, `UPG` em `src/data/economy.js`): cartas `UPC×RAR.k` e moedas por nível 2→10: 25 · 60 · 120 · 210 · 340 · 750 · 1.440 · 2.450 · 3.900 (níveis 7–10 ficaram ×1,5/×2/×2,5/×3 em 30/11/2026; total 9.295 por herói).
- **Evolução sem limite** (06/12/2026, `LV_SOFT=10`, `LV_TAIL={gain:1.06,cardG:1.25,goldG:1.30}`, `upCardsBase`/`upGold` em `src/data/economy.js`; `heroLvfOf` em `src/meta/progress.js`):
  - Até o nível 10, igual a antes (+12% por nível). Do 10 em diante, cada nível dá +6% de dano e de vida; cartas ×1,25 e moedas ×1,30 a cada nível (Comum 10→11: 213 cartas e 5.070 moedas; 14→15: 649 e 18.825). `LV_HARD=999` é só trava contra save corrompido.
  - Baús, loja e Forja Lendária voltaram a dar cartas de heróis no nível 10 ou mais (antes eram excluídos). A conquista "Campeões no Topo" conta heróis no nível 10+.
  - Save: mesma estrutura (`P.heroes[id].lv`), sem novo `SAVE_VER`; o carregador não corta mais em 10. Risco: um aparelho com a versão antiga em cache corta em 10 ao carregar; a mescla com a nuvem fica com o maior nível, então só perde se todos os aparelhos estiverem na versão velha.
  - Econ-sim (`CAP10=1` simula a regra antiga): 60 dias idênticos (ninguém chega ao 10). Um ano (`DAYS=365`, 100 sementes): Comum médio 10,0 → 11,1 (médio) e 10,0 → 12,7 (intenso); a moeda passa a ir também para níveis acima de 10, e o Lendário médio do intenso fica 8,4 → 6,3 (o simulador evolui primeiro o herói de menor nível).
  - Pendente: ranking de prestígio ("a Serafina mais evoluída") só com validação no servidor (ver PvP no §13).
- **Moedas por partida:** `(10×ondas + 30×estrelas) × tipo × difícil`; **fase que já tinha 3 estrelas rende `REPLAY_COIN_MULT=0,5`**. Missões diárias pagam o dobro desde 30/11/2026 (160–300 moedas cada).
- **Metas de moeda (econ-sim, que agora modela cartas, loja de cartas e evolução gulosa):** o saldo deve ficar baixo em todos os perfis (a moeda sempre tem uso). Medido em 30/11/2026, 200 sementes, dia 60: casual 0,7 mil (nível médio 6,7) · médio 1,2 mil (7,6) · intenso 2,1 mil (8,5). Antes: 0,6 mil · 74 mil · 272 mil.
- **Nível efetivo por raridade** (`RAR_LV_OFF={C:0,R:1,E:2,L:3}` em `src/data/heroes.js`, desde 30/11/2026): o poder da carta-base usa `RAR.m × 1,12^(nv−1+offset)`; o nível mostrado não muda e as fusões herdam. Um Lendário nv 2 vale como nv 5 (poder 2,20 ≈ Comum nv 8, 2,21). Antes, o Comum superava o Lendário por mais de um ano (econ-sim). Bot com o deck real de um save (16 partidas): R4s9 12→25%, R5s2 19→38%, R5s5 6→25%, chefes inalterados (0%).
- **Forja Lendária** (`FORGE_L={price:5000,mult:1.5}` em `src/data/economy.js`, aba Loja → Câmbio, aparece após o 1º Lendário): 1 carta de um Lendário-base que o jogador já tem, à escolha, paga em moedas; o preço sobe ×1,5 a cada compra no dia (contador `P.shop.bought.forge`, zera à meia-noite; renovar a loja não zera). Ralo de moedas do fim do jogo e caminho previsível para evoluir Lendários (descobrir novos continua nos baús).
- **Ritmo de longo prazo (econ-sim `DAYS=400`, mediana):** saldo de moedas fica em 5–6 mil no ano todo; nível médio dos Lendários no dia 365: casual 4,9 · médio 7,5 · intenso 9,2 (sem a Forja: 3,8 / 4,9 / 6,3). Ter os 37 heróis (antes dos 11 novos; os 48 levam o mesmo tempo, porque o gargalo são os 6 Lendários): casual ~4,5 meses, médio ~2,5, intenso ~1. Todos no nível 10: mais de 1 ano em qualquer perfil.
- **Gemas grátis:** calendário de 7 dias (75 g + Baú de Ouro), bônus das diárias (5 g/dia), semanais (5 × 20 g), 3 estrelas (+5 g por fase, uma vez), primeiro abate de cada chefe (+15 g), conquistas.
- **Fase B (8 Lendários-base, `node tools/econ-sim.js 300`, 01/12/2026):** 1º Lendário igual (médio 6/8/9 dias); 3 Lendários iguais (médio 21/24/29; intenso 15/15/21); todos os 8 no perfil intenso levam 51 dias (mediana; p10 32), contra 42 para os 6 de antes. `NOWT=1` simula sem Ar/Terra.
- **Metas de ritmo (6 Lendários-base, medido em `node tools/econ-sim.js 300`):** 1º Lendário entre 5 e 16 dias (perfil médio p10/med/p90: 5 / 8 / 9 dias; casual: 7 / 15 / 16; intenso: 3 / 7 / 7); completar todos os 6 Lendários leva ~42 dias no perfil intenso (mediana; p10 23 d) e >60 dias no perfil médio (p10 40 d) e casual.

---

## 8. Deck e coleção

- **Deck de 6 cartas.** 3 decks salvos, filtros (escola, raridade, papel, linhagem), painel de análise (fusões possíveis, linhagens, chance de Lendário) e “Deck automático” (Mais forte | Caçar versões do Grimório | Sinergia).
- **Código de deck** (`src/ui/deck-share.js`, botão “🔗 Código” na barra do deck): gera `FL1-` + base64url(`nome|id,id,...`) do deck ativo (copiar ou enviar) e importa um código para o deck ativo, substituindo-o. Usa ids, não posições, para continuar válido com heróis novos. Heróis que o jogador não tem ficam de fora e são listados.
- **Códigos de resgate:** botão “Códigos” fica em Configurações (abaixo de “Rever tutorial”); `src/ui/tabs.js` o move para lá.
- Cartas sobem de **NV** com duplicatas; a raridade do herói-base não muda.

---

## 9. Conta, PWA e recursos

- **Login:** Firebase Auth (Google + anônimo/convidado com vínculo posterior). Save na nuvem no Firestore, em `saves/{uid}`; localStorage como cache e para jogar offline.
  - Regras do Firestore: cada usuário só lê e escreve o próprio documento.
  - Domínios autorizados (Firebase → Authentication → Settings → Authorized domains): `forja-de-linhagens.thiagoaslamkickboxing.workers.dev`, `localhost` (para `npm run dev`) e, para testar login numa URL de preview do Cloudflare, o domínio exato dessa URL.
- **Fluxo de abertura:** “Toque para começar” → vídeo de abertura (configurável) → login → menu inicial (Jogar, Conta, Configurações, Créditos, Tutorial).
- **Tutorial:** batalha roteirizada até uma prévia do Deus do Sol (não registra no Panteão). Automático em conta nova; “Rever tutorial” em Configurações; teste com `?tutorial=1`. Destaque pelo `COACH` (`src/services/coach.js`); validar com `node tools/verify/tutorial.js <url> <pasta>` (5 tamanhos de tela, joga só nos pontos destacados). Plano de reformulação (batalha curta + guias por sistema): `docs/PLANO_TUTORIAL.md`. **9 passos (10/12/2026):** Cidadela → Invocar → mover para a frente → onda de verdade (3 goblins, até o fim; rede de segurança de 25 s) → fusão nível 2 → Linhagens → Arquiteto (inimigos parados à vista, mira guiada; depois do Meteoro eles avançam numa onda de verdade) → prévia do Deus do Sol (Serafim + Árvore Sagrada Lendários; vídeo → tela do Deus → o Deus varre a horda, faixa "Prévia · Reino 6") → "Uma promessa". Final: "Abrir meu baú" abre o Baú de Madeira na hora (só na 1ª vez; pular também abre). `G.tutFreeze` (só no modo tutorial) para o campo enquanto o jogador lê ou mira; `stepFx` (step.js) mantém os efeitos andando. No app, o botão voltar pergunta "Pular o tutorial?" e o segundo plano não abre a pausa; a pausa (#bMap) some no tutorial (`body.tutOn`). **Narrador (10/12/2026):** Arquiteto da Brasa com 4 poses (`public/img/narr/narr_brasa_{neutro,sorri,aponta,surpreso}.webp`, recortadas da folha 2×2 do Thiago) e falas narradas em `public/audio/tutorial/`: `fala_01`–`08` e `tut_meteoro`/`tut_mira` na batalha; `fala_09`–`18` e `g1_*`…`g8_*`, `u1_*`…`u7_*`, `b_reacoes`, `b_auras` nos guias e dicas. `fala_09` está sem uso: diz que no nível 6 da conta se unem dois heróis de nível 4, mas são dois Nível 3. Faltam gravar: `g1_prep` ("Escolha o deck, depois jogue."), a fala 9 corrigida e a regravação da fala 4 ("Pronto? Comece a onda."). O texto do balão começa pela fala e termina com a instrução. A voz respeita o som desligado e o volume de efeitos, abaixa a música e para ao pular. Tudo no pacote Essencial.
- **Guias do menu (10/12/2026):** 17 guias curtos em `src/data/guides.js` (tabela editável: id, condição, passos), mostrados pela fila de `src/ui/guides.js` com o mesmo `COACH`. Básicos: G1 início (logo depois do tutorial), G2 altar, G3 evoluir, G3b deck, G4 Grimório/Maestria, G5 Arquitetos, G6 missões, G7 Loja e G8 Passe (1ª visita à aba). Por desbloqueio: U1 escola nova, U2a/U2b fusão Nível 3/4 (`FUSE_LV`), U3 Desafios, U4 Escalada, U5 Modo Difícil (1ª vez com 30★ num reino; o botão já abre ao vencer o chefe), U6 Fenda, U7 Deuses.
  - **Regras:** no máximo 1 por entrada na tela inicial; nunca em batalha nem por cima de painel, revelação, vídeo ou resultado; todo guia tem "Pular"; nos passos de toque só o alvo responde (`hole`); se o alvo sumir por ~1,5 s, o passo troca para o botão. No app, o botão voltar pula o guia.
  - **Dicas de batalha:** faixa no topo por 6 s (`#bTip`), uma vez cada, só na campanha: `b_chefe`, `b_voador`, `b_reacoes`, `b_auras`, `b_cedo`. Só leem `G` a cada 0,2 s; não entram na simulação nem na gravação.
  - **Vistos** em `P.gd` (save v12). "Rever dicas" em Configurações zera. `localStorage["forja-guias-off"]="1"` desliga tudo (testes). Validar com `node tools/verify/guides.js <url> <pasta>`.
- **PWA:**
  - `service-worker.js` e `asset-manifest.json` são **gerados no build** (`build/gen-assets.mjs`); não há passo manual.
  - `CACHE_VERSION` muda sozinho a cada build com conteúdo diferente; o SW pré-carrega `index.html`, os scripts/CSS com hash (`assets/`), `img/ui/*`, `img/anim/manifest.js` e o manifest. Molde: `build/service-worker.template.js`.
  - `asset-manifest.json`: hash por arquivo e pacotes Essencial/Completo; “Baixar recursos” em Configurações.
  - Cabeçalhos em `public/_headers` (aplicados pelo Cloudflare): músicas como `audio/mp4` com cache longo; `assets/*` com cache imutável.
- **Áudio:** `src/services/audio-manager.js` (barramentos master/music/sfx/ui).
  - Trilha em `music/*.m4a`: m_titulo, m_menu, m_floresta, m_pantano, m_deserto, m_neve, m_vulcao, m_abismo, m_chefe, j_vitoria, j_derrota.
  - **Efeitos sonoros em arquivo** (`src/services/sfx-files.js`): `public/sfx/<chave>.m4a` (ou .mp3/.ogg/.wav). Se o arquivo existir no asset-manifest, `sfx("<chave>")` toca ele; se faltar ou falhar, toca o som sintetizado de `audio-sfx.js`. Basta colocar o arquivo e rodar o build: não há lista manual. Volume em `SFX_FILE_GAIN` (base 0,5) e `SFX_FILE_VOL` (por chave). O silêncio no começo do arquivo é pulado sozinho (`SFX_OFF`). Se a chave não tiver arquivo próprio, `SFX_ALIAS` aponta para outro (ex.: `fire` → `atk_fire`). Pacote Essencial.
  - Chaves usadas pelo jogo:
    - Interface: `ui_tap` (botão), `ui_tab` (aba), `buy` (compra), `no` (ação negada), `coin` (moedas contando), `star` (estrela no fim da fase), `lvup` (evoluir carta).
    - Baú: `chest_shake` (tremida, 3 a 6 vezes), `chest_open` (abre), `card_flip` (carta comum/rara), `rarity_e`, `rarity_l`, `rarity_s` (revelação por raridade), `discover`, `win`.
    - Batalha: `arrow`, `slash`, `fire`, `ice`, `bolt`, `venom`, `dark`, `holy`, `plain`, `death`, `summon`, `fuse`, `wave`, `clear`, `leak`, `over`, `meteor`, `roar`, `heal`, `legend`, `divine`.
  - Recomendação: curtos (0,1–1,5 s; `chest_open` e `rarity_l` até 2,5 s), sem silêncio no início, mono, m4a/AAC 96–128 kbps.
- **Grimório-livro, baú e pacotinho (08/12/2026, `src/ui/pack-reveal.js`, `src/ui/grim-reveal.js`, `src/ui/chest-reveal.js`, `src/ui/cards.js`, `src/styles/grim.css`):** o **baú não mostra cartas**: treme (toque para abrir; abre sozinho em 5 s), a tampa levanta com luz pela fresta, clarão, **moedas (e gemas, se o baú der) voam da boca do baú até os contadores** no topo e o **pacotinho sai de dentro do baú** e fica na tela (o baú some atrás). O jogador toca, o pacote treme e rasga (a tira de cima voa) e as cartas saem **uma a uma**, grandes, da menos para a mais rara: verso (aura na cor da raridade em Épico+) → toque vira → luz da raridade, nome, raridade, "+N cartas" e selo NOVO! → toque e ela vai para a fileira de baixo (toque numa mini abre a carta). "Pular" vai direto ao resumo (inclusive durante o baú). Cartas vistas no baú contam como vistas. No **Grimório**, "novo" = **fusões** (nível ≥ 2) ainda não vistas; o nível 1 não entra (já foi revelado no baú). Ao abrir o Grimório com fusões novas, roda o mesmo pacotinho ("N fusões novas!") com as barras das escolas no resumo e "Abrir o Grimório". Botão-livro na aba Heróis com "+N". Fitas por escola filtram Cartas e Lista; fusões entram nas fitas das duas escolas. Vistas ficam no aparelho (`forja-grim-seen-v1`): na primeira vez, e sempre que um save da nuvem substitui o local, tudo conta como visto. Sem a arte pintada do baú, volta a abertura antiga. Só visual: não mexe em P nem no combate.
- **Efeitos de interface** (`src/ui/juice.js`, `src/ui/chest-reveal.js`): partículas (`burst`/`burstAt`), clarão (`flash`), contador (`countUp`), vibração (`haptic`), abertura de baú em etapas, estrelas do fim de fase e faíscas ao evoluir. Com “Efeitos: Baixo” ou `prefers-reduced-motion`, volta ao comportamento simples. Só visual: não mexe em P nem no combate.

---

## 10. Arte — padrões e pipeline

- **Estilo:** chibi fantasia, contorno grosso escuro, sombreamento pintado, cores vibrantes.
- **Personagens:** gerar sobre **fundo magenta puro #FF00FF** (aceita JPG).
  - Recorte: chroma key + despill + erodir 1 px + feather 1 px + remover manchas soltas → PNG com transparência.
  - Alturas: heróis 300 px · Deuses 340 px · inimigos 320 px · lacaios 220 px.
- **Nomes de arquivo** (no repositório ficam em `public/img/`; no site, em `img/`):
  - `img/<id>.png` (base, Deuses, inimigos do Reino 1 `e_<código>`, chefes `b_*`)
  - `img/e_<tema>_<código>.png` e `img/e_<tema>_s_split.png` (exércitos dos Reinos 2–6: `tema` em `swamp|sand|snow|lava|abyss`, `código` em `g|r|b|a|f|h|l|s`, 320 px de altura; `swamp` no pacote Essencial e demais no Completo)
  - `img/<id>_<C|R|E|L>.png` (heróis de fusão; o Supremo usa o L)
  - `img/m_*.png` (lacaios)
  - **Spirits em WebP (13/12/2026):** cada spirit de herói tem `<nome>.webp` (q90, ~80% menor) ao lado do PNG. O PNG é o original de edição; o jogo carrega o WebP e cai no PNG se faltar. `public/img/spirits-webp.json` guarda o hash do PNG de origem; o build só publica o WebP em dia (senão refaz). O Estúdio gera o WebP ao salvar; `npm run webp` converte o que faltar (`build/spirits-webp.mjs`). Inimigos, chefes e lacaios continuam só em PNG.
- **Auras de escola e altura (`src/render/aura.js`, 14/12/2026):** todo spirit vem recortado com 300 px de altura, então um goblin sairia do tamanho de um titã. A altura vem de `spS` em `HERO_FX` e segue a **raça do `look`** (padronizado em 16/12/2026, sem `spS` por raridade): goblin 0,86; anão e halfling 0,88; humano, elfo, morto e draconato 1; orc 1,08. Exceções pelo desenho: montarias 1,12 (`grifo`, `ursoBoreal`, `cavaleiroWyrm`, `pegaso`, `cavaleiroPegaso`); titãs, golens, colossos e feras grandes 1,24 (`ent`, `sentinela`, `guardiaoP`, `tita`, `entGuerreiro`, `colosso`, `glacial`, `vulcano`, `mamute`, `leviata`, `hidra`, `roc`, `behemoth`, `wyrm`, `passaroT`, `gigantG`, `colossoOuro`, `tartaruga`, `golemT`, `fenixI`); Imperador Dragão 1,42. Os botões e a régua do Estúdio usam a mesma tabela. O nível ainda soma ao tamanho no jogo (`1,12 + 0,07·(nível−1)`, `scene.js`). **Fundo e chão em toda raridade (16/12/2026):** todo herói tem ao menos um efeito de fundo e um de chão em Comum, Raro, Épico e Lendário; no Comum eles saem com 55% da opacidade e 85% do tamanho, no Raro com 70% e 90%. Herói sem receita recebe o efeito mais comum da sua escola. Os efeitos seguem a escola ou o par da receita e só aparecem no jogo nos heróis de `CLEAN_ART` (arte já sem efeito desenhado). **Lista livre (14/12/2026):** cada herói pode ter até 10 efeitos em `HERO_FX[id].fx` (`{k, p:"b" atrás | "g" chão | "f" frente, s, a, x, y, r giro, m espelhar, h oculto}`), na ordem do desenho; `byRar[C|R|E|L].fx` troca a lista inteira naquela raridade; `front` fica só para as partículas soltas da escola. Receitas antigas (`bg`/`gnd`/`front` fixos) continuam valendo e viram lista quando o herói é aberto e salvo no Estúdio. Em "Chão", um efeito de corpo é deitado em perspectiva nos pés. Na qualidade gráfica baixa só os 3 primeiros efeitos de cada herói são desenhados. Cada efeito de `VIDEO_FX` tem `sch` (escola, `X` = misto) para o filtro da galeria; o importador (`tools/import-fx-videos.mjs`) adivinha pelo nome do arquivo.
- **Efeitos visuais (`FXART`, `img/fx/`):** brilhos gerados sobre **fundo preto** e desenhados em modo aditivo; objetos sólidos (armadilhas, flecha) sobre magenta.
- **Fundos:** `img/fundos/` (batalha por reino 1080×1920, mapas de fases 1080×3840, menus).
- **Animação quadro a quadro:**
  - Vídeo no Flow (“Frames to video”, sprite como quadro inicial, fundo magenta, câmera fixa, sem sombra) salvo em `tools/anim-fonte/` → `tools/anim.ps1` extrai quadros → atlas `public/img/anim/<id>_<walk|atk>.png` + json + `manifest.js`.
  - **Vídeo único de 8 s (preferido):** 0–4,5 s ciclo, 4,5–5,5 s pausa, 5,5–7 s um golpe, 7–8 s parado. `python tools/anim_combo.py [--id <nome>]` lê `tools/anim-fonte/<artKey>.mp4` (herói, ex. `runas.mp4`, `dragao_L.mp4`) ou `e_<chave>.mp4` (inimigo), acha o golpe pelo pico de movimento e o ciclo pelo par de quadros mais parecido antes dele, usa recorte fixo e a mesma escala nos dois estados, e gera `public/img/anim/h_<artKey>_idle|atk.webp` (ou `e_<chave>_walk|atk`) + json (`refH` = altura do personagem no atlas) e regenera `index.json`/`manifest.js`. Prévias GIF em `tools/anim-fonte/preview/` (fora do site). Requer `pip install pillow numpy` (+ `scipy` opcional) e ffmpeg.
  - **Inimigos:** WALK + ATTACK. O dano não depende mais do atlas (§14, `ENEMY_HIT_DELAY`); ao gerar o atlas de um inimigo, copie o atraso até o impacto para a tabela.
  - **Heróis:** IDLE em laço (defasado por herói) + ATTACK disparado quando `u.atkN` muda (`heroAnim()` em `sprites-bg.js`, desenho em `drawUnit`). Só visual: o disparo continua no `step.js`. Sem atlas, usa a arte parada. Atlas por `artKey` (nível 2–4 com arte própria por raridade precisa de vídeo por raridade). Herói com brilho de raridade perde o brilho quando animado (pendente). Primeiro: `runas` (Mestre das Runas).
  - **Enquadramento no Flow:** personagem com ~60% da altura e margem nas laterais; quando o clarão do golpe encosta na borda do vídeo, o extrator suaviza, mas sobra um resto de caixa.
- **Vídeos:**
  - `videos/` (Deuses `v_<id>.mp4`, abertura).
  - Comprimir para 720×1280, 2–4 MB (HandBrake “Fast 720p30”).

### 10.1 Arte de interface

- **Pasta:** arquivos finais em `public/img/ui/` (no site, `img/ui/`); originais brutos ficam fora do build (não vão para `public/`).
- **Regra geral de molduras:** moldura só em **painel, botão de ação e carta**. Ícone nunca ganha moldura própria (aparece solto, grande, com sombra e brilho).
- **Mapa em código:** `UIART` e helper `uiIco(key, cls)` em `src/data/ui-art.js`, com emoji de reserva (`onerror` troca pelo emoji e registra um único `console.warn`). A lista de arquivos presentes em `public/img/ui/` é gerada automaticamente pelo build em `img/ui/manifest.js` (`window.UIART_FILES`, via `build/gen-assets.mjs`) — imagem nova colocada na pasta entra sem editar código.
- **Fundos e recorte (`tools/recortar.py`):**
  - Ícones e molduras: gerar em 1024 px sobre **fundo magenta puro `#FF00FF`** (aceita JPG).
  - Brilhos aditivos (`fx_ui_*`): gerar sobre **fundo preto puro**, sem recorte (`--aditivo`), desenhados em modo aditivo.
  - Banners/versos (`pas_banner_*`, `pas_verso_*`): imagem cheia, sem fundo magenta.
  - Recorte em lote: `python tools/recortar.py --lote <pasta>` (usa `--moldura` automático para `frm_*`, `btn_*`, `pas_premio_*` apagando o magenta interno, e `--aditivo` para `fx_ui_*`).
- **Tamanhos finais:**
  - Ícones (`ico_*`): **128 px** (lado maior).
  - Molduras pequenas (`frm_nav*`, `frm_nivel*`): **256 px** (lado maior).
  - Molduras 9-slice e botões (`frm_*`, `btn_*`): **512 px** (lado maior), com `border-image-slice` registrado em `UIART` (padrões medidos: `frm_painel` `58 58 58 58`, `btn_ouro` `38 40 38 40`, `frm_card_L` `44 40 44 40`).
  - Arte do Passe (`pas_banner_*`): **1080 px** de largura.
- **Convenção de nomes:**
  - `ico_*` — ícones da barra, topo, escolas (`ico_sch_<escola>`), raridades (`ico_rar_<C..D>`), desafios, ligas, conquistas, missões e configurações.
  - `frm_*` e `btn_*` — molduras 9-slice de painéis, modais, títulos, cartas (`frm_card_<C..D>`), barra de navegação, selos de nível e botões (`btn_ouro`, `btn_pedra`, `btn_rubi`).
  - `fx_ui_*` — texturas/brilhos aditivos de interface (metal derretido, brilho radial, holo).
  - `pas_*` — artes exclusivas do Passe da Forja (banner, selo, nós da trilha, corrente, cadeado, check, pedestais e verso de carta da temporada).
  - `grim_*` — Grimório: `grim_livro` / `grim_livro_brilho` (botão da aba Heróis, 256 px; o aceso aparece com cartas novas), `grim_aberto` (fundo do painel, JPG 1280 px), `grim_fita` (fita branca com anel vazio, tingida pela cor da escola em CSS; o brasão `ico_sch_*` vai no anel), `grim_silhueta` (carta não descoberta), `grim_selo_nova`.
  - `pack_*` e `carta_verso` — pacotinho de cartas (`pack_fechado`, `pack_aberto`, `pack_topo` que voa ao rasgar) e verso das cartas do leque, 360 px de altura.
  - `bau_<m|p|o|l|e>_<fechado|aberto>` — baús pintados da abertura (320 px de largura). Sem a arte fechada usa a aberta escurecida; sem nenhuma, o baú desenhado por `drawChest`. O anel do Baú da Escola recebe o brasão (posição em `grim.css`, `.lsCrest`, medida nas artes: fechado 65,6%×44,5%, aberto 65%×49%).
  - `fx_rev_*` — brilhos da revelação (feixe, raios, aro, fagulhas, lendário, supremo, rasgo, escola): JPG 384 px sobre preto, desenhados com `mix-blend-mode: screen` e tingidos na cor da raridade/escola (`grimFx` em `src/ui/grim-reveal.js`).
  - Originais brutos em `arte_ui_bruta/grimorio_baus/` (fora do git); `tools/recortar.py --lote` aceita os prefixos `bau_`, `pack_`, `carta_`, `grim_`, `fx_rev_`.
  - **Animações recortadas de vídeo** (`public/img/anim/ui/<chave>.webp` + `window.UI_ANIM_META` em `img/anim/ui/manifest.js`, gerados por `python tools/ui_anim.py <video> <chave> [--add] [--loop] [--ini s] [--fim s] [--h px] [--fps n] [--max n]`): objeto sobre magenta (recortado) ou luz sobre preto (`--add`; o preto é limpo no recorte e o jogo converte brilho em transparência ao carregar, sem depender de `mix-blend-mode`, que falha dentro de transform/3D). Chaves usadas por `pack-reveal.js`: `bau_<t>_abrir`, `pack_tremer`, `pack_rasgar`, `carta_sair`, `carta_girar` (objetos) e `fx_bau_explosao`, `fx_moedas`, `fx_pack_abrir`, `fx_carta_rara/epica/lendaria`, `fx_aura_loop` (luz, tingida na cor da raridade). As luzes (7) vieram de vídeo (Flow, Omni 1.2 Flash 360p 3 s). Os **objetos são quadro a quadro gerados das artes paradas** por `python tools/ui_frames.py` (sem vídeo): `bau_<m|p|o|l|e>_abrir` (23 quadros, 20 fps) e `pack_rasgar` (19); o manifesto guarda `box` (onde a arte parada está no quadro — o jogo encaixa sem pulo) e `hit` (quadro do clarão — som, partículas e moedas saem nele, presos ao quadro e não ao relógio). Atlas ainda não baixado na hora do toque → usa a versão montada. `window.PR_SLOW=8` deixa tudo 8× mais lento para capturas de tela. **Sem o atlas**, a animação é montada com as imagens paradas: tampa recortada da imagem fechada (junta em `PR_HINGE`) + fresta de luz → troca pela aberta; pacote = `pack_aberto` + `pack_topo` voando. Vídeos brutos em `arte_ui_bruta/animacoes/` (fora do git); prompts em `docs/PROMPT_ANIM_BAU_PACOTE.md`.

### 10.2 HUD de batalha "dourado heroico" (06/12/2026)

- **Artes:** `public/img/hud/` (`wall_0..3`, `bar_top_*`/`bar_bot_*` em 3 fatias L/M/C/R, `round`, `pill`, `ico_*`, `fx_fire/smoke/chips/sparkle`), recortadas de 4 folhas magenta 2048 px (`tools/hud/fonte/`) por `python tools/hud/cut_hud.py`. A regra de chave usa a razão B/R para não apagar rubis.
- **Código:** `src/render/hud-art.js` (`HUDA`, `drawWallArt`, `wallBgArt`, `wallHitVis`, `hudBars`, `hudIcons`, `hudWaveBtn`). Quando as 27 artes carregam, o `<html>` recebe a classe `hudArt` e o CSS (fim de `theme.css`) troca molduras e ícones. Se alguma falhar, fica o visual antigo (muralha cinza + barra "Muralha X%"), com um único `console.warn`.
- **Muralha em 5 trechos (só visual):** altura `wh = min(fh·0,62; cw/1,75)` (antes `fh·0,34`; o campo inimigo encolhe ~4% e os heróis não mudam). Cada golpe na muralha soma o dano em `G.wallSeg.d[coluna]` (`step.js`, fora da lógica e do replay). Estado do trecho por dano/(vida máx./5): <0,2 inteiro, <0,55 rachado (fumaça), <1 danificado, ≥1 ruína (fogo). Se a muralha for curada, o dano visual cai na mesma proporção. Trechos ímpares são espelhados. A vida continua uma só (`G.lives`), mostrada no topo com o coração de rubi.

---

## 14. Partida repetível e PvP (etapa 2a, 06/12/2026)

Objetivo: o servidor repetir a partida a partir da semente e das ações e chegar no mesmo resultado (base do ranking e do duelo assíncrono; ver §13 PvP).

- **Passo fixo:** `STEP_DT=1/60` em `src/core/loop.js`. O tempo real acumula (×`G.speed`) e a batalha avança em passos fixos; no máximo `STEP_MAX=8` passos por quadro (aparelho muito lento desacelera em vez de travar). `G.stepN` conta os passos dados (pausa não conta). Em 60 Hz a sensação não muda.
- **Sorteio da partida:** `rnd()` em `src/core/util.js`, semeado em `fresh()` com `G.seed` (`rndSeed`). Uma semente explícita em `startPhase({...,seed})` atravessa `normSpec`. Os 64 `Math.random` de `src/battle/` viraram `rnd()`, exceto os só visuais (`puff`, `mote`, partículas, decalques, texto "errou"), que continuam em `Math.random` porque dependem da qualidade gráfica. A rolagem de raridade da fusão (`data/heroes.js`) também usa `rnd()`.
- **Matemática determinística:** `Math.pow/exp/log/sin/cos/atan2/cbrt` diferem no último dígito entre motores (medido: ~10% das chamadas entre Chrome 153 e Node 22; `sqrt` e `hypot` iguais). A lógica usa `dpow`, `dexp`, `dlog`, `dhyp` (só + − × ÷ e `Math.sqrt`, exatos pela IEEE 754); erro relativo máximo vs `Math.pow`: 2,1×10⁻¹⁵. Trocados: 42 `Math.hypot` e 8 `Math.pow` em `src/battle/`, o `pow` da força dos heróis (`data/heroes.js`) e o `heroLvfOf` (`meta/progress.js`).
- **Golpe do inimigo desacoplado da animação** (pendência antiga do §13, resolvida): `ENEMY_HIT_DELAY={g:0.25}` em `src/data/combat.js`. O golpe começa com `acd=1`, e o dano sai depois do atraso do tipo (`e.strikeT`); voltar a andar cancela. `animSt/animT` agora são só visuais. O valor de `g` é o que o atlas dava (frame 3 a 12 qps), então quem já tinha a animação carregada não sente diferença. Ao animar outro inimigo, copiar o atraso do json para a tabela.
- **Gravação:** `src/battle/replay.js`. Toda ação do jogador passa por `act({t})`: `sum` (invocar), `wave` (antecipar onda), `arch` (habilidade do Arquiteto, x/y arredondados a 0,001; `cast` é o apelido antigo; `ord` virou nulo), `sell`, `mv`, `fz`, `sw` (heróis pela casa coluna/linha). `G.rec={v:REC_V, seed, spec, ctx:{p:cópia de P, ws:Escola da Semana}, a:[{s:passo,...}]}`. Partida retomada (`snap`) não grava. `recResult()` resume o fim (passos, onda, vidas, abates, invocações, heróis em campo); `recCheck()` é o marco de depuração.
- **Repetidor sem tela:** `tools/sim/headless.js` carrega os arquivos de `src/game.order.json` num `vm` do Node com DOM "de mentira" e repete a gravação (`node tools/sim/headless.js gravacao.json`). Custo medido aqui: ~45 µs por passo (partida de 25.502 passos = 1,1 s; carregar o jogo, 26 ms). Uma partida de ~100 mil passos levaria ~4,5 s (estimativa).
- **Teste:** `tools/sim/test-replay.js` (comando no CLAUDE.md 8b).
- **Validação (06/12/2026):** 6 cenários gravados no Chrome e repetidos no Node, todos idênticos (campanha R3s5 e R5s10, Fenda com Ar/Terra, Fenda com Deuses, Escalada, difícil R2s8); partida no laço real em tempo real a 2× com toques em momentos aleatórios, idêntica; a mesma partida rodada duas vezes sem o modo `DET`, idêntica (16/16).
- **Equilíbrio:** a troca do sorteio muda quais partidas acontecem, não as chances. Bot `DET=1`, versão anterior × nova: R4s5 81→72% (64 partidas) e 70→73% (96); R6s5 45→50%; Fenda dentro da variação. R4s10 deu 0,2 a 0,8 onda abaixo em 3 de 4 amostras, com vitórias iguais (5–8%): possível efeito pequeno nessa fase de chefe.
- **Bot:** `tools/bot/bot.js` ressemeia `rnd` com a semente do job (`rndSeed`).
- **Regras para código novo:** ver CLAUDE.md item 8b. Uma quebra da regra faz o servidor recusar partidas legítimas.
- **Próximo (2b):** função no Firebase que recebe a gravação, repete e grava o ranking; enviar só o necessário de `P` (deck, níveis, pity, descobertas), não o save inteiro; nivelar níveis no PvP.

## 15. PvP de teste local (06/12/2026)

Para avaliar os modos antes do servidor. `src/battle/pvp.js`; liga com um código de desenvolvedor (só hash em `meta/codes.js`), que grava `localStorage["forja-pvp-teste-on"]`. Com ele ligado, tocar na Fenda Sem Fim abre o menu (Corrida, Duelo ou Fenda normal). Nada vai para o save; histórico do teste em `localStorage["forja-pvp-teste"]`.
- **Robôs com o motor real:** cada robô tem seu próprio `G`, estado do sorteio (`MRNG_S`) e cópia de `P`, e roda `step()` o mesmo número de passos que o jogador (`pvpTick`, chamado pelo laço). Enquanto roda, som, interface, recompensas, missões, vídeo de Deus e `finish` ficam silenciados (`pvpMute`). Política parecida com a do `tools/bot/bot.js`, em 3 níveis (`PVP_SKILL`).
- **Nível nivelado:** `fresh()` com `spec.pvp` usa `fixedLv=PVP.lv` (10) mais `RAR_LV_OFF` da raridade, para todos.
- **Corrida da semana:** semente da semana (`pvpWeekSeed`), você + 5 robôs (fácil, médio ×2, difícil ×2) ao vivo; painel com a posição. Quando você cai, os robôs restantes terminam em fatias de 14 ms e sai o ranking final. Teste: robôs chegaram à onda 5 (fácil), 9–12 (médio) e 17–18 (difícil).
- **Duelo:** você e 1 robô. A cada `PVP.sendEvery=5` abates próprios (monstros recebidos não contam: `G.pvpSentK`), um monstro (`r`; cada 4º, `b`) vai para o outro, com 70% da vida da onda de quem recebe, contorno vermelho e ⚔. Os envios recebidos numa onda chegam no começo da próxima (liberar na hora prendia o jogador numa onda sem fim). Perde quem cair primeiro. Troféus de teste: +30 / −20.
- **Não é o PvP final:** no servidor, a Corrida compara com gravações e o Duelo será contra a gravação de outro jogador (os seus envios irão para o próximo adversário). A conferência (§14) continua valendo: `pvp.js` não muda a lógica, só roda várias partidas lado a lado.

## 16. Ranking (06/12/2026)

Aba "🏆 Ranking" no perfil (`src/meta/ranking.js`; abas em `src/ui/profile.js`), com botão ⟳ (intervalo mínimo de 30 s) e três listas lidas do Firestore (top 50 + a sua posição por contagem):
- **Carta:** o herói base de maior nível mostrado (`heroShowLv`, já com a raridade) de cada jogador; um seletor mostra o ranking de um herói específico (`lv.<id>`).
- **Fenda:** `P.best`.
- **Grimório:** soma dos níveis dos heróis base + 2 por versão de fusão descoberta (cada raridade em `P.foundR`) + 10 por Deus (`RANK.grim`).
- **Publicação:** coleção `rankings/{uid}` com só `uid, nick, v, best, topId, topLv, grim, lv, updatedAt`. Feita depois de um save na nuvem dar certo (`rankAfterSync` em `core/save.js`), no máximo a cada 10 min e só se mudou; ao trocar o apelido ou abrir o ranking, na hora. Só conta Google; convidado vê, mas não aparece.
- **Apelido:** `P.nick` (3–16 letras, números, espaço, `_ . -`), editado no cabeçalho do perfil; no ranking aparece com `#` + 4 letras do uid. Sem apelido: "Forjador#xxxx" (o nome real do Google não é publicado).
- **Exclusão:** o código "tudo liberado" marca `P.devUsed=1`; conta marcada não publica e apaga o próprio resumo. Também marca se o aparelho tiver a cópia de segurança desse código. "Restaurar save" volta à cópia sem a marca.
- **Save v12 (guias):** `P.gd={id:1}`, guias e dicas já vistos. `mergeP` faz a união. Save anterior com progresso recebe como vistos os guias básicos, as dicas de batalha e os guias de sistemas já liberados (`guidesMigrate`); os de sistemas ainda fechados aparecem quando abrirem. Marcar um guia grava só no aparelho e sobe para a nuvem junto com o próximo salvamento normal.
- **Save v11 (Maestria):** `P.plvRew` (último nível do jogador recompensado). Saves v10 migram com o nível atual (sem gemas retroativas); `mergeP` fica com o maior valor. Se um save restaurado chegar sem o campo, `plvlReward` assume o nível atual.
- **Save v10:** `P.arch` e `P.decks[i].arch` (Arquitetos). Migração em `ensureArch` (`src/meta/progress.js`): todo save ganha o Fogo e os Arquitetos das escolas já liberadas no nível 1. `mergeP`: `own` por união e, por Arquiteto, o maior nível (XP desse nível; no empate, o maior XP).
- **Save v9:** `P.nick` e `P.devUsed`, com padrão para saves antigos. Teste: o mesmo save completo carregado na versão anterior e na nova difere só em `v`, `nick` e `devUsed`.
- **Regras:** `firestore.rules` no repositório (cada um grava só o próprio resumo, sem anônimo, campos e limites fixos; leitura para quem tem sessão). Precisam ser coladas no console do Firebase; até lá, gravação e leitura dão `permission-denied` e a aba avisa.
- **Custo:** plano grátis do Firestore (50 mil leituras e 20 mil gravações por dia); ao estourar, o plano grátis recusa, não cobra.
- **Limite conhecido:** sem conferência no servidor, um save editado à mão publica números falsos. A versão à prova de trapaça depende do §14 (repetir partidas no servidor).

## 17. Montador de deck inteligente (08/12/2026)

Só interface (`src/data/autodeck.js` e `src/ui/autodeck.js`): não altera a lógica de batalha nem o save `P`. O último filtro usado fica em `localStorage["forja-autodeck-v1"]` (validado em `try/catch`). 100% determinístico (empate por `id`, zero `Math.random`) e executa em ~32 ms com todos os 62 heróis.

- **Tabelas editáveis (`src/data/autodeck.js`):**
  - `AUTODECK_W`: pesos da pontuação calibrados no bot `DET=1` (`power: 6.0`, `catPowMul: 0.45`, `pairs: 10`, `reactions: 12`, `lineage: 10`, `covAoe: 18`, `covAntiair: 20`, `covFront: 16`, `covHeal: 20`, `covBoss: 16`, `covFamily: 20`, `famDistMin: 3`, `soloPen: 6`, `manySchPen: 6`, `resoBonus: 110`, `grimTarget: 32`, `prioBonus: 12`).
  - `AUTODECK_GOALS`: 5 objetivos com multiplicadores sobre `AUTODECK_W` — `fase` (vencer a próxima fase aberta, pesando voadores/chefe/enxame de `predictedFoes`), `fenda` (Fenda Sem Fim / Escalada), `grim` (caçar versões faltantes do Grimório), `reso` (força 6 heróis da mesma escola para Ressonância) e `lin` (sinergia de linhagens 2/3/4).
- **Apoio e algoritmo (`src/ui/autodeck.js`):** `heroEffects(id)` extrai os 14 efeitos do herói; `reactionNeeds(chave)` devolve requisitos das 9 reações por efeito e das 19 por marca (`REACT_PAIR`); `autoDeckBuild(opts)` aplica regras fixas (`lock`, `ban`, escolas `must`/`ban`, papéis fixos, reações exigidas), monta por busca gulosa + trocas 1×1 até convergir e devolve as 3 melhores montagens distintas + `why` (duplas/fusões, reações garantidas, linhagens, Ressonância e pontos fracos). Falhas ou regras impossíveis exibem o motivo sem alterar o deck; erros inesperados caem no fallback `buildAutoDeckOld`.
- **Interface (`#autoSheet` e `#autoWhy`):** `#bAutoDeck` abre a folha com 3 atalhos de 1 toque no topo (`Mais forte`, `Caçar versões`, `Linhagem`) e seção expansível "Personalizar" (objetivo, 8 escolas em 3 estados com prévia de duplas/Ressonância, reações filtradas com motivo nas indisponíveis, contadores de papel com `CAT` 0–2 e "Catalisador como suporte", prioridade e modo `🔒`/`✕` direto nas cartas da coleção). Após montar, exibe o cartão **"Por que este deck"** com **"Outra opção"** (2ª/3ª montagem) e **"Desfazer"**.
- **Calibração (`DET=1`, 20 partidas/fase, R2–R6 s5+s10, montador `goal:"fase"` × `buildAutoDeckOld("strong")`):** R2 95,0% → 97,5% (+2,5 pp) · R3 50,0% → 65,0% (+15,0 pp) · R4 45,0% → 67,5% (+22,5 pp) · R5 42,5% → 65,0% (+22,5 pp) · R6 25,0% → 57,5% (+32,5 pp) · Início de jogo (R2s5, C/R nv 3) 55,0% → 100,0% (+45,0 pp).
- **Família de fusão (09/12/2026):** como o alvo da fusão decide frente/distância (§3), o montador pontua cada herói de família distância (`FAMILY[id]==="di"`) até `famDistMin` (3), com peso `covFamily`, e avisa "Só N herói(s) à distância" abaixo disso. Vanguarda alada (`WINGED`) conta meio antiaéreo (`antiair_half`), porque só acerta voador da própria coluna. Bot `DET=1`, 40 partidas/fase, Etapa 5 → com o termo: R2s10 50 → 70% · R4s10 15 → 60% · R5s10 40 → 75% · R6s10 10 → 78% · Fenda 18,7 → 20,0 ondas. Com o mesmo deck novo e a fusão forçada no herói antigo (sem famílias): R4s10 57%, R5s10 50%, R6s10 57%. **Atenção:** o bot ficou bem acima da meta por reino (§ metas: ~70/58/47/38/30/24%); a dificuldade dos reinos precisa ser revista.

## 11. Arquivos do repositório

O código **não** usa ES modules: o jogo depende de ~450 globais compartilhadas (`P`, `G`, tabelas, funções que o bot troca). Cada sistema fica num arquivo `.js` comum, e o build concatena os arquivos **na ordem de `src/game.order.json`** num único `<script>` clássico, com a mesma semântica do antigo `<script>` embutido no `index.html`. **A ordem importa**: uma função ou tabela usada no carregamento precisa estar num arquivo anterior da lista.

| Caminho | Função |
|---|---|
| `index.html` | só o HTML (telas e overlays) e as tags `<script src="/@forja/...">` |
| `src/game.order.json` | ordem dos arquivos do jogo (não reordenar sem testar) |
| `src/core/` | `util` ($, warnOnce), `state` (P, chave do save), `save` (backup, nuvem, carga do save), `loop` (frame), `boot` (start, SW) |
| `src/data/` | `heroes` (RAR, ROSTER, C/RES, PAIR_OF, FUSION_SAME/SUM/PITY_MAX), `lore` (LORE: crônicas de fundidos e Deuses), `abilities` (TRIG, TROLE, REACT_CFG, STATUS_CFG, REACT_CFG2, REACT_PAIR_CFG, REACT_PAIR, RESONANCE, BARRIER_CFG, ABIL, LINEAGES), `autodeck` (AUTODECK_W, AUTODECK_GOALS), `fusion-roles` (FROLE: papéis das fusões), `architects` (ARCH, ARCH_LV, ARCH_ORD), `economy` (PREP_*, CHESTS, CHEST_TIME, CHEST_BAG, PITY_*, DAILY_OFFER_CFG), `mastery` (MAST, AFFIN, GODB, PLV_REWARD: Maestria), `realms` (PHASES, REALMS, REALM_UNLOCK, SAVE_VER=11), `combat` (BAL, ROLE_OVERRIDE, WINGED, REALM_MULT, BOSS_STAGE, ENDLESS, ET, AFF, PH_HP, HEAL_CAP_PER_SEC), `stages`, `challenges`, `escalada` (ESC_*), `quests` (QUESTS, ACH), `ui-art` (UIART, uiIco, uiIcoEl, uiArtSlice), `pass` (PASS_TIERS, PASS_XP_TIER, PASS_PRICE, PASS_FREE, PASS_PREM) |
| `src/battle/` | `field` (campo, papéis, FAMILY, RES{fr,di}, fusionFamily, unidades, recalc), `abilities` (gatilhos), `waves`, `combat` (reações por efeito, dano, Levitar/Fratura, poças, Barreira de pedra), `reactions-pair` (marcas de escola e 19 reações por dupla), `resonance` (8 Ressonâncias para decks mono-escola), `architect` (Arquiteto: archFor, archCast, passivas e marcos), `abilities-b` (habilidades de Ar e Terra: esquiva, escudo, provocação, a cada N ataques, ao invocar, último suspiro, morte de inimigo, timers), `abilities-c` (papéis das fusões lidos de `FROLE`: stepC, stepUnitC, hitMulC, postHitC, killC, hitHeroC, rebirthC, targetC, waveStartC, fuseCatC), `step`, `finish`, `fusion`, `start` (startPhase) |
| `src/render/` | `warriors`, `art` (ART, MART), `fx` (FXART, pool de efeitos), `sprites-bg` (atlas, fundos), `scene`, `reach` (RANGE_STYLE), `draw` |
| `src/ui/` | `hud`, `missions`, `tabs`, `heroes` (deck/coleção), `autodeck` (montador inteligente: heroEffects, reactionNeeds, autoDeckBuild, folha #autoSheet e cartão Por que este deck), `architects` (aba Arquitetos e selo no deck), `shop`, `realm-map`, `challenges`, `pass` (Passe da Forja `#tabP`, cosméticos), `home`, `grimoire`, `cards` (cartas do Grimório e fitas das escolas: `grimSchBar`, `grimInSch`, `grimSchProg`), `pack-reveal` (palco em tela cheia, player de atlas `uiAnim`, `packReveal` cartas uma a uma, `chestReveal` baú → moedas → pacote), `grim-reveal` (botão-livro, fusões novas e pacotinho: `grimOpenFromHome`, `grimPack`; vistas em `localStorage["forja-grim-seen-v1"]`, fora do save), `reveals`, `juice` (partículas/flash/contador), `chest-reveal` (abertura de baú com arte pintada), `retrofit` (filtros e análise recolhíveis; preferência em `localStorage["forja-ui-*"]`, fora do save), `input`, `gyro` (giroscópio nos menus e Grimório: `--gx/--gy`, `gyroSub`), `settings` (FXQ_CFG), `account` (intro/login), `tutorial-setup`, `guides` (fila dos guias e dicas de batalha; dados em `src/data/guides.js`), `title-menu` |
| `src/meta/` | `stages`, `challenges`, `escalada`, `progress`, `pass` (passState, passSeasonTick, passAddXp, passClaim, passBuy), `altar` (altar e baús), `codes` |
| `src/services/` | `audio-manager.js`, `coach.js` (destaque do tutorial e dos guias: `COACH.show/hide`, recorte com 1–2 furos, balão com setinha, mão de toque/arrasto, reposiciona a cada quadro; vai no pacote `tutorial` antes de `tutorial.js`), `tutorial.js`, `asset-manager.js`, `firebase-cloud.js` (módulo), `audio-sfx`, `sfx-files` (sons em arquivo), `god-video`, `packs` |
| `src/pixi/` | **ES modules (exceção)**: `pixi-core.js` (uma única `PIXI.Application`, texturas compartilhadas, bloom, modo leve automático < 45 fps, pausa fora da tela e alternância instantânea com "Efeitos: Baixo"), `gpu-fx.js` (cena `battle`: `G.parts`, impactos, reações, chefe, clima, muralha) e `menu-fx.js` (cena `menu`, `window.MENUFX`: fundo vivo da forja, paralaxe com `gyroSub`, rastro de aba, explosões `burst`/`claim` e `holo`; substitui `stepMenuBg` quando ativo, mantendo Canvas 2D como fallback). Desliga com "Efeitos: Baixo", `prefers-reduced-motion`, `?pixi=0` ou `webdriver` (salvo `?pixi=1`). PixiJS fica em `public/vendor/pixi.min.mjs`. |
| `types/`, `tsconfig.json` | verificação de tipos: `npm run typecheck` (falha só em erro novo; linha de base em `tools/verify/tsc-baseline.json`) |
| `src/styles/` | `fonts.css` → `base.css` → `theme.css` (nessa ordem) |
| `public/` | copiado sem hash para o site: `img/` (inclui `img/anim/`), `music/`, `videos/`, `fonts/`, `manifest.webmanifest`, `_headers` |
| `build/` | `forja-classic.mjs` (concatenação), `gen-assets.mjs` (asset-manifest + SW), `service-worker.template.js` |
| `vite.config.mjs`, `package.json` | build (Vite) e scripts npm |
| `wrangler.jsonc`, `.node-version` | publicação no Cloudflare Workers (só `dist/`) |
| `tools/` | bot, econ-sim, animação, auditoria e `tools/verify/` (checagens). **Não vai para o site.** |
| `dist/` | saída do build (não versionada) |

**Pasta antiga “Forja de Linhagens”: desatualizada, não usar.**

---

## 12. Fluxo de trabalho

1. **Design e prompts:** Projeto “Forja de Linhagens” no Claude.
2. **Implementação do dia a dia:** Antigravity ou Claude Code, sempre na pasta do repositório, editando em `src/` (nunca em `dist/`).
3. **Rodar localmente:** `npm install` (uma vez) → `npm run dev` → abrir `http://localhost:5173`. Salvar um arquivo recarrega a página.
4. **Antes de publicar:** `npm run build` (gera `dist/`, o `asset-manifest.json` e o `service-worker.js`) e `npm run preview` (`http://localhost:8765`) para conferir o build. Não há mais passo manual de asset-manifest.
5. **Publicar:** GitHub Desktop → Commit to main → Push origin. O Cloudflare (Workers Builds) roda `npm run build` e `npx wrangler deploy`, publicando só `dist/`.
6. **Testar no celular:** fechar e abrir o app; se algo ficar preso, Configurações do site → Limpar e redefinir.
7. **Checagens de refatoração** (só fazem sentido quando a intenção é NÃO mudar comportamento):
   - `npm run check`: o código em `src/` é idêntico byte a byte ao do último commit (prova que uma mudança ainda não commitada é refatoração pura). Para comparar com outra versão: `node tools/verify/check-split.js <commit>`.
   - `npm run verify` (com `npm run preview` no ar): bot determinístico (`DET=1`), econ-sim, smoke, dados, save e telas contra a linha de base em `tools/baseline/out/` (não versionada; regenerar a partir de uma versão de referência, ver `tools/verify/run-all.js`).

**Regras de ouro:**
- Uma ferramenta editando por vez.
- Toda mudança de balanceamento passa pela simulação headless (bot).
- Não alterar saves sem migração.
- Nada de segredo em texto puro.

---

## 13. Pendências e ideias (atualizar)

- [x] **Voador que ninguém acerta:** ~~um voador parado na muralha numa coluna sem atirador/mago drenava as 100 vidas~~ — revisto em 09/12/2026: a resposta é do jogador (Atirador, que agora mira voador primeiro; Mago; alados; Vanguarda nível 4 na muralha). O aviso "Sem antiaéreo" do deck e o montador cobrem isso; a Vanguarda comum não acerta voador.
- [ ] **PvP** (aprovado em 06/12/2026, nesta ordem): (1) separar a simulação da tela para rodar sem DOM; (2) validação de partidas no servidor (semente + toques, repetidos com `DET`); (3) Corrida espelhada semanal com ranking; (4) Duelo assíncrono de envio de monstros contra a gravação de outro jogador. Nível nivelado no PvP, contas com código de desenvolvedor fora do ranking.

- [x] **Arte dos 11 heróis-base de 30/11/2026**, lacaios `m_salamandra`/`m_querubim` e armadilha `fx_arm_selo` (registrados em `ART`/`MART`/`FXART`).
- [ ] Gerar e integrar os **efeitos sonoros** (lista de arquivos `atk_*`, `fx_*`, `merge_t2..4`, `rarity_*`, `summon`, `boss_in`, `victory`, etc.).
- [ ] Gerar as 7 folhas de **efeitos visuais** e integrar (`FXART`).
- [ ] **Animação** dos 8 inimigos e 6 chefes (teste do goblin aprovado em vídeo 3/4); depois o ataque dos heróis. O dano já não depende da animação (§14); ao animar um inimigo, preencher `ENEMY_HIT_DELAY`.
- [x] Automatizar o `asset-manifest` (feito: gerado no build do Vite; `generate-assets.ps1` removido).
- [x] **Bug herdado do generate-assets.ps1:** ~~`img/e_l.png` e `img/e_r.png` (inimigos) caíam no pacote Completo por causa do `/i` na regra `_[CREL]`~~ — corrigido em 09/12/2026 (`build/gen-assets.mjs`), ambos vão para o pacote Essencial.
- [x] Tabelas de combate (BAL, REALM_MULT, ET, AFF, PH_HP, HEAL_CAP_PER_SEC) em `src/data/combat.js`; o econ-sim lê CHESTS/PITY de `src/data/economy.js`. FXART e MART (arte) ficam em `src/render/`.
- [ ] Música com cache `immutable` e nome fixo: ao trocar um `.m4a`, renomear o arquivo (ou tirar o `immutable` do `public/_headers`), senão quem já baixou fica com a versão antiga.
- [ ] Fundos de batalha, mapas de fases e menus por reino (prompts prontos).
- [x] Um herói-base Lendário para Fogo (`arqueiraF`), Gelo (`golemante`) e Luz (`serafina`), mais Épico para Natureza (`urso`) — equilibra as escolas.
- [ ] **Produto comercial:** análise e plano em `docs/estrategia-comercial.md` (analytics, Android via Capacitor, monetização justa com validação no servidor, tradução, soft launch com metas). Nada implementado ainda.
- [ ] Futuro: “Despertar” dos Deuses (estrelas ao formar de novo), sem arte nova.
- [ ] **Maestria — falta medir:** perfil médio (coleção 40%), PvP (as ondas de monstros perderam o bônus de nível dos dois lados), Caça ao Chefe e econ-sim (gemas e baús por nível; `tools/econ-sim.js` está quebrado: `dpow is not defined`). Grimório em cartas ainda sem o selo de Domínio (só na lista).
- [ ] **Muro do chefe:** do Reino 3 ao 6, o bot vence a fase 10 só 0–8% das vezes (fase 5: 45–95%). Ele morre nas ondas 6–7 das 10, antes do chefe: o peso é o número de ondas (vida ×1,165 por onda), não o chefe. Baixar `BOSS_STAGE.ramp` de 1,38 para 1,05 só tirou o R4 e o R5 do zero. Candidatos: 9 ondas na fase 10, ou curva por onda menor só nela.
- [ ] O bot da campanha supõe cartas no nível 3+reino (`make-jobs.js`). O econ-sim ainda não diz em que nível o jogador real chega a cada reino; se for menor, os reinos 2–6 ficam mais difíceis que a meta.
- [ ] A Caça ao Chefe (`src/meta/escalada.js`) usa `REALM_MULT` sem neutralizar, então ficou mais difícil nos reinos 1, 2, 4 e 5 (07/12/2026). Não foi medida.
- [ ] **Fase B — arte:** 14 heróis-base, 34 fundidos (folha 2×2 C/R/E/L), 2 Deuses, lacaios `m_falcao`/`m_totem` (trocar o `null` em `MART`), sprites `arm_mina_vento`/`arm_areia_movedica`, ícones `st_lift`/`st_fract`, almas `alma_W`/`alma_T`, vídeos `v_ventosD`/`v_terraD` (entrada em `GOD_VID`). Descrições no `docs/PLANO_FASE_B.md` §12.
- [ ] **Fase B — sons próprios:** `fx_lift`, `fx_fract` e as 4 reações (hoje usam `fx_knock`, `fx_weaken`, `re_vapor`, `re_estilhacar`, `re_praga`, `re_eclipse`).
- [ ] **Fase B — fracos no benchmark (sem ajuste, o critério só limita os fortes):** montanha −23% dos Lendários (a Barreira ao invocar só vale com inimigos em campo), fundeiro −17% e sapadora −14% dos Raros, behemoth −19% dos nível 4. O fundibulário luta corpo a corpo porque a arma do plano é `punhos`.
- [ ] Antigo, visto no benchmark de nível 4: leviata fica ~20% acima da média dos 36.
- [ ] Benchmarks: `tools/baseline/make-jobs-herois.js` (heróis-base e Lendários, zera o Grimório por job) e `tools/baseline/make-jobs-t4.js` (níveis 2/3/4 com `TIER`).
- [ ] **Temporização de golpe vs. atlas:** O instante do dano do soldado depende de o atlas `e_g_atk` ter carregado (`step.js` ~151–170). Trocar por um atraso fixo por tipo (igual ao impacto atual do `e_g`), independente do atlas, e só então criar atlas para os exércitos novos.
