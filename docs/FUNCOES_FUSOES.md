# Funções das fusões (etapa 2 do `docs/PLANO_ARQUITETOS.md`)

Decididas pelo Thiago, uma a uma. Os números são o ponto de partida; o valor final sai do bot (`DET=1`).

**Regras gerais:**
- toda cura respeita o `HEAL_CAP_PER_SEC`;
- no máximo 1 reviver por onda, somando todas as fontes;
- catalisador não acumula consigo mesmo.

| Nível | id | Herói | Receita | Papel | Função decidida |
|---|---|---|---|---|---|
| 2 | altacleriga | Alta Clériga | LL | SUP (cura) | **Cura da fileira:** a cada 6 s, cura ~12% do PV dos aliados da fileira dela |
| 2 | oraculo | Oráculo de Cristal | GL | SUP (escudo) | **Escudo no mais ferido:** a cada 7 s, escudo de ~15% do PV no aliado mais ferido |
| 3 | hierofante | Hierofante Dourado | LL+LR | SUP (reviver) | **Reviver por onda:** levanta o 1º aliado abatido com 40% do PV (1×/onda, limite global) |
| 2 | bosque | Guardiã do Bosque | LN | SUP (cura) | **Regeneração em aura:** vizinhos recuperam ~2% do PV/s (dentro do teto) |
| 2 | forja | Forjador Rúnico | FF | CAT | **Ao fundir: +2 níveis** na partida (os de nível 1 dão +1) |
| 2 | vapor | Mago do Vapor | FG | CAT | **Ao fundir: reação** — os golpes do resultado também aplicam queimadura e lentidão leves |
| 3 | arquimago | Arquimago da Tempestade | FR+RR | CAT | **Ao fundir no nível 4: resultado sobe 1 raridade** (teto L) |
| 2 | nevasca | Bruxa da Nevasca | GG | CONTROLE | **Zona lenta permanente:** inimigos na coluna dela e nas vizinhas −30% de velocidade enquanto ela estiver de pé |
| 3 | rainhaE | Rainha do Gelo Eterno | FG+GG | CONTROLE | **Congelar a fileira da frente:** a cada 8 s, 1 s de congelamento (chefe 0,4 s) |
| 3 | furacao | Senhor dos Furacões | GR+NR | CONTROLE | **Puxar para a coluna:** a cada 9 s, puxa os inimigos das colunas vizinhas para a dele |
| 2 | inquisidor | Inquisidor Cinzento | LS | UTIL | **Marca de dano:** marcados recebem +20% de dano de todos os heróis por 4 s |
| 2 | feras | Senhor das Feras | NN | INV | **Invoca um javali** a cada 12 s na coluna dele, que avança e derruba (paralisia 0,6 s) |
| 2 | lamina | Lâmina Relâmpago | RS | UTIL (Arquiteto) | **Carga do Arquiteto:** cada abate dela dá +2 de carga |
| 2 | juiz | Juiz do Trovão | LR | UTIL | **Punição de chefe:** dano ×2 em chefes e elites + paralisia 0,3 s por golpe neles |
| 2 | ceifador | Ceifador do Crepúsculo | SS | UTIL | **Espólio de ouro:** abates dele dão +3 de ouro |
| 3 | anciao | Arquidruida Ancião | LN+NN | INV | **Brotos que fundem:** invoca brotos que valem uma carta de Natureza (nível 1) e podem ser fundidos: **1 broto quando o Arquidruida surge** (Druida nível 1, 1 raridade abaixo da do Arquidruida, nível de evolução dele); com o campo cheio, nasce no início da próxima onda; fica como herói normal. *(07/12/2026: era 1 broto por Arquidruida a cada onda; 3 Arquidruidas davam 3 Druidas grátis por onda e levavam a fusões de nível 4 em toda partida.)* Brotos e tudo o que vier deles **não dão progresso de conta** (descoberta, missões, conquistas, Grimório) |
| 3 | valquiria | Valquíria Boreal | GL+GN | SUP (escudo) | **Escudo na investida:** a cada 7 s, avança e dá escudo de ~12% do PV aos vizinhos |
| 3 | fenix | Invocador da Fênix | FL | V | **Renascer sozinho:** ao cair, renasce 1×/onda com 50% do PV e solta onda de fogo (fora do limite global de reviver) |
| 3 | lich | Rei Lich | NS+SS | UTIL | **Drenar vida:** aura, inimigos próximos perdem 1,5% PV/s; vizinhos curam 30% disso (dentro do teto) |
| 3 | tita | Titã de Magma | FF+FS | ARM | **Tanque de lava:** +40% PV; quem bate nele queima; a cada 8 s, poça de magma na coluna |
| 3 | colosso | Colosso de Espinhos | FN | ARM | **Espinhos que devolvem:** devolve 30% do dano corpo a corpo com veneno; vizinhos devolvem 10% |
| 3 | eclipse | Arcanista do Eclipse | LS | CAT (campo) | **Ponte de reação:** golpes contam como Luz e Sombra, disparando as reações das duas |
| 3 | fantasma | Assassino Fantasma | GS+RS | A | **Caçador de alvos:** ataca o inimigo mais perigoso (curandeiro, xamã, chefe) ignorando a coluna, +30% de dano nele |
| 3 | sultao | Sultão das Areias | FT+GT+LT+TW | CONTROLE | **Tempestade de areia:** a cada 10 s, 3 s na coluna dele e vizinhas: inimigos erram 30% e −25% de velocidade |
| 2 | solar | Cavaleiro Solar | FL | V | **Golpe que cura:** cada golpe cura ele mesmo em 10% do dano (dentro do teto) |
| 2 | cinzas | Druida das Cinzas | FN | M | **Queimada que alastra:** inimigo com queimadura + veneno espalha os dois aos vizinhos ao morrer |
| 2 | plasma | Arauto do Plasma | FR | M | **Cadeia incendiária:** corrente salta +1 alvo e incendeia cada alvo |
| 2 | magma | Berserker de Magma | FS | V | **Fúria:** abaixo de 50% PV, +40% vel. de ataque e empurrão mais longo |
| 2 | boreal | Caçadora Boreal | GN | A | **Caça a voadores:** +50% de dano em voadores, alcança-os nas colunas vizinhas |
| 2 | lanceiroT | Lanceiro da Tormenta | GR | V | **Lança que atravessa:** atinge também o inimigo logo atrás do alvo, com lentidão e choque |
| 2 | espectro | Espectro Gélido | GS | UTIL | **Fragilizar:** golpes aplicam −20% de defesa por 4 s (usar a Fratura da Fase B, se servir) |
| 2 | atirador | Atirador Relâmpago | NR | A | **Flecha que divide:** cada flecha se divide em 3 ao acertar (extras com 40% do dano) |
| 2 | podre | Senhor da Podridão | NS | UTIL | **Anti-cura:** envenenados por ele não recebem cura nem regeneração |
| 2 | mongeT | Monge da Tempestade | RR | V | **Combo de socos:** a cada 5 socos seguidos no mesmo alvo, trovão em área + paralisia 0,6 s |
| 2 | areia | Andarilho das Areias | TW | CONTROLE | **Cegar a fila:** a cada 7 s, inimigos da coluna erram 35% por 3 s |
| 2 | siroco | Arauto do Siroco | FW | M | **Levitar em brasa:** a cada 4 golpes, alvo levita 1 s; levitando, queima em dobro |
| 2 | gelido | Espírito do Vento Gélido | GW | CONTROLE | **Congelar no ar:** inimigos levitando que ele atinge congelam 1 s ao cair |
| 2 | druidaV | Druida dos Ventos | NW | SUP (cura) | **Vento que cura:** a cada 6 s, cura ~6% do PV dos aliados da coluna dele (dentro do teto) |
| 2 | obsidiana | Forjador de Obsidiana | FT | CAT | **Ao fundir: barreira de obsidiana** com vida na coluna do resultado, que queima quem bate |

