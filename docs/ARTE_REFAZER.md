# Prompts para refazer a arte antiga (escolas F G L N R S)

Mesmo formato dos prompts de Ar/Terra (`docs/ARTE_FASE_B.md`):
- cada herói tem raça, silhueta e paleta próprias;
- `AVOID` para não repetir outros heróis nem cair no visual genérico;
- nas folhas, uma progressão concreta por raridade.

Deuses ficam de fora.

## Como usar (Google AI Studio)
1. **Instruções:** cole a instrução de sistema certa (A para herói-base, B para folha de raridades).
2. **Referência de estilo:** anexe 1 ou 2 imagens já aprovadas de Ar/Terra, por exemplo `ventania` e `roc`.
3. **Prompts:** cole **um bloco por vez**.
4. **Onde salvar:** `img/novas/<id>.jpg`. O recorte passa pelo `tools/recortar.py`, como antes.
   - Heróis-base viram `img/<id>.png`.
   - Fusões viram `img/<id>_C/R/E/L.png`.
5. **Ordem da folha:** superior esquerdo C · superior direito R · inferior esquerdo E · inferior direito L.

> As instruções originais usadas em Ar/Terra não estão salvas no repositório. As de baixo foram reconstruídas a partir do padrão do jogo. Se você ainda tem as originais no AI Studio, use as suas e cole só os blocos.

### Instrução de sistema A — herói-base (imagem única)
```
You create character art for a fantasy mobile card game. Output ONE single character per image.
Style: chibi fantasy, cute proportions (big head, small body, about 2.5 heads tall), full body, centered, 3/4 front view facing the viewer, thick dark outline, hand-painted shading, vibrant saturated colors, clean silhouette that reads at small size. Match the style of the attached reference images.
Background: solid flat pure magenta #FF00FF, no gradient, no floor, no cast shadow, no text, no border, no other characters.
Each character has its own race, silhouette and palette exactly as described; respect every AVOID item.
The "Tier look" line sets how ornate the gear is: Common = simple practical gear; Rare = polished metal trim; Epic = ornate engraved gear (never purple); Legendary = crown or crest, gilded details, iconic weapon.
GLOW RULE: all glow, magic, fire, sparks and particles must stay inside the dark outline or touch the silhouette; nothing spills or floats onto the background. Never use magenta, pink or bright purple anywhere on the character.
```

### Instrução de sistema B — folha de 4 raridades (fusões)
```
You create character art for a fantasy mobile card game. Output ONE image that is a 2x2 sheet of the SAME character in 4 rarity tiers: top-left Common, top-right Rare, bottom-left Epic, bottom-right Legendary.
All four: same race, face, pose, silhouette, scale and camera; each centered in its quadrant with clear magenta space between them. Only gear, ornaments and effects change, following the "Rarity" line. Epic is never purple. Legendary gets a crown or crest and gilded details.
Style: chibi fantasy, cute proportions (big head, small body, about 2.5 heads tall), full body, 3/4 front view, thick dark outline, hand-painted shading, vibrant saturated colors, readable at small size. Match the attached reference images.
Background: solid flat pure magenta #FF00FF everywhere, no gradient, no floor, no cast shadow, no text, no frames, no labels.
Respect every AVOID item.
GLOW RULE: all glow, magic, fire, sparks and particles stay inside the dark outline or touch the silhouette; nothing spills onto the background or into another quadrant. Never use magenta, pink or bright purple anywhere on the character.
```

---

# HERÓIS-BASE (imagem única, instrução A)

## Fogo

### arqueiraF — Arqueira Fênix (Lendário · Atirador)
```
Character: Arqueira Fênix — a proud human archer woman with flame-red hair rising like fire, a short cloak of phoenix feathers that flares into small fire wings at the shoulders, a golden recurve bow with a burning string, a flaming arrow nocked. Palette: crimson, orange, gold. Tier look: Legendary. AVOID: full phoenix bird, angel wings, elf ears, Fênix Imperial armor.
```

### dragonesa — Dragonesa Rubra (Épico · Mago)
```
Character: Dragonesa Rubra — a young dragonkin sorceress with ruby scales on cheeks and forearms, two small back-swept horns, a short dragon tail, conjuring a fireball between clawed hands, tattered red robe with gold hems. Palette: ruby red, orange, black, gold. Tier look: Epic. AVOID: full dragon, big wings, armored knight, Imperador Dragão.
```

### salamandras — Domadora de Salamandras (Épico · Invocador)
```
Character: Domadora de Salamandras — a cheerful halfling girl in a heat-proof leather apron and thick gloves, singed braids, a bone whistle on a cord, two tiny fire salamanders clinging to her shoulder and forearm (small, attached to her body). Palette: orange, brown leather, yellow. Tier look: Epic. AVOID: dragon, mage hat, staff.
```

### brasa — Cavaleira de Brasa (Raro · Vanguarda)
```
Character: Cavaleira de Brasa — a stocky human knight woman in dark iron plate armor with glowing ember seams, a round shield shaped like a brazier full of coals, a short flaming sword, a plume of fire on the helmet. Palette: dark iron, ember orange, red. Tier look: Rare. AVOID: demon horns, lava golem, Berserker de Magma.
```

### fornalha — Sacerdotisa da Fornalha (Raro · Suporte)
```
Character: Sacerdotisa da Fornalha — a calm dark-skinned human priestess swinging a small brass furnace-censer on a chain, red-and-cream layered robes, glowing ember tattoos on her arms, warm gentle smile. Palette: brass, red, cream, orange glow. Tier look: Rare. AVOID: witch hat, fireball staff, armor.
```

