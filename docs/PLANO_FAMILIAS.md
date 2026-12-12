# Plano das Famílias de Fusão — 88 heróis novos (Etapa 4 do `docs/PLANO_DEZ_2026.md`)

> Projeto feito com o Thiago em 09/12/2026. Este documento é a especificação que o executor segue na **Etapa 5** (e traz os **ajustes da Etapa 2**, §1).
> Números marcados **(proposta)** são ponto de partida: calibrar no bot `DET=1` (Etapa 5d) e reportar antes/depois.

## 0. Decisões (Thiago, 09/12/2026)
- Cada dupla de escolas, em cada nível 2/3/4, forma **2 heróis**: família **frente** (Vanguarda, corpo a corpo) e família **distância** (Atirador, Mago ou Suporte). Deuses não mudam.
- **Fusão mista:** a família do resultado é a do **herói alvo** (o que recebe o arrasto: `b` em `fuse(a,b)`; `t` no replay `fz`).
- **Catalisador é coringa:** CAT + X → família de X; CAT + CAT → família do alvo (`b`). "CAT" = papel mostrado (`heroTRole`) igual a `"CAT"`.
- **Par temático:** cada novo é a "outra metade" de um herói existente: mesma escola, mesma receita (`rec`), mesma paleta (`h`,`h2`), nome que conversa com o do par. No Grimório, os dois ficam lado a lado.
- **Toda escola tem ao menos 1 Atirador em cada nível 2/3/4** (§5 confere).
- **Habilidades reaproveitam mecânicas que o código já tem** (campos de `ABIL`/`FROLE`); nenhuma mecânica nova além da regra Alado (§1.3).
- **O personagem faz jus à aparência:** o papel de combate tem que combinar com a arte.

## 1. Ajustes na Etapa 2 (substituem o item 2 da Etapa 2 do `PLANO_DEZ_2026.md`)
A regra geral "papel da carta manda" foi trocada por uma **lista fechada**, decidida olhando a arte.

### 1.1 Papel de combate (tabela nova `ROLE_OVERRIDE` em `src/data/combat.js`, lida por `roleOf` em `src/battle/field.js:3` antes da regra da arma)
| Herói | Hoje (arma) | Passa a | Por quê (arte) | Projétil visual (só `src/render/`) |
|---|---|---|---|---|
| fundeiro (Fundibulário) | V (punhos) | **A** | funda | pedra |
| valquiria (Valquíria Boreal) | V (espada) | **A** | lança, escudo e asas: arremessa a lança | lança de gelo |
| tufao (Senhor do Tufão) | M (cajado) | **A** | tornado na mão: arremessa tornados | mini tornado |
| fantasma (Assassino Fantasma) | V (adaga) | **A** | teleporta até o alvo (mantém `hunt`) | lâmina espectral |
| pegaso (Rainha Pégaso) | V (lança) | **A** | lanceira em pégaso: arremessa a lança do alto | lança |
| serafim (Serafim da Aurora) | V (espada) | **SUPP** | estandarte e asas | — |
| valqC (Valquíria Celestial) | V (lança) | **SUPP** | estandarte e asas | — |

### 1.2 Só a carta muda (o combate continua igual)
| Herói | Papel mostrado hoje | Passa a mostrar | Onde |
|---|---|---|---|
| fenix | V | **M** | `FROLE.fenix.tr` |
| paladino | SUP | **V** (Vanguarda com aura) | `ABIL.paladino.role` |
| colossoOuro | SUP | **V** | `ABIL.colossoOuro.role` |
| arcanjoV | SUP | **V** | `ABIL.arcanjoV.role` |
| valquiria | SUP | **A** | `FROLE.valquiria.tr` |
| tufao | M | **A** | `ABIL.tufao.role` |
| pegaso | SUP | **A** | `ABIL.pegaso.role` |
Atualizar a tabela de papéis do GDD §3.1 (paladino sai de SUP e vai para V).

### 1.3 Regra Alado (nova)
- Tabela `WINGED` (em `src/data/combat.js`): `alado, arcanjoV, arcanjo, grifo` + os novos marcados **Alado** no §4.
- Em `reachCells` (`src/battle/combat.js:411`): herói V não-lacaio com `WINGED[cls]` ganha uma faixa extra **na própria coluna**, do topo do caminho até a muralha (`yMin: -0.35`, `yMax: WALLY+0.1`), `hitsFly:true`, **só para voadores**, dano cheio, `prio:2` (inimigo de chão continua pela faixa normal). Isso faz o `flyBonus` do alado e do arcanjoV funcionar.
- Junto com a faixa da muralha de todos os V (Etapa 2, item 1, `BAL.vFlyWallMul`). Para alados, o multiplicador da muralha é 1,0.
- Conferir pela arte se `arcanjo` (Arcanjo Caído) e `grifo` (Cavaleiro-Grifo) têm asas/montaria voadora; se algum não tiver, tirar da tabela e avisar.

## 2. Família dos 88 fundidos atuais (depois do §1)
Família = **frente** se o papel de combate é V; **distância** se é A, M ou SUPP.

| Nível | Frente (V) | Distância (A/M/SUPP) |
|---|---|---|
| 2 (36) | forja, solar, magma, lanceiroT, espectro, juiz, feras, podre, mongeT, lamina, ceifador, ventania, rochedo, areia, sussurro, obsidiana, permafrost, templario, raizes, sismico, cripta, alado (**22**) | vapor, cinzas, plasma, nevasca, oraculo, boreal, altacleriga, bosque, inquisidor, atirador, siroco, gelido, druidaV, cacadorT (**14**) |
| 3 (16) | tita, furacao, colosso, eclipse, arcanjoV, guardiaoM, sultao (**7**) | fenix, arquimago, rainhaE, valquiria, anciao, hierofante, lich, fantasma, tufao (**9**) |
| 4 (36) | dragao, glacial, abismo, vulcano, inferno, mamute, arcanjoR, eclipseL, ninjaR, roc, behemoth, ifrit, passaroT, ventoNegro, senhorObs, gigantG, colossoOuro, tartaruga, golemT, cripta4 (**20**) | avatar, trovao, vida, serafim, fenixI, supernova, valqC, leviata, banshee, arvoreS, hidra, praga, farao, wyrm, pegaso, silfide (**16**) |

Novos: nível 2 = 22 distância + 14 frente; nível 3 = 7 distância + 9 frente; nível 4 = 20 distância + 16 frente. **Total 88.**

## 3. Atributos por papel e nível (d / c / a — método da Fase B: média do mesmo papel e nível)
| Nível | V | A | M | SUP |
|---|---|---|---|---|
| 2 | 3,5 / 2,9 / 1,9 | 3 / 2,5 / 4,5 | 2,8 / 3 / 3,2 | 2 / 3 / 2,7 |
| 3 | 4,2 / 3,2 / 1,7 | 3,5 / 2,8 / 4,5 **(proposta)** | 3,3 / 3 / 3,5 | 2 / 3,5 / 3 |
| 4 | 4,2 / 3 / 1,7 | 3,2 / 2,6 / 4,2 **(proposta)** | 3 / 3 / 3,7 | 3,5 / 3,5 / 2 **(proposta)** |
O nível 3 nunca teve Atirador e o nível 4 só tem a hidra (2/2/4, fraca no benchmark), por isso A e SUP de nível 3/4 são proposta.

## 4. Os 88 heróis
**Como ler:** `h,h2` = os do par · `rec` = o do par · `look` = "raça,cabeça,arma,barba" (a arma define o papel em `roleOf`: `arco`→A; `cajado/orbe/livro`→M; Suporte = `buff` ≥ 3 nos efeitos) · `d/c/a` pela tabela do §3 · efeitos `[[fx,nível]]`.
**Habilidade:** `ABIL {…}` vai em `src/data/abilities.js`; `FROLE {…}` vai em `src/data/fusion-roles.js`. **Suportes usam sempre `FROLE`** (uma entrada em `ABIL` desligaria a cura genérica do SUPP). O texto depois do "—" é o `desc` da habilidade.
**Linhagem** vai em `LINEAGES`. **Alado** = entra em `WINGED`.

