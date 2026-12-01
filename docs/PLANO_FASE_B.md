# Plano da Fase B — Escolas Ar (W) e Terra (T)

> Plano aprovado pelo dono. **Executar à risca.** Onde este plano der um número "inicial", ele pode ser ajustado só pela simulação, para cumprir os critérios da seção 10. Qualquer outra divergência: **parar e perguntar**.
> Ler antes: `GDD.md` e `CLAUDE.md`. Editar só em `src/` (nunca em `dist/`). Um commit por etapa (seção 11).

---

## 0. Resumo
- De 6 para **8 escolas**: **Ar (W)** e **Terra (T)**. **Não usar "A"**, que é o código do papel Atirador. Mesmo motivo do bug antigo com o "S".
- Entram 14 heróis-base, 15 de nível 2, 4 de nível 3, 15 de nível 4 e 2 Deuses. Também entram 2 status novos, 4 reações novas e 1 mecânica nova (Barreira de pedra).
- **Toda arte nova usa o fallback atual** (por escola e papel) até as imagens chegarem. O jogo não pode quebrar sem arte.
- **Nada existente muda de receita.** As receitas atuais de RES[2..5] permanecem iguais.

## 1. Escolas (src/data/heroes.js → SCH)
```
W:{n:"Ar",c:"#bff6ea"}      // branco-menta
T:{n:"Terra",c:"#c48a4a"}   // ocre
```
- **Chaves de receita:** as letras do par em ordem alfabética, F<G<L<N<R<S<T<W. Exemplos: Fogo+Terra = "FT", Ar+Terra = "TW", Ar+Ar = "WW".
- **Varredura obrigatória:** procurar qualquer lista fixa de escolas (`["F","G","L","N","R","S"]`, loops, cores, ícones, filtros da coleção, painel de análise do deck, deck automático, Grimório, conquistas, lacaios por escola, `SCH_SFX`/sons por escola, efeitos visuais por escola) e incluir W e T.

## 2. Status novos (src/data/heroes.js → FX; lógica em src/battle/combat.js `status()`)
| chave | Nome | Efeito |
|---|---|---|
| `lift` | Levitar | Ao aplicar, o inimigo fica parado 1,0 s (chefe ×0,4), recebe +25% de dano de Atiradores (papel A) e tem cooldown de 2,5 s por inimigo. Não se aplica a quem já está levitando. |
| `fract` | Fratura | −20% de armadura por 4 s (não acumula, renova). Mostrar ícone pequeno. |

- **Chance de aplicar:** igual ao padrão do `stun` (`0.12+0.05*nível`, limite 0,3) para `lift`. O `fract` é sempre aplicado.
- **Duração:** respeitar `durMult()` (linhagem ELEMENTAL).
- **Bônus do Ar contra voadores:** todo ataque de herói da escola W causa +30% em inimigos voadores (`e.fly`).
- **Sons:** temporários, enquanto não houver arquivo próprio. `lift` usa `fx_knock`; `fract` usa `fx_weaken`.

## 3. Reações novas (src/battle/combat.js `tryReact()`)
São verificadas **depois** das 5 atuais, com o mesmo `REACT_CFG.cd` e o mesmo multiplicador `rMult`. Constantes num objeto editável `REACT_CFG2`.

| Reação | Gatilho | Efeito (valores iniciais) | Som provisório |
|---|---|---|---|
| **TORNADO DE FOGO** | lift + burn (qualquer ordem) | Coluna inteira do alvo, até 2,5 fileiras: 120% do dano do golpe + burn 2. Remove o lift. | `re_vapor` |
| **NEVASCA** | lift + slow | Raio 1,4: lentidão 60% por 2,5 s + 60% de dano. | `re_estilhacar` |
| **MAGMA** | fract + burn | Poça de lava na posição por 3 s: 25% do dano por segundo a quem pisar. Remove a fract. | `re_praga` |
| **TEMPESTADE DE AREIA** | lift + fract | Raio 1,5: inimigos ficam **cegos** por 3 s (50% de chance de errar ataques em herói e muralha) + 80% de dano. | `re_eclipse` |

- **Texto flutuante:** igual às atuais ("TORNADO DE FOGO!" etc.) e `fxReact` com o efeito visual mais próximo que já existir.
- **Tutorial e Grimório:** se houver lista de reações em texto, incluir as 4 novas.