### anao — Guerreiro Anão (Raro · Vanguarda)
```
Character: Guerreiro Anão — a stout dwarf warrior with a huge braided red beard, horned iron helmet, double-bladed axe and a round wooden shield with a flame emblem. Palette: iron, red, brown, gold. Tier look: Rare. AVOID: blacksmith apron, lava, crown.
```

### piro — Piromante (Comum · Catalisador)
```
Character: Piromante — a skinny gnome apprentice with an oversized singed pointed hat, soot-smudged face, goggles on the hat, a small flame cupped in both hands, a scroll sticking out of a pocket. Palette: orange, red, soot grey. Tier look: Common. AVOID: beard, staff, Arauto do Siroco goggles look.
```

### alquimista — Alquimista Goblin (Comum · Armadilheiro)
```
Character: Alquimista Goblin — a grinning goblin alchemist with big goggles, a patched leather coat, a bandolier of bubbling orange fire flasks, about to throw a lit bomb-flask. Palette: green skin, brown leather, orange liquid. Tier look: Common. AVOID: purple potions, wizard hat.
```

## Gelo

### rainha — Rainha do Inverno (Épico · Mago)
```
Character: Rainha do Inverno — a regal human winter queen with silver-white hair in one long braid, a small ice-crystal tiara, a layered pale-blue gown with a white fur mantle, a scepter topped with a snowflake crystal, frost mist at the hem. Palette: ice blue, white, silver. Tier look: Epic. AVOID: tall spiked crown, armor, elf ears, Rainha do Gelo Eterno.
```

### sentinela — Sentinela de Cristal (Épico · Vanguarda)
```
Character: Sentinela de Cristal — a chunky crystal golem knight made of faceted ice-blue quartz plates, a small glowing blue core in the chest, a crystal halberd and a large crystal shield. Palette: icy blue, white, silver. Tier look: Epic. AVOID: rock golem, robot, human face.
```

### golemante — Senhor dos Golens de Gelo (Lendário · Invocador)
```
Character: Senhor dos Golens de Gelo — an old dwarf ice sorcerer with a long frosted beard, heavy white fur cloak, crown of icicles, rune gauntlets, a tiny ice golem forming out of frost in his raised palm. Palette: ice blue, white fur, silver, gold. Tier look: Legendary. AVOID: yeti, giant scale, staff.
```

### lanceira — Lanceira Glacial (Raro · Vanguarda)
```
Character: Lanceira Glacial — a young human spearwoman in fur-lined scale armor, braided white-blue hair, a long lance with an ice-crystal tip, a kite shield with a snowflake emblem. Palette: ice blue, steel, white fur. Tier look: Rare. AVOID: valkyrie wings, winged helmet.
```

### bardo — Bardo da Geada (Raro · Suporte)
```
Character: Bardo da Geada — a chubby cheerful halfling bard with a blue feathered cap, a white fur-trimmed tunic, playing a lute carved from frost crystal, little snowflake music notes around him. Palette: ice blue, white, warm brown. Tier look: Rare. AVOID: elf, cape, armor.
```

### besteira — Besteira do Granizo (Raro · Atirador)
```
Character: Besteira do Granizo — a stocky dwarf woman with a fur hood and frosted goggles, a heavy crossbow loaded with an ice bolt, a quiver of hailstone bolts on her hip. Palette: icy blue, brown fur, steel. Tier look: Rare. AVOID: bow, elf, Caçadora de Bruxas hat.
```

### yeti — Caçador de Yetis (Comum · Armadilheiro)
```
Character: Caçador de Yetis — a burly human hunter in a white yeti-fur coat and hood, frosty beard, a coiled net and a spiked bear trap carried on his back, holding a trap in one hand. Palette: white fur, brown leather, ice blue. Tier look: Common. AVOID: real yeti monster, mammoth.
```

### crio — Criomante (Comum · Catalisador)
```
Character: Criomante — a timid young apprentice with an oversized ice-blue scarf, mittens, red nose from the cold, a small ice crystal floating above his hands. Palette: ice blue, white, navy. Tier look: Common. AVOID: big wizard hat, staff, Mago do Vapor goggles.
```

## Luz

### arcanjo — Arcanjo Caído (Épico · Vanguarda)
```
Character: Arcanjo Caído — a stern chibi angel warrior with one bright white wing and one ash-grey wing, a cracked golden halo tilted on his head, silver-gold plate armor with scorch marks, a radiant golden spear. Palette: silver, gold, white, ash grey. Tier look: Epic. AVOID: slender tall proportions, demon look, purple, Arcanjo dos Ventos teal.
```

### paladino — Paladino (Épico · Suporte)
```
Character: Paladino — a broad human paladin with a square jaw and short beard, full white-and-gold plate, a blue tabard, a tower shield with a sun emblem and a holy mace raised. Palette: white, gold, royal blue. Tier look: Epic. AVOID: wings, halo, winged helmet, dwarf.
```

### serafina — Serafina da Aurora (Lendário · Mago)
```
Character: Serafina da Aurora — a young seraph mage girl with three pairs of small feathered wings, sunrise orange-gold hair, a white robe embroidered with gold suns, holding a small floating sun orb between her hands, a thin halo of dawn light. Palette: white, warm gold, peach-orange. Tier look: Legendary. AVOID: pink, armor, spear, Serafim da Aurora.
```

### cacadora — Caçadora de Bruxas (Raro · Atirador)
```
Character: Caçadora de Bruxas — a human witch hunter woman with a wide-brimmed hat, a long cream coat with gold buckles, holy charms hanging from her belt, a gilded crossbow with silver bolts. Palette: cream, white, gold, brown leather. Tier look: Rare. AVOID: elf, bow, dark colors.
```