### 4.1 Nível 2 — família distância (22)
| # | id | par | Esc | Papel | Nome | look | Efeitos | Habilidade | Linhagem | Descrição da carta |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | artilheira | forja | F | A | Artilheira Rúnica | anao,bandana,arco,0 | splash 2, burn 2 | ABIL {role:"A",trigs:["ECO"],echoEvery:4,echoPct:0.5} — A cada 4 tiros, a runa explode de novo (Eco 50%). | ARCANO, ELEMENTAL | Virotes rúnicos que explodem em fagulhas. |
| 2 | magoSolar | solar | L | M | Mago Solar | humano,coroa,livro,0 | burn 2, weaken 1 | ABIL {role:"M",trigs:["AO_INVOCAR"],dmgPct:0.8,targets:3,weakDur:3.0,weakA:0.15} — Ao chegar, raio solar em 3 alvos (80%) com Maldição de 15%. | CELESTIAL, FERA | Lê o sol como um livro e queima a fila. |
| 3 | xamaMagma | magma | F | M | Xamã de Magma | orc,chifres,cajado,0 | burn 3, weaken 1 | ABIL {role:"M",trigs:["AO_INVOCAR"],dmgPct:0.9,targets:3,burnDur:2.5} — Ao chegar, chuva de magma em 3 alvos (90% + queimadura). | SOMBRIO, ELEMENTAL | Chama a lava do chão para cima dos inimigos. |
| 4 | besteiraT | lanceiroT | R | A | Besteira da Tormenta | goblin,capuz,arco,0 | slow 2, chain 2 | ABIL {role:"A",trigs:["PASSIVA"],pierce:1,piercePct:0.5} — O virote atravessa 1 inimigo atrás do alvo (50%). | FERA, ELEMENTAL | Virotes de granizo carregados de faísca. |
| 5 | carpideira | espectro | S | M | Carpideira Gélida | morto,capuz,orbe,0 | slow 3, weaken 2 | ABIL {role:"M",trigs:["AO_INVOCAR"],dmgPct:0.8,targets:3,slowF:0.4,slowDur:2.2,weakDur:3.0,weakA:0.15} — Ao chegar, lamento gela e amaldiçoa 3 alvos (80%). | SOMBRIO, ARCANO | O choro dela congela a alma de quem ouve. |
| 6 | arautoJ | juiz | L | A | Arauto do Veredito | humano,coroa,arco,0 | stun 2, crit 2 | FROLE {tr:"A",bossMul:1.5} — Dano ×1,5 em chefes e brutos. | CELESTIAL, GUERREIRO | Besta sagrada que lê a sentença em voz alta. |
| 7 | cacadoraF | feras | N | A | Caçadora da Matilha | elfo,folhas,arco,0 | poison 2, crit 2 | ABIL {role:"A",trigs:["MARCA"],markEvery:3,markDur:3.5,markBonus:0.12} — A cada 3 flechas, Marca (3,5 s); +12% de dano em marcados. | FERA, SOMBRIO | Caça com a matilha e aponta a presa. |
| 8 | pestilente | podre | S | M | Alquimista da Peste | goblin,capuz,orbe,0 | poison 3, splash 1 | FROLE {tr:"M",antiHeal:4} — Inimigos que ele acerta não recebem cura por 4 s. | SOMBRIO, ELEMENTAL | Frascos de peste que estouram na fila. |
| 9 | arqueiroT | mongeT | R | A | Arqueiro do Trovão | humano,bandana,arco,0 | stun 2, chain 2 | ABIL {role:"A",trigs:["ECO"],echoEvery:4,echoPct:0.5,stunChance:0.2,stunDur:0.5} — A cada 4 tiros, Eco 50% elétrico com 20% de paralisia. | ELEMENTAL, ARCANO | O arco do mosteiro do trovão. |
| 10 | facaS | lamina | S | A | Atiradora de Facas | halfling,bandana,arco,0 | chain 2, crit 3 | FROLE {tr:"A",killMana:2} — Cada abate dela dá +2 de carga ao Arquiteto. | SOMBRIO, FERA | Facas relâmpago arremessadas sem errar. |
| 11 | bruxaCrep | ceifador | S | M | Bruxa do Crepúsculo | morto,coroa,livro,0 | weaken 3, exec 2 | FROLE {tr:"UTIL",inqAmp:0.15,inqDur:4} — Golpes marcam: o alvo recebe +15% de dano de todos por 4 s. | SOMBRIO, ARCANO | Lê o nome dos condenados no livro do crepúsculo. |
| 12 | arqueiraV | ventania | W | A | Arqueira da Ventania | elfo,capuz,arco,0 | lift 2, crit 2 | ABIL {role:"A",trigs:["PASSIVA"],pierce:1,piercePct:0.45} — A flecha atravessa 1 inimigo atrás (45%). | FERA, ELEMENTAL | Dança com o arco no meio do redemoinho. |
| 13 | fundibularia | rochedo | T | A | Fundibulária de Granito | anao,bandana,arco,0 | fract 2, knock 1 | FROLE {tr:"A",fractHit:1} — Golpes aplicam Fratura. | GUERREIRO, ELEMENTAL | Pedras de granito que racham qualquer armadura. |
| 14 | miragem | areia | W | M | Mago da Miragem | humano,capuz,orbe,0 | lift 1, fract 1, slow 1 | FROLE {tr:"CTRL",blindCol:3,blindMiss:0.30,cd:8} — A cada 8 s, os inimigos da coluna dele erram 30% por 3 s. | ARCANO, SOMBRIO | Ninguém acerta o que vê pela miragem. |
| 15 | zarabatana | sussurro | W | A | Caçador da Zarabatana | goblin,capuz,arco,0 | crit 3, exec 1 | ABIL {role:"A",trigs:["PASSIVA"],critLift:true} — O crítico faz levitar. | SOMBRIO, FERA | Dardos que chegam com o vento, sem som. |
| 16 | vidreira | obsidiana | T | M | Vidreira de Obsidiana | humano,bandana,orbe,0 | burn 2, fract 2 | ABIL {role:"M",trigs:["PASSIVA"],everyN:4,nKind:"quake",dmgPct:0.8,rad:1.0,stunDur:0.3} — A cada 4 ataques, estilhaços de vidro vulcânico em área (80% + paralisia 0,3 s). | ELEMENTAL, ARCANO | Sopra vidro vulcânico em lâminas. |
| 17 | arpoadora | permafrost | G | A | Arpoadora do Permafrost | orc,elmo,arco,0 | slow 2, fract 1 | ABIL {role:"A",trigs:["MARCA"],markChance:0.30,markDur:3.5} — 30% de aplicar Marca (3,5 s). | FERA, GUERREIRO | Arpões de gelo eterno que prendem a presa. |
| 18 | capelao | templario | L | SUP | Capelão de Granito | humano,coroa,maca,0 | buff 3, fract 1 | FROLE {tr:"SUP",shieldLow:0.12,cd:7} — A cada 7 s, escudo de 12% do PV no aliado mais ferido. | CELESTIAL, GUERREIRO | Abençoa a pedra que protege os irmãos. |
| 19 | musgo | raizes | T | SUP | Guardiã do Musgo | elfo,folhas,cajado,0 | buff 3, poison 1 | FROLE {tr:"SUP",colHeal:0.06,cd:6} — A cada 6 s, cura 6% do PV dos aliados da coluna dela. | CELESTIAL, FERA | O musgo das pedras fecha as feridas. |
| 20 | ressoadora | sismico | T | M | Ressoadora Sísmica | anao,chapeu,cajado,0 | stun 2, chain 1 | ABIL {role:"M",trigs:["PASSIVA"],everyN:4,nKind:"quake",dmgPct:0.7,rad:1.2,stunDur:0.4} — A cada 4 ataques, tremor à distância (70% + paralisia 0,4 s). | ARCANO, ELEMENTAL | Faz a terra vibrar como um sino. |
| 21 | necrolatra | cripta | S | M | Necrólatra de Ossos | morto,capuz,cajado,0 | weaken 2, fract 1 | ABIL {role:"INV",trigs:["AO_INVOCAR"],minion:"esqueleto",mHp:0.5,mDmg:0.4,mRate:0.95} — Invoca 1 Esqueleto até o fim da onda. | SOMBRIO, GUERREIRO | Levanta os mortos da cripta para lutar. |
| 22 | arqueiraAlada | alado | L | A | Arqueira Alada | elfo,elmo,arco,0 | crit 2, buff 1 | ABIL {role:"A",trigs:["PASSIVA"],flyBonus:0.30} — +30% de dano contra voadores. | ARCANO, CELESTIAL | Asas de prata e flechas para o céu. |

