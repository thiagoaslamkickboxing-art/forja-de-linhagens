# Arquitetos: arte e aba (complemento do `docs/PLANO_ARQUITETOS.md`)

## 1. Identidade visual dos Arquitetos

Os Arquitetos são o jogador, não heróis. Precisam parecer **outra família** sem sair do estilo do jogo.

**Traços comuns aos 8 (o que diz "isto é um Arquiteto"):**
- **medalhão:** bronze no peito, com o **Selo do Arquiteto** (um compasso aberto sobre uma bigorna);
- **ferramenta de construção arcana na mão:** compasso, esquadro, prumo, cinzel, régua ou planta enrolada. É a "arma" dele;
- **planta mágica:** uma folha de pergaminho flutuando atrás, com linhas douradas que brilham na cor da escola;
- **figurino:** manto longo de construtor-mago com bolsos e cinto de ferramentas, sem armadura pesada;
- **proporção:** chibi como os heróis, mas **retrato de meio corpo para cima** (busto até a cintura). O enquadramento já separa a aba dos heróis.

**Brilho:** a planta e a ferramenta brilham, mas tudo fica dentro do contorno escuro. Nada vaza para o fundo (mesma regra das cartas).

## 2. Instrução de sistema (Google AI Studio)
```
You create portrait art for the "Architects" of a fantasy mobile card game. Output ONE single character per image.
Framing: waist-up portrait (head to waist), centered, 3/4 front view facing the viewer, character fills about 80% of the height.
Style: chibi fantasy, big head, thick dark outline, hand-painted shading, vibrant saturated colors, readable at small size. Match the attached reference images.
Every Architect shares: a bronze medallion on the chest engraved with an open compass over an anvil; an arcane construction tool in hand (described per character); a floating parchment blueprint behind one shoulder with glowing lines in the school color; a long builder-mage coat with tool belt and pockets; no heavy armor.
Background: solid flat pure magenta #FF00FF, no gradient, no floor, no shadow, no text, no border.
GLOW RULE: all glow, runes, sparks and blueprint lines stay inside the dark outline or touch the silhouette; nothing spills onto the background. Never use magenta, pink or bright purple on the character.
```

Salvar em `img/novas/arch_<escola>.jpg`. Depois do recorte, vira `public/img/arch_<escola>.png`, por exemplo `arch_F.png`.

## 3. Retratos (um bloco por vez)

### arch_F — Arquiteto da Brasa
```
Character: Arquiteto da Brasa — a broad-shouldered dwarf architect with a short braided ember-red beard, soot on the cheeks, a heat-scorched leather coat with brass buttons, holding a glowing brass compass whose tip drips molten metal; the blueprint behind him shows a falling meteor drawn in burning orange lines. Palette: ember orange, brass, dark leather, red. AVOID: helmet, axe, Forjador Rúnico apron look.
```

### arch_G — Arquiteta do Gelo
```
Character: Arquiteta do Gelo — a calm young woman architect with short silver-white hair and frost-rimmed round glasses, a long pale-blue coat with white fur collar, holding a crystal T-square that leaves a trail of frost; the blueprint behind her shows two frozen columns drawn in icy blue lines. Palette: ice blue, white, silver. AVOID: crown, gown, wand.
```

### arch_L — Arquiteto da Aurora
```
Character: Arquiteto da Aurora — a gentle elder human architect with a neat white beard, a cream-and-gold coat embroidered with sunrise lines, holding a golden plumb bob that glows like a small sun; the blueprint behind him shows a domed sanctuary drawn in warm gold lines. Palette: cream, warm gold, soft white. AVOID: halo, wings, priest mitre.
```

### arch_N — Arquiteta do Bosque
```
Character: Arquiteta do Bosque — a cheerful halfling woman architect with curly brown hair tied with a twig, a moss-green coat with leaf-shaped pockets, holding a living wooden measuring rod sprouting small leaves; the blueprint behind her shows roots spreading in glowing green lines. Palette: moss green, bark brown, cream. AVOID: elf ears, antlers, druid staff.
```

### arch_R — Arquiteto da Tempestade
```
Character: Arquiteto da Tempestade — a wiry gnome architect with wild spiky white hair, brass goggles on the forehead, a navy coat with copper rivets and a coil of copper wire on the belt, holding a copper chisel crackling with electricity; the blueprint behind him shows a lightning circuit drawn in electric yellow lines. Palette: navy, copper, electric yellow. AVOID: wizard hat, long beard, staff.
```

### arch_S — Arquiteta das Sombras
```
Character: Arquiteta das Sombras — a mysterious woman architect with a deep navy hood that shadows the eyes, a faint smile, a long black coat with teal-stitched seams, holding a dark folding ruler whose markings glow teal; the blueprint behind her shows a crescent moon over a city drawn in teal lines. Palette: navy, black, teal. AVOID: skull, scythe, purple.
```

### arch_T — Arquiteto da Montanha
```
Character: Arquiteto da Montanha — a huge gentle stone-skinned half-giant architect with a mossy granite brow, an ochre work coat with heavy pockets, holding a stone mason's square with amber-glowing runes; the blueprint behind him shows a fortified wall drawn in amber lines. Palette: granite grey, ochre, amber, moss. AVOID: golem body, crown, hammer weapon.
```

### arch_W — Arquiteta dos Ventos
```
Character: Arquiteta dos Ventos — an agile young woman architect with long teal hair blowing sideways, a light white-and-teal coat with fluttering coattails, holding a brass drafting compass spinning like a tiny windmill; the blueprint behind her shows swirling wind currents drawn in teal lines. Palette: white, teal, sky blue, brass. AVOID: wings, elf ears, bow.
```

