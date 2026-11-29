# -*- coding: utf-8 -*-
"""
Gera o relatorio completo da auditoria visual e tecnica de sprites antigos
em tools/auditoria/relatorio.md (somente leitura dos sprites; escreve apenas
em tools/auditoria/relatorio.md).
"""
import json
from pathlib import Path
from collections import Counter, defaultdict

ROOT = Path(__file__).resolve().parent
METRICS_PATH = ROOT / "tech_metrics.json"
REPORT_PATH = ROOT / "relatorio.md"

SCHOOL_PALETTE = {
    "F": "Fire school palette: vibrant red, orange and gold accents.",
    "G": "Ice school palette: light icy blue, white and silver accents.",
    "L": "Light school palette: crisp white, warm gold and cream accents.",
    "N": "Nature school palette: vibrant forest green, earthy brown and white accents.",
    "R": "Lightning school palette: electric yellow, dark navy blue and copper accents.",
    "S": "Shadow school palette: dark navy blue and black with glowing teal accents.",
}

REALM_PALETTE = {
    "b_abyss": "Abyss realm palette: dark navy blue, black obsidian and glowing teal accents.",
    "b_snow": "Snow realm palette: icy light blue, frost white and silver accents.",
    "e_h": "Forest realm palette: vibrant goblin green, earthy brown wood and bright emerald accents.",
    "e_s": "Abyss/Undead realm palette: dark slate grey, bone white and glowing teal accents.",
    "m_esqueleto": "Shadow/Undead palette: crisp bone white, dark iron and glowing teal eye accents.",
}

RARITY_MOD = {
    "C": "Common tier: simple practical gear, clean silhouette, minimal ornaments.",
    "R": "Rare tier: same character with upgraded polished metal trim, sharper weapon details and small school-colored accents.",
    "E": "Epic tier: same character with ornate engraved armor plates, rich gold or silver trim and refined weapon details in the school palette (never purple).",
    "L": "Legendary tier: same character with majestic royal crest or crown, elaborate gilded armor and iconic radiant weapon details contained cleanly inside the dark outline (no background-spilling aura).",
}

PROMPT_TEMPLATE = (
    "Chibi fantasy mobile game character sprite. {desc} "
    "Full body, one single character, centered, 3/4 front view facing the viewer, "
    "cute chibi proportions (big head, small body, about 2.5 heads tall), "
    "thick dark outline, painted shading, vibrant saturated colors, "
    "clean readable silhouette that still reads at small size. "
    "{palette} "
    "Solid flat pure magenta background #FF00FF, no gradient, no floor, no cast shadow, "
    "no text, no border, no other characters. "
    "Do not use magenta, pink or bright purple anywhere on the character, "
    "and no glow spilling onto the background."
)