### 4.2 Nível 2 — família frente (14)
| # | id | par | Esc | Nome | look | Efeitos | Habilidade | Linhagem | Alado | Descrição da carta |
|---|---|---|---|---|---|---|---|---|---|---|
| 23 | caldeireiro | vapor | G | Guerreiro do Vapor | anao,elmo,martelo,0 | slow 2, splash 2 | ABIL {role:"V",trigs:["ULTIMO_SUSPIRO"],dmgPct:1.1,rad:1.3,slowF:0.4,slowDur:2.2,burnDur:2.0} — Ao cair, explode em vapor (110% + lentidão + queimadura). | GUERREIRO, ELEMENTAL | | Armadura-caldeira que ferve a cada golpe. |
| 24 | lenhador | cinzas | N | Lenhador das Cinzas | orc,folhas,machado,0 | burn 2, poison 2 | ABIL {role:"V",trigs:["PASSIVA"],hpMul:0.20} — +20% de vida. | FERA, SOMBRIO | | Machado em brasa que deixa veneno no corte. |
| 25 | punhoPlasma | plasma | R | Punho de Plasma | goblin,bandana,punhos,0 | burn 2, chain 2 | FROLE {tr:"V",combo:4,comboStun:0.4} — A cada 4 socos no mesmo alvo, trovão em área com paralisia de 0,4 s. | GUERREIRO, ELEMENTAL | | Luvas que soltam plasma no impacto. |
| 26 | guardaNevasca | nevasca | G | Guarda da Nevasca | humano,elmo,lanca,0 | slow 3, knock 1 | ABIL {role:"V",trigs:["AO_INVOCAR"],dmgPct:0.9,slowF:0.4,slowDur:2.2,knock:0.4} — Ao chegar, estocada que empurra e desacelera a coluna. | ARCANO, CELESTIAL | | Escolta da Bruxa da Nevasca. |
| 27 | laminaCristal | oraculo | L | Lâmina de Cristal | elfo,elmo,espada,0 | slow 2, crit 2 | ABIL {role:"V",trigs:["PASSIVA"],dodge:0.12} — 12% de esquiva. | CELESTIAL, FERA | | Vê o golpe no cristal antes de ele chegar. |
| 28 | ursoBoreal | boreal | N | Montador de Urso Boreal | humano,chifres,lanca,0 | slow 2, knock 2 | ABIL {role:"V",trigs:["PASSIVA"],hpMul:0.30} — +30% de vida. | FERA, GUERREIRO | | Urso branco e lança de gelo na linha de frente. |
| 29 | cruzada | altacleriga | L | Cruzada da Aurora | humano,elmo,maca,0 | stun 1, buff 2 | ABIL {role:"V",trigs:["AURA"],auraDr:0.08} — Aura: −8% de dano sofrido nos adjacentes. | CELESTIAL, ARCANO | | A maça da Alta Clériga na linha de frente. |
| 30 | sentinelaB | bosque | N | Sentinela do Bosque | elfo,folhas,lanca,0 | poison 2, buff 1 | ABIL {role:"V",trigs:["AO_INVOCAR","PASSIVA"],hpMul:0.20,tauntDur:2.5} — +20% de vida; ao surgir, provoca a coluna por 2,5 s. | FERA, CELESTIAL | | O bosque não deixa ninguém passar. |
| 31 | carrasco | inquisidor | S | Carrasco Cinzento | humano,capuz,machado,0 | weaken 2, exec 2 | FROLE {tr:"UTIL",inqAmp:0.15,inqDur:3} — Golpes marcam: +15% de dano de todos por 3 s. | SOMBRIO, GUERREIRO | | Cumpre a sentença do Inquisidor. |
| 32 | lanceiroR | atirador | R | Lanceiro Relâmpago | elfo,elmo,lanca,0 | chain 2, crit 2 | FROLE {tr:"V",pierceBehind:0.5} — A lança atinge também o inimigo logo atrás (50%). | FERA, GUERREIRO | | Uma estocada, vários alvos. |
| 33 | dervixe | siroco | F | Dervixe do Siroco | humano,bandana,espada,0 | burn 2, lift 1 | ABIL {role:"V",trigs:["PASSIVA"],everyN:3,nKind:"spin",dmgPct:0.6,rad:1.3} — A cada 3 ataques, giro de fogo (60%) que faz levitar em volta. | ELEMENTAL, FERA | | Gira como o vento quente do deserto. |
| 34 | cavaleiroG | gelido | W | Cavaleiro do Vento Gélido | humano,elmo,espada,0 | slow 2, lift 1 | ABIL {role:"V",trigs:["PASSIVA"],flyBonus:0.30} — +30% de dano contra voadores. | GUERREIRO, ELEMENTAL | **Alado** | Asas de gelo e espada contra o céu. |
| 35 | guardaVento | druidaV | N | Guardiã dos Ventos | elfo,folhas,lanca,0 | poison 2, knock 1 | ABIL {role:"V",trigs:["PASSIVA"],dodge:0.15} — 15% de esquiva. | FERA, CELESTIAL | | Some num sopro e volta pelas costas. |
| 36 | cavaleiroT | cacadorT | R | Cavaleiro da Tempestade | humano,elmo,lanca,0 | chain 2, stun 1 | ABIL {role:"V",trigs:["AO_INVOCAR"],dmgPct:1.0,stunDur:0.6} — Ao chegar, mergulho que paralisa o inimigo mais avançado. | GUERREIRO, CELESTIAL | **Alado** | Cavalga o grifo da tempestade. |

### 4.3 Nível 3 — família distância (7)
| # | id | par | Esc | Papel | Nome | look | Efeitos | Habilidade | Linhagem | Descrição da carta |
|---|---|---|---|---|---|---|---|---|---|---|
| 37 | canhoneira | tita | F | A | Canhoneira de Magma | anao,bandana,arco,0 | splash 3, burn 3, knock 2 | ABIL {role:"A",trigs:["ECO"],echoEvery:4,echoPct:0.5} — A cada 4 tiros, Eco 50%. | GUERREIRO, ELEMENTAL | Canhão de mão que dispara pedras de magma. |
| 38 | atiradorF | furacao | R | A | Atirador dos Furacões | goblin,chifres,arco,0 | chain 3, slow 2, crit 2 | FROLE {tr:"A",split:2,splitPct:0.35} — Cada flecha se divide ao acertar: mais 2 alvos com 35%. | FERA, ELEMENTAL | Flechas que viram três no meio do vento. |
| 39 | espinheira | colosso | N | A | Arqueira de Espinhos | elfo,folhas,arco,0 | poison 3, burn 2, crit 2 | ABIL {role:"A",trigs:["PASSIVA"],pierce:2,piercePct:0.45} — A flecha atravessa até 2 inimigos atrás (45%). | FERA, SOMBRIO | Espinhos em brasa que perfuram a fila. |
| 40 | arqueiraEcl | eclipse | L | A | Arqueira do Eclipse | elfo,capuz,arco,0 | weaken 3, crit 3, burn 1 | FROLE {tr:"A",bridge:1} — Golpes contam como Luz e Sombra, disparando as reações das duas. | CELESTIAL, SOMBRIO | Metade da flecha é luz, metade é sombra. |
| 41 | profetisaV | arcanjoV | L | SUP | Profetisa dos Ventos | humano,coroa,cajado,0 | buff 3, lift 2, crit 1 | FROLE {tr:"SUP",rowHeal:0.10,cd:6} — A cada 6 s, cura 10% do PV dos aliados da fileira dela. | CELESTIAL, ARCANO | Ouve o vento e cura quem ele toca. |
| 42 | balestreira | guardiaoM | T | A | Balestreira da Montanha | anao,elmo,arco,0 | fract 3, knock 2, stun 1 | FROLE {tr:"A",fractHit:1} — Golpes aplicam Fratura. | GUERREIRO, ARCANO | Balestra pesada montada na muralha de pedra. |
| 43 | vizir | sultao | T | M | Vizir das Areias | humano,coroa,cajado,0 | fract 2, lift 2, slow 2 | FROLE {tr:"CTRL",sand:3,sandMiss:0.25,sandSlow:0.20,cd:10} — A cada 10 s, tempestade de areia de 3 s na coluna e nas vizinhas (erram 25%, −20% de velocidade). | ARCANO, SOMBRIO | O conselheiro que sussurra para a areia. |

