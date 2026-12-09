# Animações em vídeo: baús, pacotinho e revelação de cartas

Mesmo caminho dos inimigos animados: vídeo curto sobre fundo magenta → eu recorto quadro a quadro
(chroma key + despill) → atlas `.webp` + `.json` em `public/img/anim/` → o jogo toca o atlas no lugar da imagem parada.
Se um atlas faltar, o jogo usa a arte parada atual (nada quebra).

## Regra de ouro (por que separar em duas camadas)

Brilho sobre magenta não recorta: o halo vira rosa (foi o que aconteceu no Baú da Escola aberto).
Por isso cada animação tem **duas camadas**:

1. **Objeto** (baú, pacote): vídeo sobre **magenta chapado**, **sem** brilho, raios, fumaça ou partículas soltas no fundo.
2. **Luz** (explosões, raios, fagulhas): vídeo separado sobre **preto puro**, só luz. Desenhado em modo aditivo por cima do objeto,
   tingido em código na cor da raridade. Um vídeo de luz serve para todas as raridades.

A carta em si **não** vai em vídeo: a frente é montada pelo jogo (arte, nome, números, raridade).
O vídeo dá o verso girando/brilhando e a luz; o jogo troca para a carta real no meio do giro.

## Passo a passo (para cada vídeo)

1. Ferramenta: a mesma que você usa nos heróis (imagem → vídeo, com **quadro inicial**).
2. Quadro inicial: a imagem indicada na tabela (já está em `arte_ui_bruta/grimorio_baus/`). Use a versão **com fundo magenta**.
3. Proporção **1:1**, duração **3 a 5 s** (eu corto o trecho bom; no jogo cada animação dura 1 a 1,8 s), câmera **parada**.
4. Cole o **Estilo-base** + o prompt específico. Se a ferramenta tiver "negative prompt", cole o **Negativo**.
5. Gere 2 ou 3 e escolha a que tem o fundo mais uniforme e o objeto sem deformar.
6. Salve com o nome da tabela em **`arte_ui_bruta/animacoes/`** (`.mp4`) e me avise. Eu recorto, monto e ajusto o tempo.

**Estilo-base (objeto, magenta):**
> Hand-painted fantasy mobile game asset animation, same art style as the reference image, thick dark outlines, warm forge palette. Locked static camera, no zoom, no pan, object stays centered and the same size. Solid flat pure magenta #FF00FF background that never changes color or brightness, no shadow on the background, no light spill, no glow, no particles outside the object, no text.

**Estilo-base (luz, preto):**
> Magical light effect animation for a mobile game, glowing light only on a pure black #000000 background, no objects, no characters, no text, locked camera, centered, the effect starts small, bursts, then fades back to pure black.

**Negativo (todos):**
> camera movement, zoom, background change, gradient background, shadows, floor, table, hands, people, text, watermark, extra objects, morphing, melting

## Lista de vídeos

### A. Baús abrindo (objeto, magenta). Quadro inicial: `bau_<x>_fechado.png`

| Arquivo | Prompt específico |
|---|---|
| `bau_m_abrir.mp4` | The wooden chest shakes twice, then the lid swings open; inside, gold coins are revealed. The lid stays open at the end. No light rays. |
| `bau_p_abrir.mp4` | The silver and gold chest rattles, the lock pops, the lid flips open; inside, gold coins and a red card pack. The lid stays open. No light rays. |
| `bau_o_abrir.mp4` | The ornate golden chest with crown lock trembles strongly, the crown lock turns, the lid bursts open; inside, a pile of gold coins and a red card pack. The lid stays open. No light rays. |
| `bau_l_abrir.mp4` | The legendary chest trembles violently, its gems flash briefly, the lid slams open; inside, heaps of gold and a red card pack. The lid stays open. No light rays outside the chest. |
| `bau_e_abrir.mp4` | The teal chest with the round medallion shakes, the medallion spins once, the lid opens; inside, gold coins and a red card pack. The lid stays open. Keep the round medallion empty (no symbol). |

(Madeira `m` sem pacote se quiser variar; no jogo o pacote sai de todos os baús, então tanto faz.)

### B. Pacotinho (objeto, magenta). Quadro inicial: `pack_fechado.png`