## 4. Mecânica nova: Barreira de pedra
- **O que é:** um objeto na coluna, numa fileira inimiga, que **bloqueia a passagem** por X s (inicial 3 s). Os inimigos param nela e não a atacam. Voadores passam por cima.
- **Limites:** no máximo 1 barreira por coluna. Desenho simples: muro de pedra ocre com rachaduras, sumindo em poeira.
- **Quem cria:** a Matriarca da Montanha (`montanha`), ao surgir, ergue uma em cada coluna; e o Totem do `xamaP` (seção 5).

## 5. Heróis-base (nível 1) — 14
Formato do ROSTER: `[id, 1, escola, nome, "raça,cabeça,arma,barba", h, h2, d, c, a, fx, descrição, raridade]`.
- **Valores válidos:**
  - raça: humano goblin halfling elfo anao morto draconato orc
  - cabeça: chapeu capuz bandana folhas coroa elmo nenhum chifres
  - arma: cajado orbe adaga maca arco machado foice lanca punhos espada livro martelo
- **Matizes:** Ar h≈170, h2≈190; Terra h≈30, h2≈40.
- **Stats (d, c, a):** usar a média dos heróis nível 1 **do mesmo papel e raridade**; depois a simulação ajusta.

| id | Nome | Esc. | Rar. | Papel | look | fx inicial | Linhagens | Habilidade (ABIL) |
|---|---|---|---|---|---|---|---|---|
| mongeV | Monge do Vento | W | C | V | humano,capuz,punhos,0 | lift 1, crit 1 | GUERREIRO, ELEMENTAL | 15% de esquiva: ignora um golpe recebido |
| aprendizV | Aprendiz do Vento | W | C | CAT | halfling,capuz,orbe,0 | lift 1 | ARCANO, CELESTIAL | AO_FUNDIR: o resultado ganha +15% de velocidade de ataque nesta partida |
| arqueiraC | Arqueira dos Céus | W | R | A | elfo,nenhum,arco,0 | lift 2, crit 1 | GUERREIRO, FERA | Flecha atravessa até 2 inimigos na coluna; +30% contra voadores (já global para W) |
| aeronauta | Gnomo Aeronauta | W | R | ARM | halfling,elmo,martelo,0 | knock 2, lift 1 | ARCANO, GUERREIRO | Armadilha "mina_vento": empurra 0,8 e aplica lift (máx. 2) |
| sacerdV | Sacerdotisa do Vento | W | E | SUP | humano,capuz,cajado,0 | buff 3, lift 1 | CELESTIAL, ARCANO | AURA: +15% de velocidade de ataque e 10% de esquiva nos adjacentes |
| falcoeira | Falcoeira | W | E | INV | humano,capuz,arco,0 | crit 2 | FERA, GUERREIRO | Invoca "falcao": lacaio voador, ataca qualquer coluna, dano 55%, aplica lift |
| djinn | Djinn da Tempestade | W | L | M | morto,coroa,orbe,0 | lift 3, splash 2, chain 1 | ELEMENTAL, ARCANO | AO_INVOCAR + a cada 5 ataques: tornado que percorre a coluna (100% + lift em todos) |
| guardiaoP | Guardião de Pedra | T | C | V | anao,elmo,martelo,1 | fract 1, knock 1 | GUERREIRO, ELEMENTAL | +30% de vida; provoca os inimigos da coluna por 3 s ao surgir |
| aprendizT | Aprendiz Geomante | T | C | CAT | humano,capuz,orbe,0 | fract 1 | ARCANO, ELEMENTAL | AO_FUNDIR: o resultado começa com escudo de 25% da vida nesta partida |
| fundeiro | Fundibulário | T | R | A | goblin,bandana,punhos,0 | fract 2, splash 1 | GUERREIRO, SOMBRIO | Pedras com pequena área; Fratura no alvo principal |
| sapadora | Sapadora | T | R | ARM | anao,elmo,machado,0 | slow 2, fract 1 | GUERREIRO, SOMBRIO | Armadilha "areia_movedica": lentidão 50% + fract (máx. 2) |
| geomante | Geomante | T | E | M | humano,chapeu,cajado,1 | stun 2, splash 2, fract 1 | ARCANO, ELEMENTAL | A cada 4 ataques: terremoto raio 1,3 (110% + stun 0,6 s) |
| xamaP | Xamã das Pedras | T | E | INV | orc,chifres,cajado,0 | fract 1, stun 1 | SOMBRIO, ELEMENTAL | Invoca "totem": lacaio parado que provoca e cria Barreira de pedra na sua coluna a cada 10 s |
| montanha | Matriarca da Montanha | T | L | SUP | humano,coroa,cajado,0 | buff 3, fract 2 | CELESTIAL, ELEMENTAL | AURA: escudo de 3% da vida/s nos adjacentes (conta no `HEAL_CAP_PER_SEC`); AO_INVOCAR: Barreira de pedra em todas as colunas |