### 4.4 Nível 3 — família frente (9)
| # | id | par | Esc | Nome | look | Efeitos | Habilidade | Linhagem | Alado | Descrição da carta |
|---|---|---|---|---|---|---|---|---|---|---|
| 44 | cavaleiroFenix | fenix | F | Cavaleiro da Fênix | humano,elmo,espada,0 | burn 3, crit 3, splash 2 | FROLE {tr:"V",selfRebirth:0.40,rebirthBlast:1.0} — Ao cair, renasce 1 vez por onda com 40% do PV e solta uma onda de fogo. | CELESTIAL, ARCANO | **Alado** | Asas de fogo que não aceitam a derrota. |
| 45 | guardiaoArc | arquimago | R | Guardião Arcano da Tempestade | anao,elmo,martelo,1 | chain 3, stun 2, burn 2 | ABIL {role:"V",trigs:["PASSIVA"],everyN:4,nKind:"stomp",dmgPct:0.9,rad:1.2,stunDur:0.5} — A cada 4 ataques, pisada elétrica em área (90% + paralisia 0,5 s). | ARCANO, ELEMENTAL | | Protege a torre do Arquimago. |
| 46 | cavaleiroE | rainhaE | G | Cavaleiro do Gelo Eterno | elfo,elmo,lanca,0 | slow 4, splash 2, stun 1 | FROLE {tr:"CTRL",frontFreeze:0.8,cd:9} — A cada 9 s, congela por 0,8 s a fileira da frente (chefe 0,4 s). | GUERREIRO, ELEMENTAL | | O campeão da Rainha do Gelo Eterno. |
| 47 | escudeiraB | valquiria | G | Escudeira Boreal | humano,elmo,espada,0 | crit 3, slow 3, splash 2 | ABIL {role:"V",trigs:["PASSIVA"],flyBonus:0.30,hpMul:0.20} — +20% de vida; +30% contra voadores. | GUERREIRO, CELESTIAL | **Alado** | Irmã da Valquíria, de espada e escudo. |
| 48 | entGuerreiro | anciao | N | Ent Guerreiro | elfo,folhas,martelo,1 | poison 3, knock 3, buff 1 | ABIL {role:"V",trigs:["PASSIVA","ULTIMO_SUSPIRO"],hpMul:0.35,dmgPct:1.2,rad:1.4,stunDur:1.0} — +35% de vida; ao cair, raízes prendem em volta (120% + paralisia 1 s). | FERA, GUERREIRO | | A floresta antiga aprendeu a lutar. |
| 49 | campeaoD | hierofante | L | Campeão Dourado | humano,coroa,espada,0 | stun 2, splash 3, buff 2 | ABIL {role:"V",trigs:["AURA"],auraDmg:0.10,auraDr:0.08} — Aura: +10% de dano e −8% de dano sofrido nos adjacentes. | CELESTIAL, ARCANO | | A espada do Hierofante. |
| 50 | cavaleiroLich | lich | S | Cavaleiro do Rei Lich | morto,coroa,espada,0 | weaken 3, poison 3, exec 1 | FROLE {tr:"UTIL",drain:0.01,drainRad:1.4,drainHeal:0.30} — Inimigos perto perdem 1% do PV por segundo; os vizinhos curam 30% disso. | SOMBRIO, GUERREIRO | | Jurou servir o Rei Lich para sempre. |
| 51 | espadachimF | fantasma | S | Espadachim Fantasma | halfling,capuz,adaga,0 | crit 4, exec 3, slow 1 | ABIL {role:"V",trigs:["PASSIVA"],dodge:0.20} — 20% de esquiva. | SOMBRIO, FERA | | Fica na frente, mas ninguém consegue tocá-lo. |
| 52 | guerreiroTufao | tufao | W | Guerreiro do Tufão | humano,coroa,espada,0 | lift 3, crit 2, splash 2 | ABIL {role:"V",trigs:["PASSIVA"],everyN:3,nKind:"spin",dmgPct:0.7,rad:1.3} — A cada 3 ataques, giro (70%) que faz levitar em volta. | GUERREIRO, ELEMENTAL | **Alado** | Gira no olho do tufão. |