| Arquivo | Prompt específico |
|---|---|
| `pack_tremer.mp4` | The sealed red foil card pack wiggles and bounces in place, like something inside wants to come out, seamless loop, returns to the starting pose. |
| `pack_rasgar.mp4` | The top strip of the red foil card pack tears off along the zigzag line and flies away upward, the pack opens slightly at the top; the pack stays in place. No light, no cards visible. |

### C. Verso da carta (objeto, magenta). Quadro inicial: `carta_verso.png`

| Arquivo | Prompt específico |
|---|---|
| `carta_sair.mp4` | The card rises up out of frame from below and lands in the center facing the viewer, slight wobble, then rests. Card back design unchanged. |
| `carta_girar.mp4` | The card rotates 90 degrees around its vertical axis until it is seen exactly edge-on, smooth and fast. Card back design unchanged. |

(`carta_girar` só até ficar de lado: o jogo troca pela frente real e termina o giro.)

### D. Luz (preto, aditivo). Sem quadro inicial (ou um quadro preto).

| Arquivo | Prompt específico |
|---|---|
| `fx_bau_explosao.mp4` | A burst of warm golden light erupting upward from a point in the lower center, with light rays and sparks flying up, fading out. |
| `fx_moedas.mp4` | Dozens of shiny gold coins burst upward from the bottom center, spinning, arc and fall out of frame. Coins only, pure black background. |
| `fx_pack_abrir.mp4` | Bright white light leaking from a horizontal tear line in the center, quick flash with small sparks, fading out. |
| `fx_carta_comum.mp4` | A soft white ring of light expands from the center with a few small sparkles, short and subtle. |
| `fx_carta_rara.mp4` | A bright ring of light expands from the center with radial light rays and sparkles. |
| `fx_carta_epica.mp4` | A powerful vertical beam of light shoots up through the center, swirling magic energy around it and many sparkles, then fades. |
| `fx_carta_lendaria.mp4` | An epic explosion of light from the center: radial god rays, a shockwave ring, swirling embers and sparkles, very intense, then fades. |
| `fx_aura_loop.mp4` | A gentle shimmering aura of light and slow floating sparkles around an empty rectangular area in the center, seamless loop. |

As luzes saem brancas/douradas e eu pinto em código: Comum cinza, Raro azul, Épico roxo, Lendário dourado, Supremo branco-arco-íris.

**Total: 19 vídeos.** Ordem sugerida (dá para testar aos poucos):
1. `pack_rasgar`, `carta_girar`, `fx_carta_rara`, `fx_carta_lendaria`;
2. `bau_o_abrir`, `fx_bau_explosao`, `fx_moedas`;
3. os demais baús e as luzes que faltam.

## Fluxo novo no jogo (o que eu implemento)

**Baú:**
1. Baú fechado treme na cor da melhor raridade (mais forte quanto mais raro).
2. Toque: o baú abre (vídeo A + explosão D). Saem moedas (`fx_moedas` + contador), gemas se houver, e o **pacotinho** cai na frente.
3. O pacotinho fica tremendo na tela (`pack_tremer`): "Toque para abrir".
4. Toque: rasga (B + `fx_pack_abrir`).
5. As cartas saem **uma por vez, grandes no centro** (`carta_sair`), da menos rara para a mais rara. Cartas raras já saem com aura (`fx_aura_loop`), dando suspense.
6. Toque em cada uma: gira (`carta_girar`); no meio do giro vira a carta real com a explosão da raridade (D). Selo NOVO se for herói novo e "+N cartas" para repetidas. A carta desliza para uma fileira de resumo embaixo.
7. No fim: resumo (cartas + moedas + gemas) e "Continuar". "Pular" revela tudo de uma vez.

**Grimório:** o mesmo pacotinho e a mesma revelação uma a uma, só para **fusões novas, em cada raridade**, e Deuses descobertos na batalha. Heróis de nível 1 nunca entram no pacotinho do Grimório; os que saíram do baú já foram revelados lá.

**Peso:** cada atlas com cerca de 20 a 30 quadros, de 320 a 400 px. Estimo de 4 a 6 MB no total, no pacote Completo. Com "Efeitos: Baixo", vale a arte parada com CSS.