### querubins — Pastora de Querubins (Raro · Invocador)
```
Character: Pastora de Querubins — a gentle shepherdess girl with a white wool shawl, a shepherd's crook topped with a small halo, two tiny chubby cherub spirits floating at her shoulders (small, touching her). Palette: white, cream, soft gold, sky blue. Tier look: Rare. AVOID: big wings on her, pink.
```

### exorcista — Exorcista dos Selos (Raro · Armadilheiro)
```
Character: Exorcista dos Selos — a young shaved-head monk exorcist in white-and-gold vestments covered in paper seal talismans, prayer beads around the neck, throwing glowing golden seals. Palette: white, gold, red seal ink. Tier look: Rare. AVOID: mitre, staff, armor.
```

### cleriga — Clérigo Real (Comum · Suporte)
```
Character: Clérigo Real — a young human cleric in a simple white robe with a royal blue sash, a holy book at his belt, a wooden staff with a small brass lantern burning warm gold. Palette: white, royal blue, gold. Tier look: Common. AVOID: pink or lilac glow, crown, armor.
```

### novica — Noviça do Sino (Comum · Suporte)
```
Character: Noviça do Sino — a small novice nun girl in a white hood and grey habit, ringing a large brass hand bell, little rings of golden sound light around the bell. Palette: white, grey, brass gold. Tier look: Common. AVOID: armor, staff.
```

### relicario — Guardião do Relicário (Comum · Catalisador)
```
Character: Guardião do Relicário — a stout old human monk-guard with a bushy grey moustache, plain cream-and-brown robe, carrying a large golden reliquary box strapped to his back, a small lantern in hand. Palette: cream, brown, gold. Tier look: Common. AVOID: crown, wings, Paladino plate armor.
```

## Natureza

### urso — Guardião Urso (Épico · Vanguarda)
```
Character: Guardião Urso — a big bear-folk warrior (upright brown bear) in wood-and-leather armor, a leaf wreath on the head, moss on the shoulders, a huge wooden club. Palette: brown fur, forest green, bark. Tier look: Epic. AVOID: druid robes, human face, Senhor das Feras.
```

### esporeira — Semeadora de Esporos (Épico · Catalisador)
```
Character: Semeadora de Esporos — a mushroom-folk woman whose head is topped by a wide cream mushroom cap, a seed pouch at the hip, sowing glowing yellow-green spores from her open hand. Palette: cream, moss green, brown, yellow spores. Tier look: Epic. AVOID: purple mushrooms, red spotted cap, Xamã dos Cogumelos.
```

### ent — Rei Ent Ancestral (Lendário · Suporte)
```
Character: Rei Ent Ancestral — an ancient tree king with a gnarled bark body, a crown of leaves and white blossoms, a long mossy beard, kind glowing green eyes, a staff of living wood. Palette: bark brown, leaf green, white blossoms. Tier look: Legendary. AVOID: cartoon tree-alien face, tree stump body, Guardião das Raízes.
```

### elfa — Arqueira Élfica (Raro · Atirador)
```
Character: Arqueira Élfica — a slim elf archer in a green hooded cloak and leaf-pattern leather armor, a carved wooden longbow drawn, a quiver of feather arrows. Palette: forest green, brown, cream. Tier look: Rare. AVOID: crown, fire arrows.
```

### cogumelos — Xamã dos Cogumelos (Raro · Armadilheiro)
```
Character: Xamã dos Cogumelos — a small gnome shaman wearing a red mushroom cap with white spots as a hat, a bone-and-mushroom totem staff, spore pouches hanging from the belt. Palette: red cap, white spots, green, brown. Tier look: Rare. AVOID: purple, Semeadora de Esporos cream cap.
```

### druida — Druida (Comum · Mago)
```
Character: Druida — a young human druid with an antler headband, a green-brown hooded robe, an oak staff tipped with a glowing green leaf. Palette: forest green, brown, cream. Tier look: Common. AVOID: long white beard, Druida das Cinzas.
```

### domadora — Domadora de Lobos (Comum · Invocador)
```
Character: Domadora de Lobos — a wild girl wearing a grey wolf-pelt hood with the wolf head on top, a bone necklace, a hunting horn at the hip and a wooden spear. Palette: grey fur, green, brown. Tier look: Common. AVOID: companion animal in the image, elf ears.
```

## Raio

### tempestade — Tempestade Viva (Épico · Mago)
```
Character: Tempestade Viva — a living storm elemental with a humanoid upper body made of dark storm cloud, lightning crackling inside, glowing yellow eyes, the lower body a swirling cloud. Palette: dark navy-grey, electric yellow, white. Tier look: Epic. AVOID: genie, lamp, human mage robes, Ifrit.
```

### tamboreiro — Tamboreiro do Trovão (Épico · Suporte)
```
Character: Tamboreiro do Trovão — a burly orc drummer with navy war paint, a large war drum strapped to his belly, drumsticks crackling with lightning, copper arm bands. Palette: navy, copper, electric yellow, green skin. Tier look: Epic. AVOID: helmet, weapon.
```

### runas — Mestre das Runas (Lendário · Armadilheiro)
```
Character: Mestre das Runas — an old gnome rune master with a long white beard, navy robes with copper trim, a rune chisel in hand, three small stone tablets carved with glowing yellow runes orbiting close to him. Palette: navy, copper, stone grey, electric yellow. Tier look: Legendary. AVOID: pointed wizard hat, staff, Arquimago.
```

### mosqueteira — Mosqueteira da Tormenta (Raro · Atirador)
```
Character: Mosqueteira da Tormenta — a human musketeer woman with a feathered tricorn hat, a navy coat with copper buttons, a long musket with a copper lightning coil, sparks at the muzzle. Palette: navy, copper, electric yellow. Tier look: Rare. AVOID: bow, crossbow, Caçador de Tempestades.
```