### 4.5 Nível 4 — família distância (20)
| # | id | par | Esc | Papel | Nome | look | Efeitos | Habilidade | Linhagem | Descrição da carta |
|---|---|---|---|---|---|---|---|---|---|---|
| 53 | dragoaArq | dragao | F | A | Arqueira-Dragão Imperial | draconato,coroa,arco,0 | burn 4, splash 3, crit 2 | ABIL {role:"A",trigs:["AO_INVOCAR","ECO"],dmgPct:0.8,targets:4,burnDur:3.0,echoEvery:5,echoPct:0.4} — Ao surgir, chuva de flechas em 4 alvos (80% + queimadura); a cada 5 tiros, Eco 40%. | FERA, ELEMENTAL | Flechas com o fogo do Imperador. |
| 54 | xamaGlacial | glacial | G | M | Xamã Glacial | humano,chifres,cajado,0 | slow 5, splash 3, stun 2 | ABIL {role:"M",trigs:["ECO"],echoEvery:5,echoPct:0.35,slowF:0.42,slowDur:2.2,stunDur:0.6,targets:2} — A cada 5 ataques, avalanche Eco 35% em 2 alvos (lentidão + paralisia). | ARCANO, ELEMENTAL | Fala com a geleira, e a geleira desce. |
| 55 | arautoAbismo | abismo | S | M | Arauto do Abismo | morto,chifres,orbe,0 | weaken 5, crit 3, splash 3 | ABIL {role:"M",trigs:["AO_INVOCAR","MARCA"],dmgPct:0.9,targets:3,markCd:6.0,markDur:3.5} — Ao surgir, fenda em 3 alvos (90%); a cada 6 s, marca o mais forte. | SOMBRIO, ARCANO | Anuncia o Soberano com a voz do vazio. |
| 56 | artilheiroV | vulcano | F | A | Artilheiro Vulcânico | orc,chifres,arco,0 | burn 3, poison 2, splash 3 | ABIL {role:"A",trigs:["PASSIVA"],pierce:2,piercePct:0.5} — O tiro atravessa até 2 inimigos atrás (50%). | GUERREIRO, ELEMENTAL | Canhão de lava nos ombros. |
| 57 | bruxaInferno | inferno | F | M | Bruxa do Inferno | humano,chifres,livro,0 | burn 5, weaken 3, exec 2 | ABIL {role:"M",trigs:["AO_INVOCAR","MARCA"],dmgPct:1.0,targets:3,burnDur:3.0,markChance:0.4,markDur:4.0} — Ao surgir, fogo infernal em 3 alvos (100%); 40% de aplicar Marca. | SOMBRIO, ELEMENTAL | Lê o nome dos condenados nas chamas. |
| 58 | cacadorMamute | mamute | G | A | Caçador de Mamutes | orc,chifres,arco,0 | slow 4, knock 3, crit 2 | ABIL {role:"A",trigs:["MARCA"],markChance:0.35,markDur:3.5} — 35% de aplicar Marca (3,5 s). | FERA, GUERREIRO | Arpão gigante que derruba até mamutes. |
| 59 | profetaRel | arcanjoR | L | M | Profeta do Relâmpago | humano,coroa,livro,0 | chain 4, stun 3, crit 2 | ABIL {role:"M",trigs:["AO_INVOCAR","ECO"],dmgPct:1.0,targets:3,stunDur:0.6,echoEvery:5,echoPct:0.4} — Ao surgir, trovão dourado em 3 alvos (100% + paralisia); a cada 5 ataques, Eco 40%. | CELESTIAL, ARCANO | Profetiza o raio, e o raio cai. |
| 60 | oraculoEcl | eclipseL | L | SUP | Oráculo do Eclipse | elfo,capuz,cajado,0 | buff 4, weaken 3, crit 2 | FROLE {tr:"SUP",shieldLow:0.18,cd:6} — A cada 6 s, escudo de 18% do PV no aliado mais ferido. | CELESTIAL, SOMBRIO | Vê os dois lados do eclipse e protege os seus. |
| 61 | shuriken | ninjaR | S | A | Lançadora de Shuriken Elétricas | halfling,bandana,arco,0 | chain 3, crit 4, exec 2 | FROLE {tr:"A",split:2,splitPct:0.40} — Cada estrela se divide ao acertar: mais 2 alvos com 40%. | SOMBRIO, FERA | Estrelas elétricas que nunca voltam vazias. |
| 62 | arqueiraRoc | roc | W | A | Arqueira do Roc | elfo,coroa,arco,0 | lift 4, crit 3, splash 2 | ABIL {role:"A",trigs:["PASSIVA"],pierce:2,piercePct:0.5,flyBonus:0.20} — Atravessa até 2 inimigos (50%); +20% contra voadores. | FERA, ELEMENTAL | Atira das costas do Roc Ancestral. |
| 63 | geomanteAnc | behemoth | T | M | Geomante Ancestral | orc,chifres,cajado,0 | fract 4, stun 3, splash 2 | ABIL {role:"M",trigs:["PASSIVA"],everyN:4,nKind:"quake",dmgPct:1.2,rad:1.4,stunDur:0.7} — A cada 4 ataques, terremoto (120% + paralisia 0,7 s). | ARCANO, ELEMENTAL | Conduz o Behemoth com a voz da montanha. |
| 64 | djinnaBrasa | ifrit | F | M | Djinna das Brasas | draconato,chifres,orbe,0 | burn 4, lift 2, splash 3 | FROLE {tr:"M",liftEvery:3} — A cada 3 golpes, o alvo levita 1 s; levitando, a queimadura dói em dobro. | ELEMENTAL, ARCANO | Irmã do Ifrit, feita de brasa e vento. |
| 65 | atiradoraTrov | passaroT | R | A | Atiradora do Pássaro-Trovão | humano,bandana,arco,0 | chain 4, stun 2, lift 2 | ABIL {role:"A",trigs:["PASSIVA"],chainLift:true,flyBonus:0.30} — A corrente faz levitar o último alvo; +30% contra voadores. | FERA, ARCANO | Flechas com penas de relâmpago. |
| 66 | feitVentoNegro | ventoNegro | S | M | Feiticeiro do Vento Negro | morto,capuz,orbe,0 | crit 3, exec 3, lift 2 | ABIL {role:"M",trigs:["PASSIVA"],everyN:4,nKind:"sweep",dmgPct:0.8} — A cada 4 ataques, vento negro na coluna do alvo (80% + Levitar em todos). | SOMBRIO, ELEMENTAL | Chama o vento que leva as almas. |
| 67 | balistaObs | senhorObs | T | A | Balista de Obsidiana | anao,coroa,arco,1 | burn 3, fract 3, splash 2 | FROLE {tr:"A",fractHit:1} — Golpes aplicam Fratura. | GUERREIRO, ELEMENTAL | Dispara lanças de obsidiana em brasa. |
| 68 | bruxaPermafrost | gigantG | G | M | Bruxa do Permafrost | humano,capuz,orbe,0 | slow 4, fract 3, stun 1 | FROLE {tr:"CTRL",zoneSlow:0.25} — Inimigos na coluna dela e nas vizinhas andam 25% mais devagar. | ARCANO, SOMBRIO | Onde ela pisa, a terra congela. |
| 69 | sacerdOuro | colossoOuro | L | SUP | Sacerdotisa de Ouro | humano,coroa,cajado,0 | buff 4, fract 2, weaken 2 | FROLE {tr:"SUP",rowHeal:0.12,cd:6} — A cada 6 s, cura 12% do PV dos aliados da fileira dela. | CELESTIAL, ARCANO | Grava as runas que dão vida ao Colosso. |
| 70 | xamaIlha | tartaruga | N | SUP | Xamã da Ilha Viva | orc,folhas,cajado,0 | buff 3, poison 2, slow 2 | FROLE {tr:"SUP",auraRegen:0.02} — Vizinhos recuperam 2% do PV por segundo. | CELESTIAL, ARCANO | Vive nas costas da Tartaruga Ancestral. |
| 71 | runistaTrov | golemT | R | M | Runista do Trovão | anao,chapeu,livro,1 | stun 3, chain 3, fract 2 | ABIL {role:"ARM",trigs:["AO_INVOCAR","ECO"],trap:"runa",trapCd:7.5,trapMax:2,dmgPct:1.0,stunDur:0.8,echoChance:0.30,echoPct:0.5,rad:1.0} — Grava runas de raio (máx. 2, paralisia) com 30% de Eco 50%. | ARCANO, GUERREIRO | Escreveu as runas que movem o Golem. |
| 72 | senhoraCripta | cripta4 | S | M | Senhora da Cripta | morto,coroa,cajado,0 | weaken 3, exec 2, fract 2 | ABIL {role:"INV",trigs:["AO_INVOCAR"],minion:"esqueleto",mHp:0.8,mDmg:0.6,mRate:1.0} — Invoca 1 Esqueleto forte até o fim da onda. | SOMBRIO, ARCANO | Rainha dos ossos que o Senhor da Cripta guarda. |