## Nível 4 (já têm habilidade; ganham papel de suporte/catalisador)

| id | Herói | Hoje | Acréscimo |
|---|---|---|---|
| arvoreS | Guardião da Árvore Sagrada | já cura 5% PV/s em aura e invoca Broto | **papel vira SUP**; sem efeito novo (já é suporte; o plano errou ao não contá-lo) |
| tartaruga | Tartaruga Ancestral | já provoca a coluna e cura 4% PV/s | **papel vira ARM/SUP** + escudo de 10% do PV nos vizinhos a cada 8 s |
| eclipseL | Senhor do Eclipse | já força Eclipse | **catalisador alto:** ao fundir para Deus, o Deus nasce com escudo e o Arquiteto com carga cheia |
| avatar | Avatar dos Elementos | dano elemental em 3 alvos + Eco | **catalisador em campo:** golpes contam como Fogo, Gelo e Raio; reações aliadas +25% de dano |

## Resumo
- **Ligações com o Arquiteto:** Lâmina Relâmpago (abates dão carga) e Senhor do Eclipse (carga cheia ao virar Deus).
- **Curandeiros:**
  - nível 2: Alta Clériga, Guardiã do Bosque, Druida dos Ventos, Cavaleiro Solar (cura só a si mesmo);
  - nível 3: Hierofante (reviver), Rei Lich (dreno);
  - nível 4: Árvore Sagrada, Tartaruga, Serafim, Mãe da Floresta.
- **Escudo:** Oráculo, Valquíria Boreal, Tartaruga, Valquíria Celestial, Colosso de Ouro.
- **Catalisadores:** Forjador Rúnico, Mago do Vapor, Forjador de Obsidiana (nível 2); Arquimago (nível 3); Senhor do Eclipse e Avatar (nível 4).
- **Riscos para o bot:**
  - **Brotos do Arquidruida:** heróis grátis.
  - **Arquimago:** +1 raridade, mexe nas chances de Lendário (`PITY`).
  - **Anti-cura da Podridão:** depende de as curas dos inimigos passarem por um ponto único no código.
  - **Mira do Fantasma:** precisa de um critério de "inimigo perigoso".