### monge — Monge do Trovão (Raro · Vanguarda)
```
Character: Monge do Trovão — a muscular bald human monk, bare-chested with glowing lightning tattoos, copper bracers, prayer beads made of small storm orbs, fists crackling. Palette: tan skin, navy pants, copper, electric yellow. Tier look: Rare. AVOID: headband, long hair, Monge da Tempestade.
```

### grifo — Cavaleiro-Grifo (Raro · Vanguarda)
```
Character: Cavaleiro-Grifo — a knight on foot with a griffin-beak helmet and feathered griffin-wing pauldrons, navy-and-copper armor, a lance with a lightning pennant. Palette: navy, copper, tawny feathers. Tier look: Rare. AVOID: riding a mount, real wings, Cavaleiro Alado silver.
```

### xama — Xamã da Tempestade (Comum · Mago)
```
Character: Xamã da Tempestade — a goblin shaman with a feather headdress, navy and brown furs, a totem staff holding a forked yellow lightning crystal. Palette: green skin, navy, brown, electric yellow. Tier look: Common. AVOID: pointed hat, robes.
```

### gnoma — Engenhoqueira Gnoma (Comum · Invocador)
```
Character: Engenhoqueira Gnoma — a gnome girl engineer with pigtails, big goggles, a copper wrench, oil-stained overalls, a tiny clockwork drone sitting on her shoulder. Palette: navy, copper, electric yellow. Tier look: Common. AVOID: wizard hat, big robot.
```

### contrabandista — Contrabandista de Faíscas (Comum · Catalisador)
```
Character: Contrabandista de Faíscas — a shifty halfling smuggler in a long coat with many pockets leaking sparks, a bandana, carrying a small crate of glowing yellow spark bottles. Palette: brown coat, navy, electric yellow. Tier look: Common. AVOID: hood over face, Mercador Sombrio.
```

## Sombra

### lanterna — Bruxa da Lanterna (Épico · Suporte)
```
Character: Bruxa da Lanterna — a young shadow witch in a navy hooded cloak and crooked pointed hat, holding up a wrought-iron lantern with a bright teal flame, little teal wisps around the lantern. Palette: navy, black, teal. Tier look: Epic. AVOID: purple, broom.
```

### corvos — Lorde dos Corvos (Épico · Atirador)
```
Character: Lorde dos Corvos — a tall thin lord with a beak-like crow mask, a black feathered cloak, a black longbow with crow-feather fletching, one crow perched on his shoulder. Palette: black, navy, teal eye glow. Tier look: Epic. AVOID: plague doctor hat, purple, staff.
```

### sombra — Conde Vampiro (Lendário · Vanguarda)
```
Character: Conde Vampiro — an aristocratic vampire count with pale skin, slicked dark hair, a high-collared black cape lined with dark teal, an ornate silver chest plate, a slim rapier. Palette: black, dark teal, silver, pale skin. Tier look: Legendary. AVOID: red-purple palette, bat swarm, monster face.
```

### necro — Necromante (Raro · Invocador)
```
Character: Necromante — a hunched human necromancer in a hooded navy robe hung with bone ornaments, a skull-topped staff with a teal flame, two tiny skulls floating at his shoulder. Palette: navy, bone white, teal. Tier look: Rare. AVOID: grey-brown palette without teal, crown, Rei Lich.
```

### feiticeira — Feiticeira do Vazio (Raro · Mago)
```
Character: Feiticeira do Vazio — a sorceress with long white hair, a dark navy robe speckled with tiny stars, holding a small void orb (black core with a teal rim). Palette: navy, black, teal, white. Tier look: Rare. AVOID: purple, pointed hat.
```

### ladino — Ladino Halfling (Comum · Armadilheiro)
```
Character: Ladino Halfling — a mischievous halfling rogue in a navy hooded vest, a teal scarf, twin curved daggers, a pouch of caltrops on the belt. Palette: navy, black, teal. Tier look: Common. AVOID: brown look, goblin.
```

### mercador — Mercador Sombrio (Comum · Catalisador)
```
Character: Mercador Sombrio — a hooded shadow merchant with a sly grin under the hood, a big backpack full of curiosities, a heavy coin pouch, holding up a glowing teal relic. Palette: navy, brown, gold coins, teal. Tier look: Common. AVOID: purple, weapon.
```

---

# FUSÕES NÍVEL 2 (folha 2×2, instrução B)

### forja — Forjador Rúnico (Fogo)
```
Character: Forjador Rúnico — a stout dwarf blacksmith with a fiery red braided beard, a red headband, a leather apron, red-and-gold bracers, a runed forge hammer on his shoulder. Palette: red, brown leather, gold, ember orange. AVOID: obsidian armor, crown, Guerreiro Anão horned helmet.
Rarity: C = plain apron and iron hammer; R = steel-banded hammer, bronze bracers; E = glowing red runes on hammer and apron, sparks; L = golden runic hammer, ember-gem headband crown.
```

### vapor — Mago do Vapor (Gelo)
```
Character: Mago do Vapor — a young gnome steam mage with brass goggles, a small brass boiler backpack venting white steam, an icy-blue coat, holding a frosted glass orb. Palette: brass, ice blue, white steam, orange pipes. AVOID: pointed hat, Criomante scarf.
Rarity: C = dented boiler; R = polished brass, silver goggles; E = glowing frost runes on the boiler, swirling steam; L = golden boiler and goggles crown, radiant icy orb.
```

### solar — Cavaleiro Solar (Luz)
```
Character: Cavaleiro Solar — a human knight in gleaming white-and-gold plate, a sunburst-crested helmet with open visor, a bright golden sun-blade and a round sun shield. Palette: white, gold, warm orange. AVOID: wings, halo, Paladino tabard.
Rarity: C = plain steel with sun paint; R = polished white plate; E = engraved sun runes glowing; L = golden sunburst crown-helm, radiant blade.
```