# Descricoes em ingles por base_id (preservando especie, roupa, arma, traco marcante do personagem atual)
CHAR_DESC = {
    # Herois-base
    "arcanjo": "Fallen archangel warrior with neat white-and-gold feathered wings, silver-gold plate armor, halo circlet and a radiant golden spear.",
    "bardo": "Cheerful frost bard in a white-fur-trimmed icy blue tunic and feathered cap, strumming a wooden lute with silver strings.",
    "cacadora": "Witch hunter heroine in a crisp white and cream belted coat with gold buckles, wide-brimmed hat and a gilded crossbow.",
    "corvos": "Hooded crow lord with a dark feathered cloak, beak-like dark mask, navy-black robes and a twisted staff topped with a teal rune.",
    "domadora": "Wild wolf-tamer girl wearing a wolf-pelt hood, green-and-brown ranger tunic and holding a wooden hunting spear (solo character, no companion animal).",
    "ent": "Ancient tree-spirit king with bark body, leafy green crown, mossy beard and sturdy wooden branch arms.",
    "ladino": "Mischievous halfling rogue in a dark navy hooded vest, black boots, teal scarf and holding twin curved daggers.",
    "lanterna": "Young shadow witch in a dark navy hooded cloak and pointed hat, holding a wrought-iron lantern with a bright teal flame.",
    "mercador": "Mysterious shadow merchant in a dark navy hooded coat, heavy coin pouch, teal-trimmed sash and holding a glowing teal relic.",
    "rainha": "Winter queen in an icy light-blue gown with white fur collar, silver ice tiara and holding a frost crystal scepter.",
    "sentinela": "Crystal sentinel golem made of faceted icy-blue and white quartz plates with silver trim and a crystal halberd.",
    # Deuses
    "abismoD": "God of the Abyss, regal dark-armored deity with horned obsidian crown, dark navy tattered mantle and a colossal teal-edged greatsword.",
    "gaiaD": "Goddess Gaia of Nature, serene forest deity with antlered floral wooden crown, flowing green-and-white robes and a living oak staff.",
    "infernoD": "God of Flames, volcanic armored deity with molten golden crown, dark basalt and crimson armor and a blazing fiery greatsword.",
    "invernoD": "Goddess of Winter, majestic frost deity with silver-ice crown, white fur cape, light-blue armored dress and a frost spear.",
    "solD": "God of the Sun, radiant golden armored deity with sunburst crown, white-and-gold cape and a golden sun-blade.",
    "trovaoD": "God of Thunder, bearded storm deity in dark navy and copper armor with electric-yellow lightning crest and a heavy warhammer.",
    # Fusoes nv4
    "abismo": "Abyssal sovereign knight in dark obsidian and navy plate armor with horned helm, teal glowing visor and a massive dark greatsword.",
    "arcanjoR": "Lightning archangel warrior with crisp feathered wings, white-and-gold armored tunic, golden halo and a crackling golden-white spear.",
    "arvoreS": "Sacred tree guardian warrior with living bark armor, vibrant green leaf mantle, antler crown and a carved wooden war-staff.",
    "avatar": "Elemental avatar mage in dark navy and copper ceremonial robes with electric-yellow storm gauntlets and a crackling lightning staff.",
    "banshee": "Banshee queen spirit in tattered dark navy and black royal gown, pale face, silver-teal circlet and a spectral teal blade.",
    "dragao": "Dragon emperor humanoid knight with crimson dragon-scale armor, small compact folded red dragon wings, horned golden helm and a fiery halberd.",
    "eclipseL": "Eclipse lord paladin in white-and-gold armored robes with sun-and-crescent emblem on the chest and a radiant golden sword.",
    "fenixI": "Imperial phoenix warrior in red-and-gold feathered armor, crested golden helmet, compact fiery wings and a blazing lance.",
    "glacial": "Glacial titan armored giant with frost-blue ice plates, white fur pauldrons, icy beard and a heavy frozen warhammer.",
    "hidra": "Storm hydra beast-warrior with green scaled armor, horned reptile helm and twin emerald-and-wood polearms.",
    "inferno": "Lord of the Inferno demon knight with dark volcanic horned armor, glowing orange magma cracks and a flaming greatsword.",
    "leviata": "Tempest leviathan sea-warrior with icy-blue finned scale armor, silver crest helm and a sharp frost trident.",
    "mamute": "Ancestral mammoth warrior in thick icy-blue fur cloak, ivory-tusk horned helmet, silver frost armor and a massive ice war-club.",
    "ninjaR": "Shadow-lightning shinobi emperor in dark navy ninja armor, face mask, teal sash and twin curved steel kunai blades.",
    "praga": "Plague matriarch witch in dark navy hooded cloak with chitin-styled pauldrons, teal venom vials and a gnarled bone-and-teal staff.",
    "serafim": "Dawn seraphim angel with compact white feathered wings, white-and-gold plate dress and a golden sun-spear.",
    "supernova": "Supernova herald mage in dark navy and copper star-patterned robes, golden celestial circlet and an electric-yellow storm staff.",
    "trovao": "Thunder lord dwarf king with braided golden beard, dark navy and copper plate armor and a massive electric-yellow runed warhammer.",
    "valqC": "Celestial valkyrie warrior with compact white wings, silver-and-ice-blue plate armor, frost kite shield and a crystalline spear.",
    "vida": "Mother of the Forest elf queen with leafy antler crown, vibrant green-and-white robes and a blooming wooden staff.",
    "vulcano": "Volcanic colossus golem made of chunky dark basalt boulders with glowing orange-red magma seams and molten rock fists.",
    # Fusoes nv2
    "altacleriga": "High cleric priestess in crisp white-and-gold ceremonial robes, golden mitre crown and a radiant sun-tipped staff.",
    "atirador": "Lightning marksman elf in dark navy and copper leather armor, winged storm helmet and a charged electric-yellow longbow.",
    "boreal": "Boreal huntress archer with antler headband, green-and-brown fur-trimmed ranger tunic and a wooden hunting bow.",
    "bosque": "Forest guardian elf woman with flower-and-leaf crown, green-and-brown layered tunic, small wooden shoulder charm and an oak staff.",
    "ceifador": "Twilight reaper skeleton knight in dark navy hooded cloak, dark iron crown and a sharp dark-steel scythe with teal edge.",
    "cinzas": "Ash druid elder with thick white beard, leafy wooden circlet, green-and-brown robes and a gnarled wooden staff.",
    "espectro": "Frost-shadow wraith assassin in dark navy tattered hood, pale teal spectral face and twin curved dark-teal daggers.",
    "feras": "Beastmaster orc warrior with wolf-pelt shoulder guard, green-and-brown leather armor, leaf crown and a wooden hunting spear.",
    "forja": "Runic dwarf blacksmith with fiery red braided beard, red headband, dark leather apron, red-and-gold bracers and a glowing runed forge hammer.",
    "inquisidor": "Shadow inquisitor in dark navy hooded coat, dark leather belt, spellbook in one hand and a teal-edged dagger in the other.",
    "juiz": "Thunder judge dwarf paladin with winged white-and-gold helm, braided beard, bright gold-and-white armor and a golden warhammer.",
    "lamina": "Shadow-blade halfling assassin in dark navy bandana, sleek black-and-navy leather armor, teal trim and twin steel blades.",
    "lanceiroT": "Storm goblin lancer in dark navy hood, copper-trimmed armor and a crackling electric-yellow storm spear.",
    "magma": "Magma berserker orc with dark volcanic bracers, red-and-orange leather armor and glowing molten-lava gauntlets.",
    "mongeT": "Tempest monk martial artist in dark navy headband, copper-and-navy belted gi and crackling electric-yellow wrapped fists.",
    "nevasca": "Blizzard witch girl in a white-fur-trimmed icy-blue parka hood, winter dress and holding a frosted ice orb.",
    "oraculo": "Crystal oracle elf in white-and-gold ceremonial robes, golden sunlit crown and holding an open gilded spellbook.",
    "plasma": "Plasma goblin mage in a pointed dark-navy wizard hat, copper-trimmed robes and a crackling electric-yellow lightning staff.",
    "podre": "Lord of Rot skeleton necromancer in tattered dark navy bandages, dark iron crown and a jagged steel scythe with teal accents.",
    "solar": "Solar knight paladin in gleaming white-and-gold plate armor, sunburst helmet and a bright golden sun-blade.",
    "vapor": "Steam mage boy in a pointed icy-blue wizard hat with silver goggles, light-blue and white coat and holding a frosted glass orb.",
    # Fusoes nv3
    "anciao": "Elder archdruid with long white beard, wooden antler crown, vibrant green-and-brown robes and a blooming oak staff.",
    "arquimago": "Tempest archmage with long white beard, pointed dark-navy wizard hat with electric-yellow stars, copper trim and a lightning staff.",
    "colosso": "Thorn colossus orc brute with mossy green bark pauldrons, wooden thorny bracers, brown war-belt and heavy vine-wrapped fists.",
    "eclipse": "Eclipse arcanist elf in white-and-gold hooded mage robes with golden sun emblem and a radiant golden blade.",
    "fantasma": "Phantom assassin in dark navy hooded cloak, pale ghostly face, teal scarf and twin curved dark-teal daggers.",
    "fenix": "Phoenix summoner dragonborn mage in a pointed red-and-gold wizard hat, crimson robes and a flame-topped wooden staff.",
    "furacao": "Hurricane lord goblin warrior in horned dark-navy helm, copper-trimmed armor and a crackling electric-yellow storm spear.",
    "hierofante": "Golden hierophant high priest with neatly trimmed beard, crisp white-and-gold papal vestments, golden crown and a sun-tipped staff.",
    "lich": "Lich king skeleton sorcerer in dark navy royal robes, dark iron crown, teal-trimmed collar and holding a glowing teal orb.",
    "rainhaE": "Eternal Ice Queen elf with tall silver-ice crown, icy light-blue armored dress, white fur cape and holding a frost orb.",
    "tita": "Magma titan horned warrior with dark basalt-and-crimson plate armor, glowing orange lava cracks and a heavy molten warhammer.",
    "valquiria": "Boreal valkyrie warrior with winged silver helmet, icy light-blue and white plate armor and a sharp frost sword.",
    # Chefes, inimigos e lacaios
    "b_abyss": "Abyssal tentacle-eye boss monster with dark navy-black armored tentacles, obsidian ridges and a fierce glowing teal central eye.",
    "b_snow": "Coiled frost-serpent ice dragon boss with chunky icy-blue scales, white crystalline spines, fierce chibi head and dark outline.",
    "e_h": "Goblin shaman enemy in earthy brown rags, leafy headdress and holding a crooked wooden staff topped with a bright emerald green crystal.",
    "e_s": "Undead stone golem enemy with dark slate-grey cracked rock body, skull-like face, iron pauldrons and glowing teal eyes.",
    "m_esqueleto": "Cute chibi skeleton warrior minion with crisp bone body, glowing teal eye sockets, short iron sword and round wooden buckler shield.",
}