- **Contagem das linhagens:** depois de incluir, conte os heróis por linhagem em todos os níveis. Se alguma passar de 22% do total, troque a 2ª tag dos heróis novos que a inflarem (prioridade: não inflar ELEMENTAL).
- **Lacaios novos:** "falcao" e "totem" entram no sistema de lacaios (MART), com fallback de desenho. As regras são as mesmas dos lacaios atuais: não fundem, não movem, cedem a casa.
- **Armadilhas novas:** "mina_vento" e "areia_movedica", com cores W/T no desenho atual de armadilhas.

## 6. Nível 2 — 15 novos (uma por dupla nova)
A escola do resultado define as receitas de nível 3. Esta distribuição equilibra W e T no nível 2: W tem 4 (WW, GW, SW, TW) e T tem 4 (TT, FT, NT, RT).

| receita | id | Nome | Esc. | look | fx inicial | Habilidade |
|---|---|---|---|---|---|---|
| WW | ventania | Dançarino da Ventania | W | elfo,capuz,espada,0 | lift 2, crit 2 | A cada 3 ataques, golpe giratório que aplica lift em volta |
| TT | rochedo | Guardião Rochedo | T | anao,elmo,martelo,1 | fract 2, knock 2 | +35% de vida; golpes aplicam Fratura |
| TW | areia | Andarilho das Areias | W | humano,capuz,lanca,0 | lift 1, fract 1, slow 1 | Favorece TEMPESTADE DE AREIA |
| FW | siroco | Arauto do Siroco | F | humano,chapeu,cajado,0 | burn 2, lift 1, splash 1 | Favorece TORNADO DE FOGO |
| GW | gelido | Espírito do Vento Gélido | W | morto,capuz,orbe,0 | slow 2, lift 1, chain 1 | Favorece NEVASCA |
| LW | alado | Cavaleiro Alado | L | humano,elmo,lanca,0 | buff 2, crit 2 | +30% contra voadores |
| NW | druidaV | Druida dos Ventos | N | elfo,folhas,cajado,1 | poison 2, splash 2 | O vento espalha o veneno para os adjacentes |
| RW | cacadorT | Caçador de Tempestades | R | humano,bandana,arco,0 | chain 2, knock 1, lift 1 | Corrente que aplica lift no último alvo |
| SW | sussurro | Assassino Sussurrante | W | goblin,capuz,adaga,0 | crit 3, exec 2 | 20% de esquiva; crítico aplica lift |
| FT | obsidiana | Forjador de Obsidiana | T | anao,bandana,martelo,1 | burn 2, fract 2 | Favorece MAGMA |
| GT | permafrost | Sentinela do Permafrost | G | orc,elmo,machado,0 | slow 2, knock 1, fract 1 | +25% de vida |
| LT | templario | Templário de Granito | L | humano,elmo,espada,1 | buff 2, fract 1, weaken 1 | AURA: −8% de dano sofrido nos adjacentes |
| NT | raizes | Guardião das Raízes | T | elfo,folhas,maca,0 | poison 2, slow 1, fract 1 | Raízes prendem: slow forte ao acertar |
| RT | sismico | Martelo Sísmico | T | anao,elmo,martelo,0 | stun 2, splash 2 | A cada 4 ataques: tremor (stun em área) |
| ST | cripta | Cavaleiro da Cripta | S | morto,elmo,espada,0 | weaken 2, exec 2 | ULTIMO_SUSPIRO: explode em Fratura em área |