### cinzas — Druida das Cinzas (Natureza)
```
Character: Druida das Cinzas — an old druid with a thick white beard, a wooden circlet, green-brown robes whose hems smolder into grey ash, a gnarled staff with glowing ember leaves. Palette: ash grey, green, ember orange. AVOID: antler crown, Arquidruida.
Rarity: C = plain robe, few embers; R = bronze circlet; E = glowing ember-leaf runes, ash swirl; L = golden circlet with burning leaves, radiant ember staff.
```

### plasma — Arauto do Plasma (Raio)
```
Character: Arauto do Plasma — a goblin mage in a pointed navy wizard hat with copper trim, holding a crackling orange-yellow plasma orb in both hands. Palette: navy, copper, orange, electric yellow. AVOID: long beard, Arquimago.
Rarity: C = patched hat; R = copper trims and rings; E = glowing plasma runes, arcs; L = golden hat band and star crown, radiant plasma orb.
```

### magma — Berserker de Magma (Fogo)
```
Character: Berserker de Magma — a muscular orc berserker with glowing molten-lava gauntlets, dark volcanic shoulder plates, red war paint, roaring. Palette: dark basalt, red, orange lava. AVOID: horns, greatsword, Senhor do Inferno.
Rarity: C = rough rock gauntlets; R = iron-banded gauntlets; E = runic lava veins across the body; L = golden basalt crown, blazing magma fists.
```

### nevasca — Bruxa da Nevasca (Gelo)
```
Character: Bruxa da Nevasca — a young witch girl in an icy-blue parka hood with white fur trim, a short winter dress, holding a frosted ice orb, snowflakes around the orb. Palette: ice blue, white, silver. AVOID: pointed hat, crown, Rainha do Inverno.
Rarity: C = plain parka; R = silver clasps; E = glowing frost runes, swirling snow; L = crown of snowflakes, radiant aurora orb.
```

### oraculo — Oráculo de Cristal (Luz)
```
Character: Oráculo de Cristal — a blindfolded human seer woman in white-and-gold robes, a crystal ball floating above her palms, small crystal shards orbiting close. Palette: white, gold, crystal blue. AVOID: book, elf ears, Alta Clériga mitre.
Rarity: C = plain blindfold, cloudy crystal; R = gold-trimmed robe; E = glowing rune blindfold, clear shining crystal; L = golden crystal crown, radiant crystal ball.
```

### boreal — Caçadora Boreal (Natureza)
```
Character: Caçadora Boreal — a huntress with an antler headband, fur-trimmed green-brown ranger tunic, frosty breath, a wooden hunting bow with an icy arrow. Palette: forest green, brown fur, ice blue accents. AVOID: hood, Arqueira Élfica cloak.
Rarity: C = plain furs; R = silver arrow tips; E = glowing frost-leaf runes; L = golden antler crown, radiant icy arrow.
```

### lanceiroT — Lanceiro da Tormenta (Raio)
```
Character: Lanceiro da Tormenta — a wiry goblin lancer in a navy hood and copper-trimmed armor, a long spear with an ice-blue tip crackling with lightning. Palette: navy, copper, electric yellow, ice blue. AVOID: horned helm, Senhor dos Furacões.
Rarity: C = rough spear; R = copper armor plates; E = glowing storm runes; L = golden spearhead and crest, radiant lightning.
```

### espectro — Espectro Gélido (Sombra)
```
Character: Espectro Gélido — a frost wraith assassin in a tattered navy hood, a pale teal spectral face, twin curved dark-teal daggers, frost mist trailing from the cloak. Palette: navy, teal, pale ice blue. AVOID: skeleton, purple, Espírito do Vento Gélido mask.
Rarity: C = ragged hood; R = silver daggers; E = glowing frost-shadow runes; L = crown of black ice, radiant teal aura.
```

### altacleriga — Alta Clériga (Luz)
```
Character: Alta Clériga — a high priestess in white-and-gold ceremonial robes, a golden mitre, a tall staff topped with a radiant sun. Palette: white, gold, cream. AVOID: armor, wings, Hierofante beard.
Rarity: C = plain robes; R = gold-trimmed mitre; E = glowing sun runes on robes; L = golden sun crown, radiant staff.
```

### bosque — Guardiã do Bosque (Natureza)
```
Character: Guardiã do Bosque — a dryad guardian with bark-textured skin, leafy hair with a flower crown, a layered leaf dress, an oak staff. Palette: green, bark brown, white flowers. AVOID: antlers, Mãe da Floresta.
Rarity: C = simple leaves; R = carved wooden charm; E = glowing leaf veins; L = golden blossom crown, radiant pollen.
```

### juiz — Juiz do Trovão (Luz)
```
Character: Juiz do Trovão — a dwarf paladin judge with a winged white-and-gold helm, braided beard, bright gold-and-white armor, a golden warhammer crackling with lightning. Palette: white, gold, electric yellow. AVOID: crown, Senhor do Trovão navy.
Rarity: C = plain helm; R = polished gold trim; E = glowing law runes on the hammer; L = golden winged crown-helm, radiant thunder hammer.
```

### inquisidor — Inquisidor Cinzento (Sombra)
```
Character: Inquisidor Cinzento — a tall human inquisitor in a long ash-grey hooded coat, an iron mask over the lower face, a spellbook chained to his belt, a silver dagger with a teal edge. Palette: ash grey, white, teal, silver. AVOID: wide-brimmed hat, crossbow, purple.
Rarity: C = plain grey coat; R = silver buckles and chain; E = glowing teal runes on the book and coat; L = silver-and-gold mask crown, radiant teal dagger.
```