### 4.6 Nível 4 — família frente (16)
| # | id | par | Esc | Nome | look | Efeitos | Habilidade | Linhagem | Alado | Descrição da carta |
|---|---|---|---|---|---|---|---|---|---|---|
| 73 | campeaoElem | avatar | R | Campeão dos Elementos | elfo,coroa,espada,0 | burn 2, chain 2, slow 2 | FROLE {tr:"V",tri:1} — Golpes contam como Fogo, Gelo e Raio. | ELEMENTAL, GUERREIRO | | A espada que o Avatar forjou. |
| 74 | marteloTrov | trovao | R | Martelo do Trovão | anao,coroa,martelo,1 | chain 3, stun 3, crit 2 | ABIL {role:"V",trigs:["PASSIVA"],everyN:4,nKind:"stomp",dmgPct:1.0,rad:1.3,stunDur:0.6} — A cada 4 ataques, pisada elétrica em área (100% + paralisia 0,6 s). | ARCANO, CELESTIAL | | O braço do Senhor do Trovão. |
| 75 | paiFloresta | vida | N | Pai da Floresta | elfo,folhas,martelo,1 | poison 4, knock 3, buff 2 | ABIL {role:"V",trigs:["AURA","PASSIVA"],hpMul:0.50,auraHeal:0.03} — +50% de vida; cura 3% do PV/s dos adjacentes (teto de cura). | FERA, CELESTIAL | | Companheiro da Mãe da Floresta. |
| 76 | campeaoAurora | serafim | L | Campeão da Aurora | humano,coroa,espada,0 | splash 4, crit 4, buff 2 | ABIL {role:"V",trigs:["AURA","ULTIMO_SUSPIRO"],auraDmg:0.15,dmgPct:1.8,healPct:0.20,rad:1.8} — Aura: +15% de dano; ao cair, pulso solar (180% + cura 20%). | CELESTIAL, GUERREIRO | **Alado** | Leva a espada que o Serafim abençoou. |
| 77 | guardaFenix | fenixI | F | Guarda da Fênix Imperial | draconato,elmo,lanca,0 | burn 3, crit 3, splash 2 | FROLE {tr:"V",selfRebirth:0.30,rebirthBlast:1.0} — Ao cair, renasce 1 vez por onda com 30% do PV e solta uma onda de fogo. | CELESTIAL, ARCANO | **Alado** | Guarda imperial com asas de fênix. |
| 78 | cometa | supernova | R | Cometa Vivo | humano,elmo,punhos,0 | burn 3, chain 3, stun 2 | FROLE {tr:"V",combo:4,comboStun:0.6} — A cada 4 socos no mesmo alvo, explosão estelar em área com paralisia de 0,6 s. | ELEMENTAL, GUERREIRO | | Cai do céu como uma estrela e não para de bater. |
| 79 | lanceiraCel | valqC | G | Lanceira Celestial | humano,elmo,lanca,0 | slow 4, crit 4, splash 2 | ABIL {role:"V",trigs:["AO_INVOCAR","PASSIVA"],dmgPct:1.8,slowF:0.5,slowDur:3.0,flyBonus:0.30} — Ao surgir, investida glacial (180% + lentidão); +30% contra voadores. | CELESTIAL, GUERREIRO | **Alado** | A lança que segue o estandarte da Valquíria. |
| 80 | guerreiroLev | leviata | G | Guerreiro Leviatã | draconato,chifres,lanca,0 | slow 4, chain 3, stun 2 | FROLE {tr:"V",pierceBehind:0.6} — A lança atinge também o inimigo logo atrás (60%). | ARCANO, GUERREIRO | | Saiu do mar gelado junto com o Leviatã. |
| 81 | cavaleiraBanshee | banshee | S | Cavaleira Banshee | morto,coroa,espada,0 | slow 3, weaken 4, crit 3 | ABIL {role:"V",trigs:["MARCA","ULTIMO_SUSPIRO"],markChance:0.5,markDur:4.0,dmgPct:1.8,rad:1.8} — 50% de aplicar Marca (4 s); ao cair, grito que fere em volta (180%). | SOMBRIO, GUERREIRO | | A guarda morta da Rainha Banshee. |
| 82 | guardiaoRaiz | arvoreS | N | Guardião da Raiz Sagrada | elfo,folhas,maca,0 | stun 3, poison 3, knock 2 | ABIL {role:"V",trigs:["AO_INVOCAR","PASSIVA"],hpMul:0.60,tauntDur:3.0} — +60% de vida; ao surgir, provoca a coluna por 3 s. | FERA, CELESTIAL | | As raízes da Árvore Sagrada feitas guerreiro. |
| 83 | hidraGuerra | hidra | N | Hidra de Guerra | draconato,chifres,punhos,0 | poison 4, chain 2, splash 3 | FROLE {tr:"TANK",thorns:0.25,thornsNb:0.05} — Devolve 25% do dano corpo a corpo com veneno; vizinhos devolvem 5%. | FERA, SOMBRIO | | A hidra que morde em vez de cuspir. |
| 84 | cavaleiroPraga | praga | S | Cavaleiro da Praga | morto,folhas,foice,0 | poison 4, weaken 3, splash 2 | FROLE {tr:"UTIL",antiHeal:5} — Inimigos que ele acerta não recebem cura por 5 s. | SOMBRIO, FERA | | Semeia a praga com a foice. |
| 85 | guardaFarao | farao | T | Guarda do Faraó | humano,coroa,lanca,0 | fract 3, lift 2, slow 3 | ABIL {role:"V",trigs:["PASSIVA"],hpMul:0.50,barrierCd:12} — +50% de vida; Barreira de pedra na própria coluna a cada 12 s. | GUERREIRO, SOMBRIO | | Guarda a tumba do Faraó há mil anos. |
| 86 | cavaleiroWyrm | wyrm | G | Cavaleiro do Wyrm | draconato,elmo,lanca,0 | slow 4, lift 2, chain 1 | ABIL {role:"V",trigs:["PASSIVA"],everyN:4,nKind:"nevasca",dmgPct:0.9} — A cada 4 ataques, golpe com Nevasca garantida no alvo (90%). | FERA, ELEMENTAL | **Alado** | Monta o Wyrm da Nevasca. |
| 87 | cavaleiroPegaso | pegaso | L | Cavaleiro Pégaso | humano,elmo,lanca,0 | buff 2, crit 3, knock 2 | ABIL {role:"V",trigs:["PASSIVA"],everyN:4,nKind:"charge",dmgPct:0.9} — A cada 4 ataques, investida que atravessa a coluna (90%). | CELESTIAL, FERA | **Alado** | O irmão da Rainha Pégaso, que desce para lutar. |
| 88 | guardaSilfide | silfide | N | Guardião Sílfide | elfo,folhas,lanca,0 | poison 3, splash 2, lift 2 | ABIL {role:"V",trigs:["PASSIVA"],dodge:0.20,flyBonus:0.20} — 20% de esquiva; +20% contra voadores. | ARCANO, CELESTIAL | **Alado** | Asas de libélula e lança envenenada. |

## 5. Cobertura (conferida)
**Atiradores por escola e nível** (existentes depois do §1 + novos):
| Nível | F | G | L | N | R | S | T | W | Total (antes) |
|---|---|---|---|---|---|---|---|---|---|
| 2 | artilheira | arpoadora | arautoJ, arqueiraAlada | boreal, cacadoraF | atirador, cacadorT, besteiraT, arqueiroT | facaS | fundibularia | arqueiraV, zarabatana | **14** (3) |
| 3 | canhoneira | valquiria | arqueiraEcl | espinheira | atiradorF | fantasma | balestreira | tufao | **8** (0) |
| 4 | dragoaArq, artilheiroV | cacadorMamute | pegaso | hidra | atiradoraTrov | shuriken | balistaObs | arqueiraRoc | **9** (1) |

**Família × dupla × nível:** cada um dos 88 heróis atuais ganhou um par da família oposta com a mesma receita, então **toda dupla forma frente e distância nos níveis 2, 3 e 4** (36 × 2 no nível 2; 16 × 2 no nível 3 cobrindo as 36 duplas; 36 × 2 no nível 4).
**Frente que acerta voador:** todo V acerta voador parado na muralha (Etapa 2); os **Alados** acertam em toda a coluna: alado, arcanjoV, arcanjo, grifo + 11 novos (cavaleiroG, cavaleiroT, cavaleiroFenix, escudeiraB, guerreiroTufao, campeaoAurora, guardaFenix, lanceiraCel, cavaleiroWyrm, cavaleiroPegaso, guardaSilfide).

## 6. Linhagens dos 88 novos
ARCANO 31 · GUERREIRO 30 · FERA 30 · ELEMENTAL 30 · CELESTIAL 28 · SOMBRIO 27 (176 marcas; a maior tem 17,6%). Somadas às dos heróis atuais (GUERREIRO ~19%), nenhuma linhagem passa de 22%. O executor confere com um script rápido e reporta a tabela final.

## 7. Prompts de arte (Gemini, folha 2×2)
Usar a **habilidade do Gemini para fusões** (instrução de sistema da folha 2×2 C/R/E/L, fundo magenta). Em cada pedido:
1. **Anexar como referência** a arte Lendária do herói par (`public/img/<par>_L.png`) e mais 1 ou 2 heróis da mesma escola, para manter estilo e paleta.
2. Colar a linha do herói abaixo no formato: `School: <escola> (<cor>). Character: <descrição>. Pose: <pose>.`
3. Saída: um PNG/JPG 2×2 → recorte com `python tools/recortar.py` (folha → `<id>_C/R/E/L.png`, 300 px de altura).

Cores das escolas: Fire orange #ff8a3c · Ice light blue #8fd3ff · Light gold #ffe27a · Nature green #86d957 · Lightning violet-blue #b9a3ff · Shadow purple #c06bd9 · Earth brown #c48a4a · Air pale mint #bff6ea.
**Atenção (regra de cor da habilidade):** violeta/roxo só na escola Sombra; os de Raio usam azul-elétrico e branco nas faíscas, sem roxo.