Stats: no padrão dos nível 2 atuais do mesmo papel (papel deduzido pela arma, como já é feito).

## 7. Nível 3 — 4 novos (cobrem as 15 duplas novas)
| id | Nome | Esc. | Receitas (pares de escolas dos nível 2) | look | fx inicial | Habilidade |
|---|---|---|---|---|---|---|
| tufao | Senhor do Tufão | W | WW RW SW NW | humano,coroa,cajado,0 | lift 3, chain 2, splash 2 | A cada 4 ataques, tufão na coluna |
| arcanjoV | Arcanjo dos Ventos | L | LW GW FW | humano,elmo,espada,0 | buff 3, crit 2, lift 2 | AURA: +10% de dano; +30% contra voadores |
| guardiaoM | Guardião da Montanha | T | TT NT ST RT | anao,coroa,martelo,1 | fract 3, knock 3, stun 1 | +40% de vida; Barreira de pedra na própria coluna a cada 12 s |
| sultao | Sultão das Areias | T | TW FT GT LT | humano,coroa,foice,1 | fract 2, lift 2, slow 2 | Favorece TEMPESTADE DE AREIA e MAGMA |

Os pares listados são exatamente as 15 duplas novas. Nenhuma receita de nível 3 existente muda.

## 8. Nível 4 — 15 novos (um por dupla nova)
| receita | id | Nome | Esc. | look | fx inicial | Habilidade única (forte) |
|---|---|---|---|---|---|---|
| WW | roc | Roc Ancestral | W | draconato,coroa,punhos,0 | lift 4, splash 3, knock 3 | AO_INVOCAR: rajada que empurra e aplica lift em todos; a cada 5 s, mergulho na coluna mais cheia |
| TT | behemoth | Behemoth de Pedra | T | orc,chifres,martelo,1 | fract 4, stun 3, knock 3 | +60% de vida; AO_INVOCAR: Barreira de pedra em todas as colunas; ULTIMO_SUSPIRO: terremoto global |
| TW | farao | Faraó das Areias | T | humano,coroa,cajado,0 | fract 3, lift 3, slow 3 | A cada 6 s: Tempestade de Areia na coluna mais cheia (dispara a reação sem precisar dos dois status) |
| FW | ifrit | Ifrit do Siroco | F | draconato,chifres,punhos,0 | burn 4, lift 2, splash 3 | Ataques aplicam lift e burn juntos (gera Tornado de Fogo com frequência) |
| GW | wyrm | Wyrm da Nevasca | G | draconato,chifres,orbe,0 | slow 4, lift 2, chain 2 | Sopro em cone na coluna: Nevasca garantida a cada 4 ataques |
| LW | pegaso | Rainha Pégaso | L | elfo,coroa,lanca,0 | buff 4, crit 3 | AURA: +15% de velocidade e +10% de esquiva; investida que atravessa a coluna |
| NW | silfide | Rainha Sílfide | N | elfo,folhas,orbe,0 | poison 3, splash 3, lift 2 | O vento leva o veneno: a cada abate envenenado, o veneno salta para 2 inimigos |
| RW | passaroT | Pássaro-Trovão | R | draconato,coroa,punhos,0 | chain 4, stun 2, lift 2 | Raios em cadeia aplicam lift; +40% contra voadores |
| SW | ventoNegro | Ceifador do Vento Negro | S | morto,capuz,foice,0 | crit 4, exec 3, lift 1 | 25% de esquiva; abates com crítico ficam invisíveis por 2 s (não são alvo) |
| FT | senhorObs | Senhor de Obsidiana | T | anao,coroa,martelo,1 | burn 3, fract 3, splash 3 | Cada golpe deixa uma poça de Magma (máx. 3 no campo) |
| GT | gigantG | Gigante do Permafrost | G | orc,elmo,machado,1 | slow 3, fract 3, knock 3 | +50% de vida; inimigos congelados que recebem Fratura ficam atordoados 0,8 s |
| LT | colossoOuro | Colosso de Ouro | L | anao,coroa,martelo,0 | buff 3, fract 2, weaken 2 | AURA: escudo de 3% da vida/s (no teto de cura); AO_INVOCAR: purifica os aliados |
| NT | tartaruga | Tartaruga Ancestral | N | orc,folhas,maca,0 | poison 2, slow 3, fract 2 | +70% de vida; provoca a coluna; a ilha nas costas cura os adjacentes (no teto de cura) |
| RT | golemT | Golem do Trovão | R | anao,elmo,punhos,0 | stun 3, chain 3, fract 2 | A cada 4 ataques: pisada elétrica em área (stun + fract) |
| ST | cripta4 | Senhor da Cripta | S | morto,coroa,foice,0 | weaken 3, exec 3, fract 2 | Inimigos mortos viram Barreira de ossos por 2 s (efeito de Barreira de pedra) |