### feras — Senhor das Feras (Natureza)
```
Character: Senhor das Feras — an orc beastmaster with a wolf-pelt shoulder guard, green-brown leather armor, claw necklaces, a wooden hunting spear. Palette: green skin, brown, grey fur. AVOID: bear body, companion animal.
Rarity: C = plain pelts; R = bone-and-iron trim; E = glowing beast-mark runes; L = golden claw crown, radiant spear.
```

### atirador — Atirador Relâmpago (Raio)
```
Character: Atirador Relâmpago — an elf marksman in navy and copper leather armor, a winged storm helmet, a longbow charged with an electric-yellow arrow. Palette: navy, copper, electric yellow, leaf green. AVOID: crossbow, cloak, Arqueira Élfica.
Rarity: C = plain bow; R = copper fittings; E = glowing storm runes on the bow; L = golden winged helm, radiant lightning arrow.
```

### podre — Senhor da Podridão (Sombra)
```
Character: Senhor da Podridão — a skeleton necromancer wrapped in tattered navy bandages, moss and small mushrooms growing on his bones, a jagged scythe dripping teal-green ooze. Palette: navy, bone, moss green, teal. AVOID: crown, clean skeleton, Ceifador do Crepúsculo.
Rarity: C = rusty scythe; R = iron bands; E = glowing rot runes; L = golden-trimmed mushroom crown, radiant teal aura.
```

### mongeT — Monge da Tempestade (Raio)
```
Character: Monge da Tempestade — a human monk with a long ponytail and a navy headband, a copper-and-navy belted gi, fists wrapped in crackling lightning, a fighting stance. Palette: navy, copper, electric yellow. AVOID: bald head, bare chest tattoos, Monge do Trovão.
Rarity: C = plain gi; R = copper belt; E = glowing storm runes on wraps; L = golden headband crown, radiant lightning fists.
```

### lamina — Lâmina Relâmpago (Sombra)
```
Character: Lâmina Relâmpago — a halfling assassin in a navy bandana and sleek black leather armor, twin steel blades crackling with teal-yellow lightning. Palette: navy, black, teal, electric yellow. AVOID: hood, Ladino Halfling.
Rarity: C = plain blades; R = steel trims; E = glowing lightning runes; L = golden blades and crest.
```

### ceifador — Ceifador do Crepúsculo (Sombra)
```
Character: Ceifador do Crepúsculo — a skeleton reaper knight with a visible skull face, a dark navy hooded cloak, a dark iron crown, a sharp dark-steel scythe with a teal edge. Palette: navy, black, bone, teal. AVOID: faceless hood, purple, Ceifador do Vento Negro.
Rarity: C = rusty scythe; R = dark steel blade; E = glowing teal runes; L = golden-trimmed crown, radiant teal scythe.
```

---

# FUSÕES NÍVEL 3 (folha 2×2, instrução B)

### tita — Titã de Magma (Fogo)
```
Character: Titã de Magma — a hulking horned ogre-titan in dark basalt-and-crimson plate armor with glowing lava cracks, wielding a heavy molten warhammer. Palette: dark basalt, crimson, orange lava. AVOID: rock golem, demon wings, Colosso Vulcânico.
Rarity: C = rough basalt; R = iron bands; E = runic lava veins; L = golden horned crown, radiant magma core.
```

### fenix — Invocador da Fênix (Fogo)
```
Character: Invocador da Fênix — a dragonborn mage in a pointed red-and-gold hat and crimson robes, a wooden staff topped with a phoenix-shaped flame. Palette: crimson, gold, orange. AVOID: wings, Dragonesa Rubra.
Rarity: C = plain robe; R = gold trim; E = glowing fire runes, phoenix flame bigger; L = golden phoenix crown, radiant fire staff.
```

### arquimago — Arquimago da Tempestade (Raio)
```
Character: Arquimago da Tempestade — an old archmage with a long white beard, a pointed navy hat with electric-yellow stars, copper trim, a staff crowned with lightning. Palette: navy, copper, electric yellow. AVOID: goblin, Arauto do Plasma.
Rarity: C = plain hat; R = copper rings; E = glowing star runes; L = golden star crown, radiant lightning staff.
```

### rainhaE — Rainha do Gelo Eterno (Gelo)
```
Character: Rainha do Gelo Eterno — an ice queen in an icy armored dress, a white fur cape, a tall silver-ice crown, holding a frost orb. Palette: ice blue, silver, white. AVOID: gown without armor, Rainha do Inverno tiara.
Rarity: C = plain ice plates; R = silver crown; E = glowing frost runes; L = golden-ice crown, radiant aurora orb.
```

### valquiria — Valquíria Boreal (Gelo)
```
Character: Valquíria Boreal — a valkyrie with a winged silver helmet, icy blue-and-white plate armor, a sharp frost sword. Palette: ice blue, silver, white. AVOID: wings on the back, Valquíria Celestial.
Rarity: C = plain armor; R = silver trim; E = glowing frost runes; L = golden winged crown-helm, radiant ice sword.
```

### furacao — Senhor dos Furacões (Raio)
```
Character: Senhor dos Furacões — a tall human storm warlord with a horned navy helm, copper-trimmed armor, a double-bladed glaive, a small hurricane swirling around the helm horns. Palette: navy, copper, electric yellow, grey. AVOID: goblin, teal robes (that's Senhor do Tufão).
Rarity: C = rough armor; R = copper plates; E = glowing storm runes; L = golden horned crown, radiant hurricane.
```

### anciao — Arquidruida Ancião (Natureza)
```
Character: Arquidruida Ancião — an elder archdruid with a long white beard, a wooden antler crown, green-and-brown robes, a blooming oak staff. Palette: green, brown, white. AVOID: ash, embers, Druida das Cinzas.
Rarity: C = plain robes; R = carved wood charms; E = glowing leaf runes; L = golden antler crown, radiant blossom staff.
```