| # | id | Linha para o Gemini |
|---|---|---|
| 1 | artilheira | School: Fire. Character: dwarf woman artillerist, bandana, blacksmith apron, heavy rune-carved crossbow firing flaming bolts that burst into sparks. Pose: kneeling and firing. |
| 2 | magoSolar | School: Light. Character: young human sun mage, small sun crown, open glowing book, sun-ray beam from the pages. Pose: casting with one hand raised. |
| 3 | xamaMagma | School: Fire. Character: orc shaman with curved horns, bone-and-obsidian staff, lava dripping from the staff head, lava stones floating. Pose: slamming the staff down. |
| 4 | besteiraT | School: Lightning. Character: goblin crossbow sniper in a hood, crossbow bolts crackling with electric-blue sparks and hail. Pose: aiming. |
| 5 | carpideira | School: Shadow. Character: ghostly hooded mourner woman, ice-blue orb with purple shadow wisps, frozen tears. Pose: wailing while casting. |
| 6 | arautoJ | School: Light. Character: human herald with a golden circlet, ornate golden crossbow, scroll of judgment at the belt. Pose: shooting a glowing bolt. |
| 7 | cacadoraF | School: Nature. Character: elf huntress with a leaf hood, wooden longbow, a wolf companion beside her, green venom arrows. Pose: drawing the bow. |
| 8 | pestilente | School: Shadow. Character: goblin plague alchemist in a hood and beak mask, throwing a bubbling green-purple flask. Pose: throwing. |
| 9 | arqueiroT | School: Lightning. Character: human monk archer with a bandana, bow with electric-blue string, lightning arrows. Pose: dynamic shot mid-jump. |
| 10 | facaS | School: Shadow. Character: halfling knife thrower with a bandana, belts of throwing knives crackling with purple lightning. Pose: throwing two knives. |
| 11 | bruxaCrep | School: Shadow. Character: undead witch queen with a thin crown, open black grimoire, twilight purple runes. Pose: reading a curse aloud. |
| 12 | arqueiraV | School: Air. Character: elf archer in a light hood, pale mint wind ribbons around a curved bow, arrows riding a small whirlwind. Pose: spinning shot. |
| 13 | fundibularia | School: Earth. Character: dwarf woman slinger with a bandana, granite sling stones, pouch of rocks. Pose: whirling the sling. |
| 14 | miragem | School: Air. Character: desert mage in a light hood, glowing orb with sand and heat-haze mirage around him. Pose: casting a sand swirl. |
| 15 | zarabatana | School: Air. Character: goblin hunter in a hood with a long blowgun, darts carried by a breeze. Pose: crouching and blowing a dart. |
| 16 | vidreira | School: Earth. Character: human glassblower mage with a bandana, glowing obsidian-glass orb, shards of volcanic glass. Pose: shattering the orb forward. |
| 17 | arpoadora | School: Ice. Character: orc huntress with a horned helmet, heavy harpoon-crossbow with an ice-tipped harpoon and chain. Pose: firing the harpoon. |
| 18 | capelao | School: Light. Character: human chaplain with a small crown, granite-stone mace, golden holy light shield glow. Pose: blessing with the mace raised. |
| 19 | musgo | School: Earth. Character: elf woman druid with a leaf crown, staff covered in moss and small stones, green healing motes. Pose: casting a heal. |
| 20 | ressoadora | School: Earth. Character: dwarf woman with a wide hat, staff topped with a ringing stone bell, ground-tremor rings. Pose: striking the ground. |
| 21 | necrolatra | School: Shadow. Character: hooded undead bone priest with a skull staff, skeleton hand rising from the ground. Pose: summoning. |
| 22 | arqueiraAlada | School: Light. Character: elf archer with a silver winged helmet and silver mechanical wings, silver longbow aimed at the sky. Pose: shooting upward. |
| 23 | caldeireiro | School: Ice. Character: dwarf warrior in boiler armor with steam vents, frosty hammer releasing cold steam. Pose: hammer swing. |
| 24 | lenhador | School: Nature. Character: orc lumberjack with a leaf headband, glowing ember axe with green venom on the blade. Pose: overhead chop. |
| 25 | punhoPlasma | School: Lightning. Character: goblin brawler with a bandana and huge plasma gauntlets, orange-and-electric-blue plasma arcs. Pose: punching forward. |
| 26 | guardaNevasca | School: Ice. Character: human royal guard with an ice helmet, frost spear, snowflake cape. Pose: lunging thrust. |
| 27 | laminaCristal | School: Light. Character: elf swordswoman with a crystal helmet, translucent crystal blade glowing gold. Pose: graceful slash. |
| 28 | ursoBoreal | School: Ice/Nature. Character: human rider with antler helmet on a white polar bear, ice spear. Pose: bear charging. |
| 29 | cruzada | School: Light. Character: human crusader woman in white-and-gold armor with a sun mace. Pose: shield bash and mace raised. |
| 30 | sentinelaB | School: Nature. Character: elf sentinel in bark armor with a leaf crown and spear, small vines around the legs. Pose: defensive stance thrusting. |
| 31 | carrasco | School: Shadow. Character: hooded executioner with a large grey axe, purple shadow wisps. Pose: heavy downward strike. |
| 32 | lanceiroR | School: Lightning. Character: elf lancer with a helmet, long spear crackling with electric-blue arcs between targets. Pose: piercing thrust. |
| 33 | dervixe | School: Fire. Character: human desert dancer with a bandana and curved scimitar, spinning ring of hot wind and embers. Pose: spinning attack. |
| 34 | cavaleiroG | School: Air. Character: human knight with large frost-wind wings, ice-mint sword, flowing cape. Pose: flying slash upward. |
| 35 | guardaVento | School: Nature. Character: elf guardian woman with a leaf crown, spear, leaves swirling in the wind. Pose: dodging spin. |
| 36 | cavaleiroT | School: Lightning. Character: human knight riding a storm griffin, lance crackling with electric-blue lightning. Pose: diving charge. |
| 37 | canhoneira | School: Fire. Character: dwarf woman with a bandana carrying a hand cannon that fires magma balls, lava smoke. Pose: firing with recoil. |
| 38 | atiradorF | School: Lightning. Character: goblin storm archer with horned hood, bow shooting an arrow that splits into three in the wind. Pose: shooting into the wind. |
| 39 | espinheira | School: Nature. Character: elf archer with a thorn crown, bow of living thorns, burning thorn arrows. Pose: drawing the bow. |
| 40 | arqueiraEcl | School: Light/Shadow. Character: elf archer in a half-gold half-dark hood, eclipse bow, arrow half sunlight half shadow. Pose: shooting. |
| 41 | profetisaV | School: Light. Character: human prophetess with a small crown and a feathered staff, soft golden wind and feathers. Pose: casting a heal. |
| 42 | balestreira | School: Earth. Character: dwarf woman with a stone helmet operating a heavy ballista-crossbow of granite. Pose: firing. |
| 43 | vizir | School: Earth. Character: human desert vizier with a jeweled crown and snake staff, sandstorm swirling around. Pose: commanding the sand. |
| 44 | cavaleiroFenix | School: Fire. Character: human knight with phoenix-fire wings, flaming sword. Pose: rising slash. |
| 45 | guardiaoArc | School: Lightning. Character: dwarf guardian with a beard and runed helmet, lightning-and-fire hammer. Pose: stomping the ground. |
| 46 | cavaleiroE | School: Ice. Character: elf knight with an ice crystal helmet and frozen lance, frost mist. Pose: freezing charge. |
| 47 | escudeiraB | School: Ice. Character: human shield-maiden with icy feathered wings, sword and round shield. Pose: flying shield strike. |
| 48 | entGuerreiro | School: Nature. Character: walking tree warrior with a leaf crown and a wooden hammer, bark beard. Pose: swinging the hammer. |
| 49 | campeaoD | School: Light. Character: human champion with a golden crown and golden greatsword, small halo. Pose: heroic slash. |
| 50 | cavaleiroLich | School: Shadow. Character: undead knight with a dark crown and rune sword, green-purple soul wisps. Pose: draining strike. |
| 51 | espadachimF | School: Shadow. Character: halfling phantom swordsman in a tattered hood, two spectral daggers, half-transparent body. Pose: dodge and slash. |
| 52 | guerreiroTufao | School: Air. Character: human warrior with a wind crown and mint wind wings, sword inside a spinning tornado. Pose: spin attack. |
| 53 | dragoaArq | School: Fire. Character: dragonborn queen archer with a crown, dragon-bone longbow, rain of flaming arrows. Pose: shooting upward. |
| 54 | xamaGlacial | School: Ice. Character: human shaman with horned fur hood and glacier staff, avalanche of ice shards. Pose: casting. |
| 55 | arautoAbismo | School: Shadow. Character: undead herald with long horns, void orb, purple rift opening. Pose: raising the orb. |
| 56 | artilheiroV | School: Fire. Character: orc artillerist with horns, lava cannon on the shoulder, ash smoke. Pose: firing. |
| 57 | bruxaInferno | School: Fire. Character: human witch with small horns and a burning grimoire, hellfire flames (orange-red, no purple). Pose: reading and casting. |
| 58 | cacadorMamute | School: Ice. Character: orc hunter with mammoth-tusk helmet, giant harpoon launcher, frost. Pose: launching the harpoon. |
| 59 | profetaRel | School: Light. Character: human prophet with a golden crown and lightning-gold book, golden thunderbolt. Pose: calling the lightning. |
| 60 | oraculoEcl | School: Light/Shadow. Character: elf oracle in a half-light half-dark hood, eclipse staff, shield of light. Pose: protective casting. |
| 61 | shuriken | School: Shadow. Character: halfling ninja with a bandana throwing electric shuriken (purple-and-blue sparks). Pose: throwing mid-air. |
| 62 | arqueiraRoc | School: Air. Character: elf archer queen with a feathered crown, giant-feather bow, arrows with wind trails. Pose: shooting from a high jump. |
| 63 | geomanteAnc | School: Earth. Character: ancient orc geomancer with stone horns and a mountain-rock staff, floating boulders. Pose: making the ground quake. |
| 64 | djinnaBrasa | School: Fire. Character: dragonborn djinn woman with horns, lower body of fire and wind, ember orb. Pose: casting a fire whirl. |
| 65 | atiradoraTrov | School: Lightning. Character: human archer with a bandana and thunderbird feathers, lightning arrows. Pose: shooting. |
| 66 | feitVentoNegro | School: Shadow. Character: undead hooded sorcerer with a dark orb, black wind full of purple souls. Pose: casting a dark gust. |
| 67 | balistaObs | School: Earth. Character: dwarf king with a beard and obsidian crown firing an obsidian ballista with glowing lava bolts. Pose: firing. |
| 68 | bruxaPermafrost | School: Ice. Character: human witch in a frost hood with a cracked ice-rock orb, frozen ground under her. Pose: casting. |
| 69 | sacerdOuro | School: Light. Character: human priestess with a golden crown and golden rune staff, glowing gold runes. Pose: blessing. |
| 70 | xamaIlha | School: Nature. Character: orc shaman with a leaf headdress and coral-and-wood staff, small island plants on the shoulders. Pose: healing. |
| 71 | runistaTrov | School: Lightning. Character: dwarf runist with a beard and wide hat, open book, glowing electric-blue runes floating. Pose: carving a rune. |
| 72 | senhoraCripta | School: Shadow. Character: undead queen with a bone crown and skull staff, skeletons rising. Pose: summoning. |
| 73 | campeaoElem | School: Lightning. Character: elf champion with a crown and a sword with three elements (fire, ice, lightning). Pose: elemental slash. |
| 74 | marteloTrov | School: Lightning. Character: dwarf lord with a beard and crown, giant lightning hammer. Pose: thunder stomp. |
| 75 | paiFloresta | School: Nature. Character: elf forest father with a leaf crown and wooden hammer, flowers growing on his armor. Pose: guarding swing. |
| 76 | campeaoAurora | School: Light. Character: human champion with golden wings and crown, radiant greatsword. Pose: flying slash. |
| 77 | guardaFenix | School: Fire. Character: dragonborn imperial guard with phoenix wings, flaming lance. Pose: diving thrust. |
| 78 | cometa | School: Lightning. Character: human brawler with a star helmet, fists of falling-star fire and lightning. Pose: meteor punch. |
| 79 | lanceiraCel | School: Ice. Character: human celestial lancer with white-ice wings, ice lance. Pose: aerial charge. |
| 80 | guerreiroLev | School: Ice. Character: dragonborn sea warrior with horns and a frost trident-lance, splashing icy water. Pose: thrust. |
| 81 | cavaleiraBanshee | School: Shadow. Character: undead knight woman with a crown and ghostly sword, screaming purple spirits. Pose: slash. |
| 82 | guardiaoRaiz | School: Nature. Character: elf root guardian in wooden armor with a root mace, roots crawling from the feet. Pose: defensive slam. |
| 83 | hidraGuerra | School: Nature. Character: dragonborn hydra warrior with three snake heads on the armor, venom fists. Pose: double punch. |
| 84 | cavaleiroPraga | School: Shadow. Character: undead plague knight with a leaf-rot hood and a scythe, green-purple plague mist. Pose: reaping. |
| 85 | guardaFarao | School: Earth. Character: human pharaoh guard with a golden headdress and sandstone spear. Pose: guarding thrust. |
| 86 | cavaleiroWyrm | School: Ice. Character: dragonborn knight riding a small frost wyrm, ice lance, snow breath. Pose: diving charge. |
| 87 | cavaleiroPegaso | School: Light. Character: human knight riding a white pegasus, golden lance. Pose: charging through. |
| 88 | guardaSilfide | School: Nature. Character: elf guardian with dragonfly wings, leaf crown, poison spear. Pose: flying thrust. |