Os nível 4 novos entram no balanceamento entre nível 4 (seção 10): **nenhum** pode ficar >15% acima da média dos 36.

## 9. Deuses — 2 novos + mapa de duplas para 8 escolas
| id | Nome | Esc. | look | fx inicial | Habilidade divina |
|---|---|---|---|---|---|
| ventosD | Deusa dos Ventos | W | elfo,coroa,orbe,0 | lift 5, splash 4, crit 3 | AO_INVOCAR: vendaval global (empurra todos 1,0 e aplica lift). Passiva: aliados têm 15% de esquiva |
| terraD | Deus da Montanha | T | anao,coroa,martelo,1 | fract 5, stun 4, knock 3 | AO_INVOCAR: Barreira de pedra em todas as colunas por 5 s + terremoto global (stun 1 s). Passiva: aliados com −15% de dano sofrido |

Seguem as regras dos Deuses atuais: no máximo 1 em campo, silhueta "???" no Panteão, cena de revelação com fallback, sem variantes de raridade.

**RES[5] final (36 duplas).** As 21 atuais ficam iguais; as 15 novas entram assim:
```
solD:     LL FL LR LN  + LT
infernoD: FF FG FR     + FW
invernoD: GG GL GR     + GT
gaiaD:    NN FN GN NS  + NW
trovaoD:  RR NR RS     + RT
abismoD:  SS FS GS LS  + ST
ventosD:  WW GW LW RW SW
terraD:   TT FT NT TW
```
Total: 5+4+4+5+4+5+5+4 = 36.

## 10. Progressão, economia e validação
- **REALM_UNLOCK:** Reino 3 libera **R + W**; Reino 4 libera **G + T**. Os outros reinos ficam iguais.
- **Migração do save:** quem já venceu o chefe do Reino 2 ganha W liberado; quem venceu o do Reino 3 ganha T. Incrementar `SAVE_VER`. Nada pode ser perdido.
- **Baús, ofertas e recompensas:** incluem os novos pela raridade e pela escola liberada. A garantia de Lendário (PITY) não muda.
- **Grimório e conquistas:** recalcular os totais (heróis de fusão: 54 + 15 + 4 + 15 = 88; × 5 raridades = 440 versões; Deuses: 8). Atualizar `a_glin`/`a_gver` proporcionalmente.
- **Coleção, deck e filtros:** as 8 escolas aparecem em todos os filtros, no painel de análise ("Fusões possíveis: X/36") e no deck automático.
- **Simulação, critérios obrigatórios:**
  1. Combate (bot): vitória por reino dentro de ±5 p.p. da atual; Infinito ±2 ondas.
  2. Heróis-base novos: nenhum >15% acima da média da sua raridade.
  3. Nível 4: rodar o benchmark de nível 4 com os 36; nenhum >15% acima da média.
  4. econ-sim: o ritmo do 1º Lendário e dos 3 Lendários dentro das metas do GDD.
  5. Ajustar **apenas** os números dos heróis, status e reações novos. Nunca mexer em inimigos, tabelas de raridade ou heróis existentes.

## 11. Execução — commits, nesta ordem
1. `fase-b: escolas W/T, varredura de listas fixas` (SCH e todos os lugares com lista de escolas; o jogo roda igual).
2. `fase-b: status lift/fract e bônus contra voadores`.
3. `fase-b: reações novas e Barreira de pedra`.
4. `fase-b: 14 heróis-base, lacaios falcao/totem, armadilhas novas`.
5. `fase-b: nível 2 (15), nível 3 (4), nível 4 (15)`.
6. `fase-b: Deuses ventosD/terraD e RES[5] para 8 escolas`.
7. `fase-b: arenas, migração de save, Grimório, conquistas, coleção`.
8. `fase-b: balanceamento pela simulação` (com a tabela antes/depois).
9. `fase-b: GDD e CLAUDE.md atualizados`.