def score_sprite(item):
    """
    Retorna (A, B, C, D, E, F, G, motivo_curto) baseado na inspecao visual
    dos 17 contact sheets (lote_01..lote_17) + telemetria tecnica.
    """
    f = item["file"]
    bid = item["base_id"]
    var = item["var"]
    tipo = item["tipo"]
    out_r = item["outline_ratio"]

    # 1. HEROIS-BASE (33)
    BASE_SCORES = {
        "alquimista.png": (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta F; contorno levemente mais fino (0,59x) e recorte rente/manchas."),
        "anao.png":       (2, 2, 1, 2, 2, 2, 2, "Otimo chibi no padrao das referencias; apenas recorte rente a borda."),
        "arcanjo.png":    (0, 2, 1, 1, 1, 2, 0, "Proporcao esguia (~4 cabecas, nao chibi) e armadura marrom apagada."),
        "bardo.png":      (2, 2, 1, 1, 0, 1, 1, "Notas musicais e brilho roxo/rosa violam paleta; contorno fino (0,44x)."),
        "brasa.png":      (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta F; contorno 0,59x e recorte rente/manchas."),
        "cacadora.png":   (1, 2, 1, 1, 0, 2, 1, "Sobretudo marrom-cinza foge da paleta Luz (branco/dourado) e proporcao alongada."),
        "cleriga.png":    (2, 2, 1, 2, 1, 2, 1, "Chibi bom, mas tem brilho rosa/lilas na lanterna do cajado."),
        "cogumelos.png":  (2, 2, 1, 2, 2, 2, 2, "Chibi muito alinhado as referencias; apenas recorte rente/manchas."),
        "corvos.png":     (0, 2, 1, 1, 0, 1, 0, "Esguio (~3,5 cabecas), paleta roxo-escuro sem verde-agua e corvos soltos."),
        "crio.png":       (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta G; contorno 0,59x e recorte rente/manchas."),
        "domadora.png":   (1, 2, 1, 1, 2, 1, 0, "Dois personagens na imagem (garota + lobo lado a lado) e contorno fino (0,44x)."),
        "dragonesa.png":  (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta F; contorno 0,59x e recorte rente/manchas."),
        "druida.png":     (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta N; contorno 0,59x e recorte rente/manchas."),
        "elfa.png":       (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta N; contorno 0,59x e recorte rente."),
        "ent.png":        (1, 2, 1, 1, 0, 1, 1, "Aura roxa/rosa ao redor do corpo viola regra de cores; contorno fino (0,44x)."),
        "gnoma.png":      (2, 2, 1, 2, 2, 2, 2, "Otimo chibi e paleta R; apenas recorte rente/manchas."),
        "grifo.png":      (1, 2, 1, 2, 1, 2, 1, "Cavaleiro montado em grifo (2 figuras), contorno fino (0,44x) e paleta marrom."),
        "ladino.png":     (2, 2, 1, 1, 0, 2, 1, "Roupa roxa viva viola paleta Sombra e proibicao de roxo."),
        "lanceira.png":   (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta G; contorno 0,59x e recorte rente."),
        "lanterna.png":   (2, 2, 1, 1, 0, 2, 1, "Roupa e aura roxas vivas violam paleta Sombra e proibicao de roxo."),
        "mercador.png":   (2, 2, 1, 1, 0, 2, 1, "Capa roxa viva viola paleta Sombra e proibicao de roxo."),
        "monge.png":      (1, 2, 1, 2, 1, 2, 1, "Proporcao ~3 cabecas e brilho roxo-azulado nos punhos."),
        "necro.png":      (2, 2, 1, 2, 1, 2, 1, "Bom chibi, mas paleta cinza/marrom sem acento verde-agua de Sombra."),
        "novica.png":     (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta L; apenas recorte rente/manchas."),
        "paladino.png":   (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta L; apenas recorte rente/manchas."),
        "piro.png":       (2, 2, 1, 2, 2, 2, 1, "Bom chibi e paleta F; apenas recorte rente/manchas."),
        "rainha.png":     (0, 2, 1, 1, 0, 1, 0, "Esguia (~4 cabecas, nao chibi), brilhos rosa/roxo e contorno fino (0,44x)."),
        "runas.png":      (2, 2, 1, 2, 1, 2, 1, "Bom chibi, mas tem faiscas rosa/lilas ao redor do livro."),
        "sentinela.png":  (1, 2, 0, 1, 2, 1, 1, "Contorno escuro quase ausente (0,29x) e brilho azul vazando nas bordas."),
        "sombra.png":     (2, 2, 1, 2, 1, 2, 1, "Bom chibi, mas capa vermelha/cinza sem verde-agua da escola Sombra."),
        "tempestade.png": (2, 2, 1, 1, 1, 2, 1, "Elemental azul puro sem amarelo/cobre da escola R e raios soltos."),
        "xama.png":       (2, 2, 1, 2, 2, 2, 2, "Otimo chibi e paleta R; apenas recorte rente/manchas."),
        "yeti.png":       (2, 2, 1, 2, 2, 2, 2, "Otimo chibi bem proximo ao e_troll de referencia; apenas recorte rente."),
    }
    if f in BASE_SCORES:
        return BASE_SCORES[f]

    # 2. DEUSES (6)
    GOD_SCORES = {
        "abismoD.png":  (1, 2, 1, 1, 0, 1, 0, "Inteiro roxo/magenta vivo com franja magenta (0,34%) e aura gigante."),
        "gaiaD.png":    (1, 2, 0, 1, 1, 1, 0, "Contorno escuro ausente (0,26x) e halo luminoso enorme borrando a silhueta."),
        "infernoD.png": (1, 2, 0, 1, 2, 1, 0, "Contorno fino (0,39x) e anel de fogo gigante sujando a silhueta em 100px."),
        "invernoD.png": (1, 2, 0, 1, 2, 1, 0, "Contorno ausente (0,26x) e halo de gelo enorme estourando as bordas."),
        "solD.png":     (1, 2, 0, 1, 1, 1, 0, "Zero contorno escuro (0,00x), brilho branco/pastel estourado."),
        "trovaoD.png":  (1, 2, 0, 1, 1, 1, 0, "Contorno ausente (0,26x) e anel de raios/brilho poluindo a silhueta."),
    }
    if f in GOD_SCORES:
        return GOD_SCORES[f]

    # 3. CHEFES, INIMIGOS E LACAIOS (18)
    OTHER_SCORES = {
        "b_abyss.png":    (1, 2, 2, 2, 0, 2, 0, "Monstro inteiro roxo vivo (proibido pela regra de cores)."),
        "b_forest.png":   (2, 2, 1, 2, 2, 2, 2, "Otimo chibi Rei Goblin; apenas recorte rente/manchas."),
        "b_lava.png":     (2, 2, 1, 2, 2, 2, 2, "Otimo chibi muito proximo do e_golemmagma; apenas recorte rente/manchas."),
        "b_sand.png":     (2, 2, 1, 2, 1, 2, 1, "Bom chibi farao, mas tem brilho rosa/lilas no cajado."),
        "b_snow.png":     (1, 1, 0, 1, 1, 1, 0, "Contorno escuro ausente (0,14x), brilho branco e baforada rosa."),
        "b_swamp.png":    (2, 2, 1, 2, 2, 1, 1, "Bom chibi bruxa, mas contorno fino (0,41x) e fumaca verde solta."),
        "e_a.png":        (2, 2, 1, 2, 2, 2, 2, "Otimo chibi orc blindado; altura 300/320 (-6,2%) e recorte rente."),
        "e_b.png":        (2, 2, 1, 2, 2, 2, 2, "Otimo chibi orc bruto; apenas recorte rente a borda."),
        "e_f.png":        (1, 2, 2, 2, 1, 2, 1, "Bom contorno (0,85x), mas asas derrubam altura para 260/320 e cores apagadas."),
        "e_g.png":        (2, 2, 2, 2, 2, 2, 2, "Otimo chibi goblin com bom contorno (0,73x); so altura 300/320 e recorte (ja tem atlas!)."),
        "e_h.png":        (2, 2, 1, 2, 0, 1, 1, "Brilho rosa/roxo ao redor do cristal do cajado viola regra de cores."),
        "e_l.png":        (2, 1, 1, 2, 1, 2, 1, "Pose correndo de lado, cinza apagado e altura baixa (274/320)."),
        "e_r.png":        (2, 2, 1, 2, 2, 2, 1, "Bom chibi goblin ladino; altura 295/320 (-7,8%) e recorte rente."),
        "e_s.png":        (2, 2, 1, 2, 0, 2, 0, "Corpo inteiro roxo vivo viola proibicao de roxo."),
        "m_broto.png":    (2, 2, 1, 2, 2, 2, 2, "Otimo lacaio chibi; apenas recorte rente/manchas."),
        "m_esqueleto.png":(2, 2, 1, 1, 0, 2, 1, "Olhos roxo-magenta vivos violam regra de cores e fumaca nos pes."),
        "m_lobo.png":     (2, 2, 1, 2, 2, 1, 2, "Otimo lacaio chibi; apenas recorte rente e estrelinhas soltas."),
        "m_torreta.png":  (2, 2, 1, 2, 2, 2, 2, "Otimo lacaio chibi limpo; apenas recorte rente/manchas."),
    }
    if f in OTHER_SCORES:
        return OTHER_SCORES[f]

    # 4. FUSOES (nv4, nv2, nv3) - avaliacao por familia e variante baseada nos contact sheets
    # 4a. Arquivos legados sem sufixo (<id>.png)
    if var == "":
        LEGACY_SCORES = {
            # nv4 base
            "abismo.png":      (1, 2, 0, 1, 0, 1, 0, "Legado divergente das variantes; roxo vivo, contorno 0,29x e aura gigante."),
            "avatar.png":      (1, 2, 0, 1, 1, 1, 0, "Legado divergente; contorno 0,15x e aura elemental gigante."),
            "dragao.png":      (1, 2, 1, 2, 2, 1, 1, "Legado divergente das variantes C/R/E/L; asas largas e contorno 0,44x."),
            "glacial.png":     (2, 2, 0, 1, 2, 1, 0, "Legado divergente; contorno 0,00x totalmente perdido no brilho de gelo."),
            "trovao.png":      (2, 2, 0, 1, 1, 1, 0, "Legado divergente; contorno 0,15x e aura roxa/azul gigante."),
            "vida.png":        (2, 2, 1, 1, 0, 1, 0, "Legado divergente; aura rosa/amarela enorme ao redor da personagem."),
            # nv2 base
            "altacleriga.png": (2, 2, 1, 2, 1, 2, 1, "Legado chibi melhor que C/R/E/L, mas com brilho rosa no cajado e diverge das variantes."),
            "atirador.png":    (2, 2, 1, 2, 1, 2, 1, "Legado chibi diverge das variantes; roupa verde foge da paleta Raio."),
            "boreal.png":      (2, 2, 1, 2, 2, 2, 1, "Legado chibi diverge das variantes C/R/E/L (que sao mais altas)."),
            "bosque.png":      (2, 2, 1, 2, 1, 2, 1, "Legado chibi diverge das variantes e tem brilho rosa no cajado."),
            "ceifador.png":    (2, 2, 1, 1, 0, 2, 1, "Foice e armadura roxas vivas violam paleta Sombra; contorno 0,44x."),
            "cinzas.png":      (2, 2, 1, 2, 2, 2, 1, "Bom chibi druida; apenas recorte rente/manchas e leve divergencia das variantes."),
            "espectro.png":    (2, 2, 0, 1, 2, 1, 0, "Zero contorno escuro (0,00x), brilho ciano estourado."),
            "feras.png":       (2, 2, 1, 2, 2, 2, 2, "Otimo chibi orc; apenas recorte rente/manchas (melhor que C/R/E/L)."),
            "forja.png":       (2, 2, 1, 2, 2, 2, 2, "Otimo chibi anao ferreiro; apenas recorte rente/manchas."),
            "inquisidor.png":  (2, 2, 1, 2, 1, 2, 1, "Bom chibi, mas cinza sem verde-agua e adaga flutuando solta."),
            "juiz.png":        (2, 2, 1, 2, 2, 2, 1, "Bom chibi anao paladino; apenas altura 284/300 (-5,3%) e recorte."),
            "lamina.png":      (2, 2, 2, 1, 0, 2, 1, "Roupa toda roxa viva viola regra de cores e altura 248/300."),
            "lanceiroT.png":   (2, 2, 2, 2, 1, 2, 1, "Bom chibi goblin, mas altura 241/300 (-19,7%) e paleta sem amarelo/cobre."),
            "magma.png":       (2, 2, 1, 2, 2, 2, 2, "Otimo chibi orc de magma; apenas recorte rente/manchas."),
            "mongeT.png":      (2, 2, 0, 1, 2, 1, 0, "Contorno ausente (0,15x) e redemoinho de poeira no chao."),
            "nevasca.png":     (2, 2, 1, 2, 2, 2, 1, "Bom chibi elfa de gelo, mas e personagem totalmente diferente de C/R/E/L."),
            "oraculo.png":     (2, 2, 1, 1, 0, 1, 0, "Paleta gelo/roxo foge totalmente da escola Luz (branco/dourado)."),
            "plasma.png":      (2, 2, 1, 1, 0, 2, 1, "Chapeu e manto roxos vivos violam regra de cores e paleta Raio."),
            "podre.png":       (2, 2, 1, 1, 1, 2, 1, "Chibi razoavel, mas contorno fino (0,44x) e paleta verde/cinza sem verde-agua."),
            "solar.png":       (2, 2, 1, 2, 2, 2, 1, "Bom chibi cavaleiro solar; contorno 0,44x e recorte rente/manchas."),
            "vapor.png":       (2, 2, 1, 2, 1, 2, 1, "Bom chibi, mas metade laranja/fogo foge da paleta Gelo e fumaca solta."),
            # nv3 base
            "anciao.png":      (2, 2, 1, 2, 1, 2, 1, "Bom chibi druida (melhor que C/R/E/L), mas brilho rosa no cajado e contorno 0,44x."),
            "arquimago.png":   (2, 2, 1, 2, 2, 2, 1, "Bom chibi arquimago (melhor que C/R/E/L); contorno 0,44x e recorte."),
            "colosso.png":     (2, 2, 1, 2, 2, 2, 1, "Bom chibi orc de espinhos; altura 278/300 (-7,3%) e contorno 0,48x."),
            "eclipse.png":     (2, 2, 1, 1, 0, 2, 1, "Metade roxo vivo (proibido) e personagem diferente de eclipse_C/R/E/L."),
            "fantasma.png":    (2, 2, 0, 1, 1, 1, 0, "Contorno ausente (0,15x) e brilho ciano/roxo vazando."),
            "fenix.png":       (2, 2, 1, 2, 2, 2, 2, "Otimo chibi dragao-mago (melhor que C/R/E/L); apenas recorte rente/manchas."),
            "furacao.png":     (2, 2, 1, 2, 1, 2, 1, "Bom chibi orc, mas diverge de furacao_C/R/E/L (goblin) e paleta sem amarelo."),
            "hierofante.png":  (2, 2, 1, 2, 1, 2, 1, "Bom chibi papa (melhor que C/R/E/L), mas brilho rosa no livro e contorno 0,44x."),
            "lich.png":        (2, 2, 1, 1, 0, 2, 1, "Manto e orbe roxos vivos violam paleta Sombra e proibicao de roxo."),
            "rainhaE.png":     (2, 2, 0, 1, 2, 2, 0, "Contorno escuro quase ausente (0,15x) e brilho branco nas bordas."),
            "tita.png":        (2, 2, 1, 2, 2, 2, 1, "Bom chibi tita de lava (diverge de tita_C/R/E/L que e orc verde); contorno 0,44x."),
            "valquiria.png":   (2, 2, 1, 2, 2, 2, 1, "Bom chibi valquiria (melhor que C/R/E/L); contorno 0,44x e recorte."),
        }
        return LEGACY_SCORES[f]

    # 4b. Variantes _E (Epico) -> quase todas ficam ROXAS VIVAS! Excecao: solar_E
    if var == "E":
        if bid == "solar":
            return (1, 2, 1, 2, 2, 2, 1, "Unica variante E sem roxo, mas proporcao ~3 cabecas e altura 268/300 (-10,7%).")
        if out_r < 0.35:
            return (0 if "nv4" in tipo else 1, 2, 0, 1, 0, 1, 0, f"Variante E pintada de roxo vivo (proibido) e contorno muito fino ({out_r:.2f}x).")
        a = 0 if bid in {
            "abismo", "arcanjoR", "arvoreS", "avatar", "banshee", "dragao",
            "fenixI", "hidra", "inferno", "leviata", "mamute", "ninjaR",
            "praga", "serafim", "supernova", "valqC", "vida", "vulcano",
            "altacleriga", "podre", "hierofante", "rainhaE", "valquiria",
        } else 1
        return (a, 2, 1, 1, 0, 1, 0, "Variante E converte a armadura/efeitos para roxo vivo (viola paleta e regra sem roxo).")

    # 4c. Variantes _L (Lendario) -> quase todas perdem contorno em aura brilhante gigante
    if var == "L":
        if bid == "solar":
            return (1, 2, 1, 1, 2, 1, 0, "Aura solar brilhante reduz altura para 238/300 (-20,7%) e suja silhueta.")
        if bid == "vulcano":
            return (0, 2, 1, 2, 2, 1, 0, "Proporcao alta (~3,5 cabecas, nao chibi) e chamas estourando nas bordas.")
        if out_r < 0.35:
            return (0 if "nv4" in tipo else 1, 2, 0, 1, 0, 1, 0, f"Aura luminosa/roxa gigante apaga contorno escuro ({out_r:.2f}x) e polui silhueta em 100px.")
        return (0 if "nv4" in tipo else 1, 2, 0, 1, 0, 1, 0, "Brilhos/auras roxas e douradas estourando o contorno e quebrando consistencia.")

    # 4d. Variantes _C e _R (Comum e Raro)
    # Familias nv4 com proporcao alta/esguia (~3.5-4.5 cabecas) ou contorno fino ou paleta errada
    NV4_TALL_OR_WRONG = {
        "abismo":    (0, 2, 0 if out_r < 0.35 else 1, 1, 0, 1, 0, "Proporcao esguia (~4 cabecas), contorno fino e paleta roxa/escura sem verde-agua."),
        "arcanjoR":  (0, 2, 0 if out_r < 0.35 else 1, 1, 1, 2, 0, "Proporcao esguia (~4 cabecas, nao chibi) e contorno muito fino."),
        "arvoreS":   (0, 2, 1, 1, 1, 1, 0, "Proporcao alta (~3,8 cabecas) e silhueta carregada de galhos."),
        "avatar":    (0, 2, 0 if out_r < 0.35 else 1, 1, 1, 1, 0, "Proporcao esguia (~4 cabecas) e contorno muito fino."),
        "banshee":   (0, 2, 0 if out_r < 0.35 else 1, 1, 0, 1, 0, "Proporcao esguia (~4 cabecas), contorno fino e tons roxo/lilas."),
        "dragao":    (0, 2, 0 if out_r < 0.35 else 1, 1, 2, 1, 0, "Proporcao nao chibi, contorno fino e asas encolhem altura (254-264px)."),
        "fenixI":    (0, 2, 0 if out_r < 0.35 else 1, 1, 2, 1, 0, "Proporcao esguia (~4 cabecas) e contorno muito fino."),
        "hidra":     (0, 2, 0 if out_r < 0.35 else 1, 1, 1, 1, 0, "Criatura multi-cabeca sem proporcao chibi e contorno muito fino."),
        "inferno":   (0, 2, 0 if out_r < 0.35 else 1, 1, 2, 1, 0, "Proporcao alta (~4 cabecas) e contorno fino."),
        "leviata":   (0, 2, 0 if out_r < 0.35 else 1, 1, 2, 1, 0, "Serpente/guerreiro alongado sem proporcao chibi e contorno fino."),
        "mamute":    (0, 2, 0, 1, 2, 1, 0, "Cavaleiro montado em mamute (2 figuras), nao chibi e contorno 0,29x."),
        "ninjaR":    (0, 2, 1 if var == "C" else 2, 1, 0, 2, 0, "Proporcao alongada (~3,5 cabecas) e roupa arroxeada sem verde-agua."),
        "praga":     (0, 2, 2, 1, 0, 1, 0, "Proporcao alongada (~3,5 cabecas), pernas de aranha e tons roxo/verde."),
        "serafim":   (0, 2, 0 if out_r < 0.35 else 1, 1, 2, 2, 0, "Proporcao esguia (~3,8 cabecas) e contorno fino (0,29-0,44x)."),
        "supernova": (0, 2, 1, 1, 0, 2, 0, "Proporcao esguia (~3,5 cabecas) e pele/roupa roxa viva (foge da paleta Raio)."),
        "valqC":     (0, 2, 1, 1, 2, 2, 0, "Proporcao esguia (~3,5 cabecas) e contorno fino (0,44x)."),
        "vida":      (0, 2, 1, 1, 1, 2, 0, "Proporcao esguia (~3,8 cabecas, nao chibi) e cores apagadas no Comum."),
        "vulcano":   (0, 2, 2 if var == "C" else 1, 2, 1 if var == "C" else 2, 2, 0, "Proporcao alta (~3,5 cabecas) diferente do chibi compacto da referencia e_golemmagma."),
    }
    if bid in NV4_TALL_OR_WRONG:
        return NV4_TALL_OR_WRONG[bid]

    # nv4 mais proximos de chibi (eclipseL, glacial, trovao) -> REVISAR ou REGERAR
    if bid == "eclipseL":
        return (1, 2, 1, 2, 1, 2, 1, "Proporcao ~3 cabecas e paleta azul-escuro/cinza (pouco branco/dourado para Luz).")
    if bid == "glacial":
        return (1, 2, 1, 2, 2, 2, 1, "Proporcao ~3 cabecas, contorno fino (0,44x) e estilo diverge de glacial.png.")
    if bid == "trovao":
        return (1, 2, 1, 2, 1 if var == "C" else 2, 2, 1, "Anao solido (~3 cabecas), mas Comum muito desaturado e diverge de trovao.png.")

    # nv2 e nv3 variantes _C e _R
    SLENDER_OR_PURPLE_CR = {
        "altacleriga": (0, 2, 1, 1, 1, 2, 0, "Proporcao esguia (~3,8 cabecas), contorno fino (0,44x) e Comum apagado."),
        "ceifador":    (1, 2, 1, 1, 0, 2, 0, "Foice roxa/rosa viola regra sem roxo; proporcao alongada (~3,3 cabecas)."),
        "lamina":      (1, 2, 1, 1, 0, 2, 0, "Bandana e detalhes roxos violam regra sem roxo; proporcao ~3,2 cabecas."),
        "oraculo":     (1, 2, 1, 1, 0, 1, 0, "Paleta gelo/azul-roxo errada para escola Luz e livro flutuando solto."),
        "plasma":      (1, 2, 1, 1, 0, 2, 0, "Chapeu e manto roxos violam regra sem roxo e paleta Raio."),
        "podre":       (0, 2, 1, 1, 1, 2, 0, "Esqueleto alto/esguio (~3,8 cabecas) e contorno fino (0,44x)."),
        "anciao":      (0, 2, 1, 1, 1, 2, 0, "Proporcao esguia (~3,5 cabecas) bem menos chibi que anciao.png."),
        "arquimago":   (0, 2, 1, 1, 1, 2, 0, "Proporcao esguia (~3,5 cabecas) e Comum apagado; diverge de arquimago.png."),
        "eclipse":     (0, 2, 1, 1, 0, 2, 0, "Proporcao esguia (~3,5 cabecas), roupa marrom/escura foge da paleta Luz."),
        "fantasma":    (0, 2, 1, 1, 1, 2, 0, "Proporcao esguia (~3,5 cabecas) e cores apagadas."),
        "fenix":       (0, 2, 2, 1, 1, 2, 0, "Proporcao esguia (~3,5 cabecas) e Comum cinza-escuro foge da paleta Fogo."),
        "hierofante":  (0, 2, 1, 1, 1, 2, 0, "Proporcao esguia (~3,8 cabecas) e personagem diverge de hierofante.png."),
        "lich":        (0, 2, 1, 1, 0, 2, 0, "Proporcao esguia (~3,5 cabecas) e orbe roxo viola regra sem roxo."),
        "rainhaE":     (0, 2, 1, 1, 2, 2, 0, "Proporcao esguia (~3,8 cabecas), contorno 0,44x e orbe flutuando."),
        "valquiria":   (0, 2, 1, 1, 2, 2, 0, "Proporcao esguia (~3,8 cabecas) e contorno fino (0,44x)."),
        "atirador":    (1, 2, 1, 1, 1, 2, 0, "Proporcao ~3,3 cabecas, cores marrons apagadas fogem da paleta Raio."),
        "boreal":      (1, 2, 2 if var == "C" else 1, 1, 1, 2, 0, "Proporcao ~3,3 cabecas e cores apagadas; diverge do chibi boreal.png."),
        "bosque":      (1, 2, 2, 1, 1, 2, 0, "Proporcao ~3,3 cabecas, Comum marrom apagado e diverge de bosque.png."),
    }
    if bid in SLENDER_OR_PURPLE_CR:
        return SLENDER_OR_PURPLE_CR[bid]

    # Restantes nv2/nv3 _C e _R (mais encorpados ~3 cabecas -> REVISAR COM O THIAGO, 10-11)
    STOCKY_CR = {
        "cinzas":     (1, 2, 1, 2, 2, 2, 1, "Proporcao ~3 cabecas (um pouco menos chibi que refs) e contorno 0,59-0,73x."),
        "espectro":   (1, 2, 1, 2, 2, 2, 1, "Proporcao ~3 cabecas e boa paleta azul-marinho/verde-agua; contorno 0,59x."),
        "feras":      (1, 2, 1, 2, 2, 2, 1, "Orc encorpado (~3,2 cabecas), menos chibi que feras.png."),
        "forja":      (1, 2, 1, 2, 1 if var == "C" else 2, 2, 1, "Anao encorpado (~3 cabecas); R encolhe para 251px e C e pouco saturado."),
        "inquisidor": (1, 2, 1, 2, 1, 2, 1, "Proporcao ~3,2 cabecas e paleta cinza/azul apagada."),
        "juiz":       (1, 2, 1, 2, 1 if var == "C" else 2, 2, 1, "Anao encorpado (~3 cabecas), mas C desaturado e R escuro para Luz."),
        "lanceiroT":  (1, 2, 2, 2, 1, 2, 1, "Bom contorno (0,82x), mas altura baixa (267-269px) e paleta sem amarelo."),
        "magma":      (1, 2, 1, 2, 2, 2, 1, "Orc de magma solido (~3 cabecas), contorno 0,44-0,59x."),
        "mongeT":     (1, 2, 1, 2, 1, 2, 1, "Proporcao ~3 cabecas, C desaturado e R com leve brilho roxo nos punhos."),
        "nevasca":    (1, 2, 1, 2, 2, 2, 1, "Boa paleta Gelo (~3 cabecas), mas diverge totalmente de nevasca.png."),
        "solar":      (1, 2, 1, 2, 2, 2, 1, "Bom cavaleiro solar (~3 cabecas), contorno 0,59x."),
        "vapor":      (2, 2, 1, 2, 1, 2, 1, "Bom chibi (~2,8 cabecas), mas roupa metade laranja foge da paleta Gelo."),
        "colosso":    (1, 2, 1, 2, 2, 2, 1, "Orc grande (~3,2 cabecas), C pouco saturado e contorno 0,44-0,59x."),
        "furacao":    (1, 2, 1, 2, 1, 2, 1, "Goblin ~3,2 cabecas, paleta sem amarelo e diverge de furacao.png."),
        "tita":       (1, 2, 1, 2, 1, 2, 1, "Orc verde ~3,2 cabecas foge da paleta Fogo e diverge de tita.png."),
    }
    if bid in STOCKY_CR:
        return STOCKY_CR[bid]

    raise KeyError(f"Sem regra de pontuacao para {f} (bid={bid}, var={var})")


def decide(scores, problems):
    A, B, C, D, E, F, G = scores
    soma = sum(scores)
    if soma <= 9 or A == 0 or C == 0 or G == 0:
        return soma, "REGERAR"
    if soma >= 12:
        if len(problems) == 0:
            return soma, "MANTER"
        return soma, "CORRIGIR SÓ O RECORTE"
    return soma, "REVISAR COM O THIAGO"


def make_prompt(item, var_override=None):
    bid = item["base_id"]
    var = var_override if var_override is not None else item["var"]
    desc = CHAR_DESC.get(bid, f"{item['name']} fantasy character.")
    if var in RARITY_MOD:
        desc = f"{desc} {RARITY_MOD[var]}"
    school = item["school"]
    if school in SCHOOL_PALETTE:
        palette = SCHOOL_PALETTE[school]
    else:
        palette = REALM_PALETTE.get(bid, "Vibrant fantasy palette matching its realm.")
    return PROMPT_TEMPLATE.format(desc=desc, palette=palette)


def main():
    data = json.loads(METRICS_PATH.read_text(encoding="utf-8"))
    items = data["items"]
    refs = data["references"]

    evaluated = []
    for it in items:
        A, B, C, D, E, F, G, motivo = score_sprite(it)
        scores = (A, B, C, D, E, F, G)
        soma, decisao = decide(scores, it["problems"])
        ev = dict(it)
        ev["scores"] = scores
        ev["soma"] = soma
        ev["decisao"] = decisao
        ev["motivo"] = motivo
        evaluated.append(ev)

    counts = Counter(e["decisao"] for e in evaluated)

    lines = []
    lines.append("# Auditoria Visual e Técnica de Sprites Antigos — Forja de Linhagens")
    lines.append("")
    lines.append(
        "> Auditoria **somente leitura** de todos os sprites antigos de personagem em `img/`, "
        "comparados às 3 referências oficiais em `tools/auditoria/ref/` "
        "(`e_golemmagma.jpeg`, `e_troll.jpeg`, `maldicao.jpg`). "
        "Nenhum arquivo de jogo ou referência foi alterado."
    )
    lines.append("")
    lines.append("## 1. Resumo")
    lines.append("")
    lines.append(f"- **Total de sprites antigos analisados:** **{len(evaluated)}** (agrupados em 17 pranchas de comparação em `tools/auditoria/sheets/lote_01.png` .. `lote_17.png`).")
    lines.append(f"- **Ignorados fora do escopo:** 3 ícones PWA (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`), além de `img/fx/`, `img/fundos/`, `img/anim/` e todos os sprites novos listados no padrão.")
    lines.append(
        f"- **Base medida nas 3 referências:** contorno médio equivalente a **{refs['avg_outline_px_at_300']} px** (em altura 300 px), "
        f"saturação média HSV **{refs['avg_sat']}**, brilho médio HSV **{refs['avg_val']}**."
    )
    lines.append("")
    lines.append("| Decisão | Quantidade | % |")
    lines.append("|---|---:|---:|")
    for d in ["MANTER", "CORRIGIR SÓ O RECORTE", "REVISAR COM O THIAGO", "REGERAR"]:
        n = counts.get(d, 0)
        pct = (n / len(evaluated)) * 100
        lines.append(f"| **{d}** | {n} | {pct:.1f}% |")
    lines.append(f"| **TOTAL** | **{len(evaluated)}** | **100.0%** |")
    lines.append("")

    # Resumo por categoria
    lines.append("### Distribuição por categoria")
    lines.append("")
    lines.append("| Categoria | Total | MANTER | CORRIGIR SÓ O RECORTE | REVISAR COM O THIAGO | REGERAR |")
    lines.append("|---|---:|---:|---:|---:|---:|")
    cat_order = [
        ("Heróis-base (nv1)", lambda e: e["prio"] == 1),
        ("Deuses", lambda e: e["prio"] == 2),
        ("Fusões nv4", lambda e: e["prio"] == 3),
        ("Fusões nv2 e nv3", lambda e: e["prio"] == 4),
        ("Chefes antigos", lambda e: e["tipo"] == "chefe"),
        ("Inimigos antigos", lambda e: e["tipo"] == "inimigo"),
        ("Lacaios", lambda e: e["tipo"] == "lacaio"),
    ]
    for label, pred in cat_order:
        sub = [e for e in evaluated if pred(e)]
        c = Counter(e["decisao"] for e in sub)
        lines.append(
            f"| {label} | {len(sub)} | {c['MANTER']} | {c['CORRIGIR SÓ O RECORTE']} | "
            f"{c['REVISAR COM O THIAGO']} | {c['REGERAR']} |"
        )
    lines.append("")

    # 2. TABELA COMPLETA
    lines.append("## 2. Tabela Completa (312 sprites)")
    lines.append("")
    lines.append(
        "Colunas de notas: **A** Proporção chibi (2,5 cabeças) · **B** Vista 3/4 · **C** Contorno grosso/escuro · "
        "**D** Sombreamento pintado · **E** Cores/paleta (sem roxo/rosa/magenta) · **F** Silhueta em 100 px · **G** \"Mesmo artista\"."
    )
    lines.append("")
    lines.append("| Arquivo | Tipo | Altura medida | Problemas técnicos | Notas A–G | Soma | Decisão | Motivo |")
    lines.append("|---|---|---:|---|---|---:|---|---|")
    for e in evaluated:
        prob_txt = "; ".join(e["problems"]) if e["problems"] else "nenhum"
        sc_txt = " ".join(str(x) for x in e["scores"])
        h_txt = f"{e['bbox_h']}/{e['target_h']}px"
        lines.append(
            f"| `{e['file']}` | {e['tipo']} ({e['school']}) | {h_txt} | {prob_txt} | "
            f"`{sc_txt}` | **{e['soma']}** | **{e['decisao']}** | {e['motivo']} |"
        )
    lines.append("")

    # 3. LISTA DE REGERAR EM ORDEM DE PRIORIDADE COM PROMPTS PRONTOS
    lines.append("## 3. Lista de `REGERAR` em Ordem de Prioridade (com Prompts Prontos)")
    lines.append("")
    lines.append(
        "> **Nota sobre animações (`img/anim/`):** Apenas o goblin `e_g.png` possui atlas de animação em `img/anim/` "
        "(`e_g_walk.json` e `e_g_atk.json`). Como **`e_g.png` foi classificado como `CORRIGIR SÓ O RECORTE`** "
        "(estilo excelente, nota 14/14, apenas altura 300/320 e recorte rente), **nenhum inimigo em `REGERAR` exige refazer vídeos de animação agora**."
    )
    lines.append("")
    lines.append(
        "> **Nota sobre arquivos legados de fusão (`<id>.png` sem sufixo `_C/_R/_E/_L`):** "
        "Várias fusões têm um arquivo antigo `<id>.png` convivendo com as 4 variantes `_C/_R/_E/_L`. "
        "Ao regerar uma fusão, gere as 4 variantes (`_C`, `_R`, `_E`, `_L`) mantendo o mesmo personagem e, "
        "se o arquivo legado `<id>.png` ainda for usado como fallback, substitua-o por uma cópia da variante `_C`."
    )
    lines.append("")

    regerar = [e for e in evaluated if e["decisao"] == "REGERAR"]
    prio_labels = {
        1: "Prioridade 1 — Heróis-base (nv1)",
        2: "Prioridade 2 — Deuses",
        3: "Prioridade 3 — Fusões nível 4",
        4: "Prioridade 4 — Fusões níveis 2 e 3",
        5: "Prioridade 5 — Inimigos e chefes antigos",
        6: "Prioridade 6 — Lacaios",
    }

    for prio in [1, 2, 3, 4, 5, 6]:
        sub = [e for e in regerar if e["prio"] == prio]
        lines.append(f"### {prio_labels[prio]} ({len(sub)} sprites)")
        lines.append("")
        if not sub:
            lines.append("_Nenhum sprite nesta prioridade._")
            lines.append("")
            continue

        if prio in (3, 4):
            # Agrupar por familia (base_id) para apresentar C/R/E/L juntos
            by_fam = defaultdict(list)
            for e in sub:
                by_fam[e["base_id"]].append(e)
            for bid in sorted(by_fam.keys()):
                fam_items = by_fam[bid]
                sample = fam_items[0]
                files_list = ", ".join(f"`{x['file']}`" for x in fam_items)
                lines.append(f"#### {sample['name']} (`{bid}`, escola `{sample['school']}`) — {files_list}")
                lines.append("")
                # Emitir prompt para cada variante marcada REGERAR (em ordem C, R, E, L; se houver apenas legado '', gerar nota)
                vars_present = [x["var"] for x in fam_items]
                ordered_vars = [v for v in ["C", "R", "E", "L"] if v in vars_present]
                if "" in vars_present and not ordered_vars:
                    # Apenas o legado <id>.png caiu em REGERAR
                    lines.append(
                        f"- **`{bid}.png` (legado):** se não for apenas substituído pela variante `_C`, usar o prompt base:"
                    )
                    lines.append(f"  > `{make_prompt(sample, var_override='C')}`")
                else:
                    if "" in vars_present:
                        lines.append(
                            f"- **`{bid}.png` (legado):** substituir por cópia da nova variante `{bid}_C.png` para manter consistência."
                        )
                    for v in ordered_vars:
                        lines.append(f"- **`{bid}_{v}.png`:**")
                        lines.append(f"  > `{make_prompt(sample, var_override=v)}`")
                lines.append("")
        else:
            for e in sub:
                anim_note = " ⚠️ **Já tem atlas em `img/anim/` (exigirá refazer vídeos)**" if e["has_anim"] else " *(sem atlas em `img/anim/`)*"
                extra = anim_note if prio == 5 else ""
                lines.append(f"- **`{e['file']}`** — {e['name']} (escola `{e['school']}`, soma `{e['soma']}/14`): {e['motivo']}{extra}")
                lines.append(f"  > `{make_prompt(e)}`")
            lines.append("")

    # 4. LISTA DE CORRIGIR SO O RECORTE
    corrigir = [e for e in evaluated if e["decisao"] == "CORRIGIR SÓ O RECORTE"]
    lines.append(f"## 4. Lista de `CORRIGIR SÓ O RECORTE` ({len(corrigir)} sprites)")
    lines.append("")
    lines.append(
        "Sprites cujo estilo visual já está alinhado às referências (soma ≥ 12, sem nota 0 em A/C/G), "
        "mas que falharam em alguma checagem técnica (principalmente margem 0 px encostando na borda, "
        "pequenas partículas/manchas soltas ou altura levemente fora da faixa ±5%)."
    )
    lines.append("")
    lines.append("| Arquivo | Tipo | Altura medida | Problema técnico exato |")
    lines.append("|---|---|---:|---|")
    for e in corrigir:
        lines.append(
            f"| `{e['file']}` | {e['tipo']} ({e['school']}) | {e['bbox_h']}/{e['target_h']}px | {'; '.join(e['problems'])} |"
        )
    lines.append("")

    # 5. PADROES RECORRENTES
    lines.append("## 5. Padrões Recorrentes Encontrados no Conjunto")
    lines.append("")
    lines.append(
        "1. **Variantes Épicas (`_E`) sistematicamente pintadas de roxo vivo:** "
        "praticamente todas as variantes `_E` de fusões (nv2, nv3 e nv4 — única exceção é `solar_E.png`) "
        "trocaram a paleta da escola por armaduras/efeitos roxos vivos, violando diretamente tanto a paleta de cada escola quanto a proibição de roxo/rosa/magenta."
    )
    lines.append(
        "2. **Variantes Lendárias (`_L`) e todos os 6 Deuses com auras gigantes que apagam o contorno escuro:** "
        "o brilho branco/dourado/roxo vazando em volta do corpo derruba a espessura do contorno escuro para `0,00x–0,29x` da referência e transforma a silhueta em 100 px numa mancha luminosa."
    )
    lines.append(
        "3. **Proporção ~3,5–4 cabeças nas fusões `_C/_R/_E/_L` (menos chibi que as referências):** "
        "enquanto as 3 referências e vários heróis-base/inimigos têm proporção chibi compacta (~2,5 cabeças), "
        "quase todas as fusões nv4 e boa parte das nv2/nv3 `_C/_R/_E/_L` foram geradas com corpos esguios e cabeças menores."
    )
    lines.append(
        "4. **Divergência entre arquivo legado `<id>.png` e as variantes `<id>_C/R/E/L.png`:** "
        "existem 39 arquivos legados de fusão em `img/` que muitas vezes mostram um personagem completamente diferente (ou mais chibi) "
        "do que suas 4 variantes de raridade — exemplos gritantes: `nevasca.png` (elfa azul) vs `nevasca_C..L` (garota de parka), "
        "`tita.png` (titã de lava) vs `tita_C..L` (orc verde), `eclipse.png` (elfo loiro) vs `eclipse_C..L` (elfa de cabelo preto), `furacao.png` (orc) vs `furacao_C..L` (goblin)."
    )
    lines.append(
        "5. **Contorno mais fino que as referências em quase todo o acervo antigo:** "
        "as referências têm contorno equivalente a `6,8 px` em altura 300 px; a maioria dos sprites antigos fica entre `3,0–4,5 px` (`0,44x–0,66x`)."
    )
    lines.append(
        "6. **Recorte rente à borda (0 px de margem) e partículas soltas no recorte atual:** "
        "308 de 312 sprites encostam na borda do PNG (porque o recorte anterior aparou exatamente no bounding box sem padding) "
        "e 197 de 312 têm pequenas manchas/faíscas desconectadas ao redor do personagem. "
        "Para os sprites em `CORRIGIR SÓ O RECORTE`, um simples script de pós-processamento (remover ilhas < 1% da área + adicionar margem transparente de 4–8 px + ajustar altura para o alvo ±5%) resolve todos sem precisar regerar."
    )
    lines.append(
        "7. **Franja magenta praticamente inexistente nos PNGs já recortados:** "
        "apenas `abismoD.png` (0,34% / 25 px) apresentou resíduo magenta mensurável na borda; o problema de cor dominante não é resíduo de chroma key, e sim o uso intencional de roxo/rosa nas roupas, olhos e brilhos mágicos."
    )
    lines.append("")

    REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"Relatorio gerado com sucesso em {REPORT_PATH}")
    print("Contagem final:", dict(counts))
    print(f"Total linhas: {len(lines)}")


if __name__ == "__main__":
    main()