## 8. Checklist do executor (Etapa 5)
1. **Antes de copiar uma habilidade, confira se o campo é genérico:** `grep` pelo nome do campo em `src/battle/` (ex.: `pierce`, `everyN`, `nKind`, `split`, `fractHit`, `tri`, `bridge`, `selfRebirth`, `liftEvery`, `combo`, `pierceBehind`, `thorns`, `antiHeal`, `drain`, `bossMul`, `killMana`). Se a lógica checar o id do herói (ex.: `u.cls==="pegaso"`), generalize para "quem tem o campo", **sem mudar o comportamento do herói original**, e teste o original no bot. Se não der, use só os efeitos (`fx`) e anote no relatório.
2. Linha do `ROSTER`: `[id, nível, escola, nome, look, h, h2, d, c, a, efeitos, descrição da carta, rec]`, com `h,h2` e `rec` copiados do par. Acrescentar o campo de família (ex.: tabela `FAMILY[id]="fr"|"di"`, calculada pelo papel de combate) em vez de mudar o formato da linha.
3. `RES[nível][dupla]` vira `{fr:id, di:id}`; ajustar **todos** os usos (`grep "RES\["` em `src/` e `tools/`).
4. `fusionOf`: família do alvo `b`; se `heroTRole(b)==="CAT"`, usar a do outro; se os dois forem CAT, `di`. Prévia mostra o herói que vai sair.
5. Arte: até chegar, o novo usa a arte do par (`artKey` do par) + um selo pequeno de família (flecha = distância; escudo = frente). Sem arte nova não pode quebrar nada.
6. Grimório: pares lado a lado; total 176 fundidos (880 versões). Atualizar textos que dizem "88 fundidos".
7. `WINGED` e regra Alado (§1.3) entram na Etapa 2 se ela ainda não tiver rodado; senão, na 5.
8. Validar: `npm run build`, `node --check`, smoke, `test-replay.js` 6/6, bot `DET=1` N≥40 (jobs da Etapa 1 + `make-jobs-herois.js` + `make-jobs-t4.js`), níveis 4 dentro de ±15% da média; tabela antes/depois com `flyShare`.
9. GDD: §3 (regra de família e tabelas 3.2–3.4 com os dois resultados), §4 (880 versões), §5 (Alado e `ROLE_OVERRIDE`), §11, §13.