**Após cada commit:** `npm run build` sem erro; o jogo abre; uma fase completa sem erro no console.

**Teste manual final:**
- forçar via `?debug`/código de teste uma partida com deck W+T;
- conferir cada reação nova;
- formar um nível 4 novo;
- formar um Deus novo (`?god=ventosD` e `?god=terraD`).

## 12. Arte (para o dono gerar depois; o código usa fallback)
**Estilo** (em todas): chibi, corpo inteiro, 3/4 de frente, contorno grosso, fundo magenta #FF00FF.
- **Heróis-base:** 1 imagem cada → `img/novas/<id>.jpg`. As descrições dos 14 já foram entregues ao dono.
- **Fusões** (níveis 2, 3 e 4): **1 folha 2×2 com 4 raridades** (C, R, E, L, na mesma ordem das folhas anteriores) → `img/novas/<id>.jpg`.
- **Deuses:** 1 imagem → `img/novas/<id>.jpg`. Vídeo de fusão divina opcional depois.

Descrições visuais curtas, em inglês, para as fusões e os Deuses:
- ventania: an elegant elf blade dancer spinning in a whirlwind, teal scarves.
- rochedo: a dwarf guardian with a body half made of boulders, giant stone hammer.
- areia: a desert wanderer with a sand-colored hood and spear, swirling sand and wind.
- siroco: a fire mage riding a hot desert wind, flaming scarf, orange and teal.
- gelido: a ghostly wind spirit made of icy mist and snowflakes.
- alado: a winged knight with silver armor and a lance, feathered wings.
- druidaV: an elf druid whose leaves and pollen drift on the wind, green poison clouds.
- cacadorT: a storm hunter with a lightning bow, wind and sparks around.
- sussurro: a goblin assassin in a teal hood, nearly invisible in a gust of wind.
- obsidiana: a dwarf smith with obsidian armor cracked with lava.
- permafrost: an orc sentinel encased in frozen earth and ice, rock and frost axe.
- templario: a granite-armored templar knight with a stone sword and golden runes.
- raizes: an elf root guardian with roots wrapping arms and mace, earthy green.
- sismico: a dwarf with a seismic hammer cracking the ground, yellow sparks.
- cripta: an undead crypt knight with cracked stone armor and a dusty sword.
- tufao: a regal storm lord with a crown, holding a spinning typhoon.
- arcanjoV: a wind archangel with white-teal wings and a radiant sword.
- guardiaoM: a mountain guardian dwarf with a crown of crystal peaks and a huge hammer.
- sultao: a desert sultan with a golden crown, scythe and swirling sandstorm.
- roc: a colossal ancient roc bird with golden crown feathers and storm winds.
- behemoth: a massive stone behemoth with horns and glowing amber cracks.
- farao: a pharaoh of the sands with a golden headdress and a staff of storms.
- ifrit: a fiery ifrit genie with horns, a flame body and a hot wind swirl (original design).
- wyrm: a frost wyrm dragon breathing a blizzard.
- pegaso: a pegasus queen knight with a winged helm and a shining lance.
- silfide: a sylph queen of wind and flowers, translucent wings, green mist.
- passaroT: a giant thunderbird with lightning feathers.
- ventoNegro: a dark wind reaper with a tattered black cloak and a scythe of shadow wind.
- senhorObs: an obsidian lord dwarf, crown of black glass, lava hammer.
- gigantG: a permafrost giant with a frozen rock body and an ice-stone axe.
- colossoOuro: a golden colossus with radiant runes and a crown.
- tartaruga: an ancient giant turtle with a small forested island on its shell.
- golemT: a stone golem crackling with lightning, storm runes.
- cripta4: a lord of the crypt, undead king with a crown and a bone scythe.
- ventosD: a goddess of the winds with flowing white-teal hair turning into gusts, crown of clouds, holding a swirling sky orb.
- terraD: a god of the mountain, a colossal dwarf-like titan of granite with a crown of peaks and a mountain hammer, amber glowing veins.