## 4. Ícones de habilidade (`ico_arch_<escola>`, para o botão da batalha)

Mesmo estilo-base dos ícones de interface (`docs/PLANO_VISUAL_PASSE.md` §8): *"Fantasy mobile game UI asset, hand-painted, thick dark outline, single object, centered, pure flat magenta #FF00FF background, no text"*. Gerar em 1024 px; o recorte reduz para 128 px.

| Chave | Prompt |
|---|---|
| ico_arch_F | blazing meteor with a brass compass ring around it |
| ico_arch_G | ice crystal pillar cracking with frost shards |
| ico_arch_L | small golden dome sanctuary with sun rays |
| ico_arch_N | twisting glowing green roots forming a knot |
| ico_arch_R | copper lightning bolt inside a gear |
| ico_arch_S | dark crescent moon with a teal target mark |
| ico_arch_T | stone wall segment with glowing amber runes |
| ico_arch_W | spiral gust of wind with a feather |

## 5. Peças de interface da aba (opcionais; a aba funciona sem elas)

| Chave | Prompt | Uso |
|---|---|---|
| arc_mesa | wide drafting table top made of dark wood with bronze corners and pinned glowing blueprint, empty center (9-slice, magenta center) | fundo do cartão grande |
| arc_pedestal | round bronze-and-stone portrait pedestal with compass engravings, empty top | base do retrato |
| arc_selo | open bronze compass over an anvil, medallion emblem | ícone da aba "Arquitetos" e do selo no deck |
| arc_marco | small bronze hexagonal milestone node, empty center | marcos 4 / 7 / 10 |
| arc_marco_on | same hexagonal node glowing molten gold | marco liberado |

O que já existe e será reaproveitado:
- `frm_barra` + `fx_ui_metal` (barra de XP);
- `btn_ouro` (Evoluir);
- `pas_cadeado` (Arquiteto bloqueado);
- `ico_sch_*` (fallback do retrato).

---

## 6. Aba "Arquitetos" (dentro de Heróis)

**Entrada:** botão segmentado no topo da aba Heróis: **Heróis | Arquitetos**. Mesmo estilo `.cfgSeg`, tipografia Cinzel.

**Layout (de cima para baixo, telas de 360–430 px):**

1. **Cartão do Arquiteto selecionado** (painel `frm_painel`, ou `arc_mesa` quando existir)
   - **Esquerda:**
     - retrato `arch_<escola>` sobre o `arc_pedestal`;
     - leve paralaxe com o giroscópio (`--gx/--gy`), como no Grimório;
     - brilho de fundo na cor da escola (radial, dentro do cartão).
   - **Direita:**
     - nome em Cinzel `--gold-bright`;
     - brasão da escola (`ico_sch_*`);
     - "Nível N/10";
     - barra de XP `frm_barra` com `fx_ui_metal`.
   - **Abaixo, duas caixas lado a lado:**
     - **Ativa:** ícone `ico_arch_*` + nome + texto curto;
     - **Passiva:** ícone da escola + texto.
   - **Trilha de marcos:** três nós `arc_marco` ligados por uma linha de bronze (níveis 4, 7, 10), cada um com uma legenda curta. Os liberados ficam em ouro com pulso suave.
   - **Botões:**
     - **"Evoluir · 340 🪙"** (`btn_ouro`), desativado com o motivo ("faltam 120 XP");
     - **"Equipar no deck atual"** (`btn_pedra`), que vira "Equipado ✓".

2. **Grade dos 8 Arquitetos** (4 × 2)
   - **Miniatura:** retrato em moldura circular de bronze, nível num selo pequeno embaixo e anel na cor da escola.
   - **Bloqueado:** silhueta escurecida + `pas_cadeado` + "Libera com o reino X".
   - **Equipado no deck atual:** selo `arc_selo` no canto.

3. **Rodapé:** a frase "O Arquiteto não entra em campo: sua habilidade carrega com os abates."

**No deck (aba Heróis):** à esquerda das 6 vagas, um **selo redondo** (`arc_selo` + mini-retrato) com a legenda "Arquiteto". Tocar abre a grade acima para escolher.

**Na batalha:** o botão do Meteoro (`bSpell`) vira o do Arquiteto.
- **Ícone:** `ico_arch_*` no centro e o anel de carga na cor da escola. O anel continua com o `conic-gradient` atual.
- **Carga cheia:** o retrato pisca uma vez e o anel ganha brilho.
- **Ao usar:**
  - faixa curta com o nome da habilidade (o `G.banner` atual, na cor da escola);
  - planta mágica dourada desenhando-se sobre o campo por 0,4 s (efeito novo em `src/render/fx.js`, só visual).

**Cores por escola** (anel, brilho e linhas da planta):

| Escola | F | G | L | N | R | S | T | W |
|---|---|---|---|---|---|---|---|---|
| Cor | #ff8a3c | #a8e4ff | #ffe28a | #86d957 | #ffe55c | #4fd1c5 | #e0b27a | #7fe0d0 |

**Acessibilidade e desempenho:**
- **Toque:** área mínima de 44 px.
- **Rótulos:** `aria-label` em cada miniatura ("Arquiteta do Gelo, nível 3").
- **Efeitos leves:** com "Efeitos: Baixo" ou redução de movimento, sem paralaxe e sem pulso.