### colosso — Colosso de Espinhos (Natureza)
```
Character: Colosso de Espinhos — a thorn orc brute with mossy bark pauldrons, thorny wooden bracers, a brown war belt, heavy vine-wrapped fists. Palette: moss green, bark brown, thorns. AVOID: tree body, Guardião Urso.
Rarity: C = rough bark; R = iron bands; E = glowing thorn runes; L = golden thorn crown, radiant vines.
```

### hierofante — Hierofante Dourado (Luz)
```
Character: Hierofante Dourado — a golden hierophant high priest with a neatly trimmed beard, white-and-gold vestments, a golden crown, a sun-tipped staff. Palette: white, gold. AVOID: mitre (Alta Clériga), armor.
Rarity: C = plain vestments; R = gold trim; E = glowing sun runes; L = golden sun crown, radiant staff.
```

### eclipse — Arcanista do Eclipse (Luz)
```
Character: Arcanista do Eclipse — an elf mage in hooded robes split white-gold and navy, a sun-and-crescent emblem on the chest, a radiant blade glowing gold on one side and teal on the other. Palette: white, gold, navy, teal. AVOID: purple, Senhor do Eclipse armor.
Rarity: C = plain robes; R = gold trim; E = glowing eclipse runes; L = golden sun-moon crown, radiant split blade.
```

### lich — Rei Lich (Sombra)
```
Character: Rei Lich — a skeleton sorcerer king in navy royal robes, a dark iron crown, a teal-trimmed high collar, holding a glowing teal orb. Palette: navy, bone, teal. AVOID: scythe, purple.
Rarity: C = rusty crown; R = dark steel crown; E = glowing teal runes; L = golden-trimmed crown, radiant teal orb.
```

### fantasma — Assassino Fantasma (Sombra)
```
Character: Assassino Fantasma — a phantom assassin in a navy hooded cloak, a pale ghostly face, a teal scarf, twin curved dark-teal daggers, the lower cloak fading into mist. Palette: navy, teal, pale white. AVOID: ice, skeleton, Espectro Gélido.
Rarity: C = ragged hood; R = silver daggers; E = glowing teal runes; L = golden mask, radiant teal mist.
```

---

# FUSÕES NÍVEL 4 (folha 2×2, instrução B)

### avatar — Avatar dos Elementos (Raio)
```
Character: Avatar dos Elementos — a young monk avatar with glowing elemental tattoos, navy-and-copper ceremonial robes, three small orbs of fire, ice and lightning orbiting close to his hands. Palette: navy, copper, orange, ice blue, electric yellow. AVOID: staff, wizard hat.
Rarity: C = plain robes; R = copper trims; E = glowing elemental runes; L = golden elemental crown, radiant orbs.
```

### dragao — Imperador Dragão (Fogo)
```
Character: Imperador Dragão — a dragon emperor knight with crimson dragon-scale armor, small compact folded red dragon wings, a horned golden helm, a fiery halberd. Palette: crimson, gold, orange. AVOID: full dragon, Dragonesa Rubra.
Rarity: C = rough scales; R = polished plates; E = glowing fire runes; L = golden dragon crown, radiant halberd.
```

### glacial — Titã Glacial (Gelo)
```
Character: Titã Glacial — an armored glacial titan in polished frost-blue ice plates, white fur pauldrons, an icy beard, a heavy frozen warhammer. Palette: ice blue, white, silver. AVOID: rock body, Gigante do Permafrost.
Rarity: C = rough ice; R = carved plates; E = glowing frost runes; L = golden-ice crown, radiant hammer.
```

### trovao — Senhor do Trovão (Raio)
```
Character: Senhor do Trovão — a dwarf thunder king with a braided golden beard, navy-and-copper plate armor, a massive runed warhammer crackling with lightning. Palette: navy, copper, electric yellow, gold. AVOID: winged helm (Juiz do Trovão).
Rarity: C = plain armor; R = copper plates; E = glowing storm runes; L = golden lightning crown, radiant hammer.
```

### vida — Mãe da Floresta (Natureza)
```
Character: Mãe da Floresta — a forest mother queen with a leafy antler crown, a flowing gown of bark and leaves, a blooming wooden staff, small flowers sprouting at her feet. Palette: green, white, bark brown. AVOID: dryad bark skin (Guardiã do Bosque).
Rarity: C = simple gown; R = carved wood ornaments; E = glowing leaf runes; L = golden antler crown, radiant blossoms.
```

### abismo — Soberano do Abismo (Sombra)
```
Character: Soberano do Abismo — an abyssal knight in dark obsidian-and-navy plate, a horned helm with a teal glowing visor, a massive dark greatsword. Palette: obsidian, navy, teal. AVOID: purple, skeleton.
Rarity: C = rough plate; R = dark steel; E = glowing teal runes; L = golden-trimmed horned crown, radiant teal greatsword.
```

### serafim — Serafim da Aurora (Luz)
```
Character: Serafim da Aurora — an armored warrior seraph with six compact white wings, a white-and-gold plate dress, a golden sun-spear. Palette: white, gold, warm orange. AVOID: mage robe, Serafina da Aurora girl look.
Rarity: C = plain plate; R = gold trim; E = glowing sun runes; L = golden halo crown, radiant spear.
```

### fenixI — Fênix Imperial (Fogo)
```
Character: Fênix Imperial — a phoenix warrior in red-and-gold feathered armor, a crested golden helmet, compact fiery wings, a blazing lance. Palette: red, gold, orange. AVOID: bow, Arqueira Fênix.
Rarity: C = plain armor; R = gold trim; E = glowing fire runes; L = golden crest crown, radiant lance.
```

### vulcano — Colosso Vulcânico (Fogo)
```
Character: Colosso Vulcânico — a volcanic golem made of chunky dark basalt boulders with glowing orange-red magma seams and molten rock fists, a small volcano crater on its back. Palette: dark basalt, orange, red. AVOID: armor, horns, Titã de Magma.
Rarity: C = rough rock; R = carved plates; E = glowing magma runes; L = golden-veined basalt, radiant magma core.
```

### supernova — Arauto da Supernova (Raio)
```
Character: Arauto da Supernova — a herald mage in navy star-patterned robes, a golden celestial circlet, a storm staff topped with a tiny exploding star. Palette: navy, copper, electric yellow, gold. AVOID: beard, pointed hat.
Rarity: C = plain robes; R = copper trims; E = glowing star runes; L = golden celestial crown, radiant supernova staff.
```

### inferno — Senhor do Inferno (Fogo)
```
Character: Senhor do Inferno — a demon knight in dark volcanic horned armor with glowing orange magma cracks, a flaming greatsword. Palette: black, red, orange. AVOID: lava fists, Berserker de Magma.
Rarity: C = rough armor; R = iron plates; E = glowing hellfire runes; L = golden horned crown, radiant flame sword.
```

### valqC — Valquíria Celestial (Gelo)
```
Character: Valquíria Celestial — a celestial valkyrie with compact white wings on her back, silver-and-ice-blue plate armor, a frost kite shield, a crystalline spear. Palette: silver, ice blue, white. AVOID: winged helmet (Valquíria Boreal).
Rarity: C = plain armor; R = silver trim; E = glowing frost runes; L = golden celestial crown, radiant spear.
```

### mamute — Mamute Ancestral (Gelo)
```
Character: Mamute Ancestral — a mammoth-folk warrior (upright woolly mammoth) with ivory tusks, a thick icy-blue fur cloak, silver frost armor, a massive ice war-club. Palette: brown fur, ice blue, ivory. AVOID: human face, Caçador de Yetis.
Rarity: C = plain fur; R = silver tusk caps; E = glowing frost runes; L = golden tusk crown, radiant ice club.
```

### leviata — Leviatã da Tormenta (Gelo)
```
Character: Leviatã da Tormenta — a sea-serpent-folk warrior with icy-blue fins and scales, a finned crest helm, a frost trident sparking with lightning. Palette: ice blue, navy, silver, electric yellow. AVOID: human knight, Wyrm da Nevasca.
Rarity: C = plain scales; R = silver crest; E = glowing storm-frost runes; L = golden crown, radiant trident.
```

### banshee — Rainha Banshee (Sombra)
```
Character: Rainha Banshee — a banshee queen spirit in a tattered navy-and-black royal gown, a pale face with an open wailing mouth, a silver-teal circlet, a spectral teal blade. Palette: navy, black, teal, pale white. AVOID: purple, skeleton.
Rarity: C = ragged gown; R = silver circlet; E = glowing teal runes; L = golden circlet crown, radiant teal blade.
```

### arvoreS — Guardião da Árvore Sagrada (Natureza)
```
Character: Guardião da Árvore Sagrada — a sacred tree guardian warrior in living bark armor, a vibrant leaf mantle, an antler crown, a carved wooden war-staff. Palette: green, bark brown, gold blossoms. AVOID: queen gown (Mãe da Floresta).
Rarity: C = rough bark; R = carved bark armor; E = glowing leaf runes; L = golden antler crown, radiant staff.
```

### arcanjoR — Arcanjo do Relâmpago (Luz)
```
Character: Arcanjo do Relâmpago — a lightning archangel warrior with crisp feathered wings, a white-and-gold armored tunic, a golden halo, a crackling golden-white spear. Palette: white, gold, electric yellow. AVOID: ash wing (Arcanjo Caído), teal (Arcanjo dos Ventos).
Rarity: C = plain tunic; R = gold trim; E = glowing lightning runes; L = golden halo crown, radiant spear.
```

### eclipseL — Senhor do Eclipse (Luz)
```
Character: Senhor do Eclipse — an eclipse lord paladin in white-and-gold armor with navy accents, a sun-and-crescent emblem on the chest, a radiant golden sword. Palette: white, gold, navy, teal. AVOID: hooded mage (Arcanista do Eclipse), purple.
Rarity: C = plain armor; R = gold trim; E = glowing eclipse runes; L = golden sun-moon crown, radiant sword.
```

### hidra — Hidra da Tempestade (Natureza)
```
Character: Hidra da Tempestade — a three-headed storm hydra beast standing upright, green scales, yellow lightning patterns, sparks between the heads. Palette: green, electric yellow, navy. AVOID: humanoid warrior.
Rarity: C = plain scales; R = metal horn bands; E = glowing storm runes; L = golden crowns on the three heads, radiant lightning.
```

### praga — Matriarca da Praga (Sombra)
```
Character: Matriarca da Praga — a plague matriarch witch in a navy hooded cloak with chitin pauldrons, teal venom vials on her belt, a gnarled bone-and-teal staff. Palette: navy, bone, teal, moss green. AVOID: purple, crow mask.
Rarity: C = plain cloak; R = bone trims; E = glowing venom runes; L = golden chitin crown, radiant teal staff.
```

### ninjaR — Imperador das Sombras Elétricas (Sombra)
```
Character: Imperador das Sombras Elétricas — a shinobi emperor in navy ninja armor, a face mask, a teal sash, twin curved steel kunai crackling with lightning. Palette: navy, black, teal, electric yellow. AVOID: halfling, Lâmina Relâmpago.
Rarity: C = plain armor; R = steel trims; E = glowing lightning runes; L = golden mask crown, radiant kunai.
```
